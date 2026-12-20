"""Compare the local Agentris test database, cleaned CSV and Streamlit UI."""

import os
import sys
import unittest
from datetime import date
from pathlib import Path

from streamlit.testing.v1 import AppTest

DS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(DS / "dashboard"))
from api_client import Agentris
from sales import filter_sales, read_sales, summarize


class StreamlitContract(unittest.TestCase):
    def test_local_sales(self):
        port = int(os.environ.get("DASHBOARD_PORT", "3000"))
        base = f"http://127.0.0.1:{port}/api"
        email = os.environ["DASHBOARD_EMAIL"]
        password = os.environ["DASHBOARD_PASSWORD"]
        csv = DS / "datasets/processed/penjualan_sintetis_clean.csv"
        source = read_sales(csv.read_bytes(), csv.name)
        client = Agentris(base)
        client.login(email, password)
        self.addCleanup(client.logout)
        for first, last in [(8, 8), (9, 9), (10, 10), (8, 10)]:
            start = date(2026, first, 1)
            end = date(2026, last, 30 if last == 9 else 31)
            with self.subTest(start=start, end=end):
                rows = client.sales(start, end)
                clean = filter_sales(source, start, end, [], [], [])
                self.assertEqual(len(rows), len(clean))
                actual = summarize(rows)
                expected = summarize(clean)
                self.assertEqual(actual[:3], expected[:3])
                if (first, last) == (8, 10):
                    self.assertEqual(actual[3].iloc[0]['unit'], 350)
                self.assertEqual(actual[3].to_dict("records"), expected[3].to_dict("records"))
                self.assertEqual(rows.groupby("kanal").subtotal.sum().to_dict(),
                                 clean.groupby("kanal").subtotal.sum().to_dict())
                params = dict(period="custom", startDate=start, endDate=end)
                dashboard = client.get("/dashboard", params).json()["data"]
                self.assertEqual(actual[:3], (
                    dashboard["balance"]["pemasukan"],
                    dashboard["highlights"]["totalNota"],
                    dashboard["highlights"]["averageOrderValue"],
                ))

        app = AppTest.from_file(str(DS / "dashboard/app.py"), default_timeout=100)
        app.secrets["API_BASE_URL"] = base
        app.run()
        app.sidebar.radio[0].set_value("Agentris (login)").run()
        app.text_input[0].input(email)
        app.text_input[1].input(password)
        next(b for b in app.button if b.label == "Masuk").click().run()
        self.addCleanup(app.session_state["agentris"].logout)
        period = next(d for d in app.sidebar.date_input if d.label == "Periode API (WIB)")
        period.set_value((date(2026, 8, 1), date(2026, 10, 31))).run()
        self.assertFalse(app.exception or app.error)
        metrics = {m.label: m.value for m in app.metric}
        self.assertEqual(metrics["Omzet"], "Rp26.490.000")
        self.assertEqual(metrics["Jumlah nota"], "1.148")
        self.assertEqual(metrics["Rata-rata per nota"], "Rp23.075")
        self.assertEqual(metrics["Menu terlaris"], "Teh es")


if __name__ == "__main__":
    unittest.main()
