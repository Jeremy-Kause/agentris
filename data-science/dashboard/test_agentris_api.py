import unittest
from datetime import date, timedelta
from pathlib import Path
from unittest.mock import Mock, patch

import pandas as pd
import requests
from streamlit.testing.v1 import AppTest

from api_client import Agentris, LoginRequired
from forecast import fit_sales, wib_tomorrow
from sales import read_sales, summarize

APP = Path(__file__).with_name("app.py")

DAY = date(2026, 12, 1)
HEADER = b"id_transaksi,tanggal,nama_pembeli,jenis_makanan,jumlah,harga_satuan,subtotal,id_detail,total_transaksi,jam,sumber_data\n"
CSV = (HEADER + b"1,2026-12-01,Umum,Soto,2,10000,20000,a,23000,09:00,chat\n"
       b"1,2026-12-01,Umum,Teh,1,3000,3000,b,23000,09:00,chat\n"
       b"2,2026-12-01,GoFood,Soto,1,10000,10000,c,10000,10:00,aplikasi\n")


def response(status=200, content=CSV):
    return Mock(status_code=status, content=content)


class TestAgentris(unittest.TestCase):
    def setUp(self):
        self.api = Agentris("https://example.org/api")
        self.request = self.api.session.request = Mock(return_value=response())

    def test_refresh_and_totals(self):
        self.request.side_effect = [response(401), response(), response()]
        df = self.api.sales(DAY, DAY)
        self.assertEqual(summarize(df)[:3], (33000, 2, 16500))
        calls = self.request.call_args_list
        self.assertEqual(calls[1].args[1], "https://example.org/api/auth/refresh")
        self.assertEqual(calls[2].kwargs["params"]["sumberData"], ["aplikasi", "chat"])
        self.assertEqual(calls[0], calls[2])

    def test_expired(self):
        self.request.return_value = response(401)
        with self.assertRaises(LoginRequired):
            self.api.sales(DAY, DAY)
        self.assertEqual(self.request.call_count, 2)

    def test_no_fallback(self):
        self.request.return_value = response(500)
        with self.assertRaises(requests.HTTPError):
            self.api.sales(DAY, DAY)

    def test_empty(self):
        self.request.return_value = response(content=HEADER)
        self.assertTrue(self.api.sales(DAY, DAY).empty)

    def test_sources(self):
        with self.assertRaisesRegex(ValueError, "data sintetis dari data asli"):
            read_sales(CSV.replace(b"chat", b"sintetis"), "test.csv")
        demo = CSV.replace(b"chat", b"sintetis").replace(b"aplikasi", b"sintetis")
        self.assertNotIn("jam", read_sales(demo, "test.csv"))
        self.request.return_value = response(content=demo)
        with self.assertRaises(ValueError):
            self.api.sales(DAY, DAY)

    def test_empty_menus(self):
        self.request.return_value.json.return_value = {"data": []}
        menus = self.api.menus()
        self.assertTrue(menus.empty)
        self.assertEqual(list(menus.columns), ["id_menu", "nama_menu", "kategori", "harga"])

    def test_logout(self):
        self.api.session.cookies.set("session", "dummy")
        self.request.return_value = response(500)
        with self.assertRaises(requests.HTTPError):
            self.api.logout()
        self.assertFalse(self.api.session.cookies)

    def test_forecast(self):
        self.request.return_value.json.return_value = {
            "data": [{"name": "Soto", "kategori": "Soto", "id": "M1", "price": 10000}]}
        history = pd.DataFrame(dict(tanggal=pd.date_range(DAY, periods=15),
                                    jenis_makanan="Soto", jumlah=2))
        model = fit_sales(history, self.api.menus(), "aplikasi+chat")
        self.assertEqual(model.predict("2026-12-16")[0]["prediksi_porsi"], 2)
        self.assertIsNone(model.metrics)

    def test_forecast_short_history_with_many_menus(self):
        # 23 menu aktif tetapi hanya 14 hari penjualan (7 hari pasca-warmup):
        # model tidak boleh runtuh ke 0 porsi untuk menu yang rutin terjual.
        menu_rows = [
            {"id": f"M{i:03d}", "name": f"Menu {i}", "kategori": "Donat", "price": 6000}
            for i in range(1, 24)
        ]
        menu_rows[0] = {"id": "M001", "name": "Soto ayam", "kategori": "Soto", "price": 10000}
        menu_rows[1] = {"id": "M002", "name": "Teh es", "kategori": "Minuman", "price": 3000}
        self.request.return_value.json.return_value = {"data": menu_rows}
        sales_rows = []
        for offset in range(14):
            dt = (DAY + timedelta(days=offset)).isoformat()
            sales_rows.append({"tanggal": dt, "jenis_makanan": "Soto ayam", "jumlah": 3})
            sales_rows.append({"tanggal": dt, "jenis_makanan": "Teh es", "jumlah": 4})
        model = fit_sales(pd.DataFrame(sales_rows), self.api.menus(), "aplikasi+chat")
        by_menu = {item["nama_menu"]: item["prediksi_porsi"] for item in model.predict("2026-12-15")}
        self.assertGreaterEqual(by_menu["Soto ayam"], 2)
        self.assertGreaterEqual(by_menu["Teh es"], 3)
        self.assertEqual(by_menu["Menu 10"], 0)

    def test_live_session_cache_and_logout_cleanup(self):
        today = wib_tomorrow() - timedelta(days=1)
        start = today - timedelta(days=14)
        lines = [HEADER.decode("utf-8")]
        for offset in range(15):
            dt = (start + timedelta(days=offset)).isoformat()
            lines.append(f"T{offset},{dt},Umum,Soto ayam,3,10000,30000,D{offset}A,42000,10:00,aplikasi\n")
            lines.append(f"T{offset},{dt},Umum,Teh es,4,3000,12000,D{offset}B,42000,10:00,aplikasi\n")
        live_df = read_sales("".join(lines).encode("utf-8"), "penjualan.csv")
        live_menus = pd.DataFrame([
            {"id_menu": "M001", "nama_menu": "Soto ayam", "kategori": "Soto", "harga": 10000},
            {"id_menu": "M002", "nama_menu": "Teh es", "kategori": "Minuman", "harga": 3000},
        ])

        fake_client = Mock()
        fake_client.sales.return_value = live_df
        fake_client.menus.return_value = live_menus

        with patch("api_client.Agentris", return_value=fake_client):
            app = AppTest.from_file(str(APP), default_timeout=25)
            app.secrets["API_BASE_URL"] = "https://example.org/api"
            app.run()
            app.sidebar.radio[0].set_value("Agentris (login)").run()
            app.text_input[0].set_value("owner@agentris.com")
            app.text_input[1].set_value("Rahasia123!")
            app.button[0].click().run()
            self.assertFalse(app.exception)
            self.assertEqual(fake_client.sales.call_count, 1)
            self.assertEqual(fake_client.menus.call_count, 1)

            # Interaksi filter/tab di mode live memakai cache per sesi (tanpa memanggil API ulang).
            app.radio(key="forecast_horizon").set_value("7 hari").run()
            self.assertFalse(app.exception)
            self.assertEqual(fake_client.sales.call_count, 1)
            self.assertEqual(fake_client.menus.call_count, 1)

            # Tombol Muat ulang data memaksa penarikan ulang dari API.
            reload_btn = [b for b in app.sidebar.button if b.label == "Muat ulang data"][0]
            reload_btn.click().run()
            self.assertFalse(app.exception)
            self.assertEqual(fake_client.sales.call_count, 2)

            # Tombol Keluar menghapus sesi dan cache lokal.
            logout_btn = [b for b in app.sidebar.button if b.label == "Keluar"][0]
            logout_btn.click().run()
            self.assertFalse(app.exception)
            self.assertNotIn("agentris", app.session_state)
            self.assertNotIn("live_cache", app.session_state)
