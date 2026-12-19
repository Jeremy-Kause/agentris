"""Per-user Agentris client. Never cache this object globally."""
from urllib.parse import urlsplit

import pandas as pd
import requests

from sales import read_sales


class LoginRequired(Exception):
    pass


class Agentris:
    def __init__(self, base):
        self.base = base.rstrip("/")
        url = urlsplit(self.base)
        if not url.hostname or not (url.scheme == "https" or
                (url.scheme == "http" and url.hostname in ("localhost", "127.0.0.1"))):
            raise ValueError("Gunakan HTTPS atau localhost.")
        self.session = requests.Session()

    def _call(self, method, path, **kwargs):
        response = self.session.request(method, self.base + path, timeout=30,
                                        allow_redirects=False, **kwargs)
        if response.status_code == 401:
            raise LoginRequired
        if not 200 <= response.status_code < 300:
            raise requests.HTTPError(response=response)
        return response

    def login(self, email, password):
        self._call("POST", "/auth/login", json={"email": email, "password": password})

    def logout(self):
        try:
            self._call("POST", "/auth/logout")
        finally:
            self.session.cookies.clear()
            self.session.close()

    def get(self, path, params):
        try:
            return self._call("GET", path, params=params)
        except LoginRequired:
            self._call("POST", "/auth/refresh")
            return self._call("GET", path, params=params)

    def sales(self, start, end):
        params = dict(startDate=start.isoformat(), endDate=end.isoformat(),
                      sumberData=["aplikasi", "chat"], format="csv")
        data = self.get("/penjualan/export", params).content
        if len(data.splitlines()) <= 1 and data.startswith((b"id_transaksi,", b"\xef\xbb\xbfid_transaksi,")):
            return pd.DataFrame()
        df = read_sales(data, "penjualan.csv")
        if "sumber_data" not in df or not df.sumber_data.isin(params["sumberData"]).all():
            raise ValueError("Sumber ekspor tidak sesuai.")
        if not df.tanggal.between(pd.Timestamp(start), pd.Timestamp(end)).all():
            raise ValueError("Tanggal ekspor di luar periode.")
        return df

    def menus(self):
        rows = self.get("/menus", {"aktif": "true"}).json()["data"]
        if not rows:
            return pd.DataFrame(columns=["id_menu", "nama_menu", "kategori", "harga"])
        return pd.DataFrame(rows).rename(columns={
            "id": "id_menu", "name": "nama_menu", "price": "harga"
        })
