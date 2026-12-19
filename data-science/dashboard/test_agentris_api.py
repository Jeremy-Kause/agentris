import unittest
from datetime import date
from unittest.mock import Mock

import pandas as pd
import requests

from api_client import Agentris, LoginRequired
from sales import read_sales, summarize
from forecast import fit_sales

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
        with self.assertRaises(ValueError):
            read_sales(CSV.replace(b"chat", b"sintetis"), "test.csv")
        demo = CSV.replace(b"chat", b"sintetis").replace(b"aplikasi", b"sintetis")
        self.assertNotIn("jam", read_sales(demo, "test.csv"))
        self.request.return_value = response(content=demo)
        with self.assertRaises(ValueError):
            self.api.sales(DAY, DAY)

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
