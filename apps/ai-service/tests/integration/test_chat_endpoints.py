import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.backend_client import BackendClientError
from app.main import app
from app.schemas import ClassifyResponse


class FastApiEndpointTests(unittest.TestCase):
    def test_auth_validation_and_removed_extract_endpoint(self):
        with patch.dict(os.environ, {"AI_INTERNAL_API_KEY": "test-secret-key"}):
            with TestClient(app) as client:
                # /health tetap aktif
                health = client.get("/health")
                self.assertEqual(health.status_code, 200)

                # /extract sudah dihapus
                extract = client.post(
                    "/extract",
                    headers={"X-API-Key": "test-secret-key"},
                    json={"text": "Beli beras 50000", "intent": "pengeluaran"},
                )
                self.assertEqual(extract.status_code, 404)

                # /chat tanpa X-API-Key -> 401
                no_auth = client.post(
                    "/chat",
                    json={"text": "Beli beras 50000", "referenceDate": "2026-12-17", "userRole": "owner"},
                )
                self.assertEqual(no_auth.status_code, 401)
                self.assertEqual(no_auth.json()["error"]["code"], "UNAUTHORIZED")

                # /chat dengan X-API-Key salah -> 401
                bad_auth = client.post(
                    "/chat",
                    headers={"X-API-Key": "wrong-key"},
                    json={"text": "Beli beras 50000", "referenceDate": "2026-12-17", "userRole": "owner"},
                )
                self.assertEqual(bad_auth.status_code, 401)

                # /chat validation error menampilkan field yang benar (referenceDate)
                bad_date = client.post(
                    "/chat",
                    headers={"X-API-Key": "test-secret-key"},
                    json={"text": "Beli beras 50000", "referenceDate": "17-12-2026", "userRole": "owner"},
                )
                self.assertEqual(bad_date.status_code, 422)
                self.assertIn("referenceDate", bad_date.json()["error"]["message"])

    def test_chat_endpoint_returns_classification_with_reply(self):
        classification = ClassifyResponse(
            intent="pengeluaran",
            confidence=0.92,
            perlu_konfirmasi=False,
        )
        with (
            patch.dict(os.environ, {"AI_INTERNAL_API_KEY": "test-secret-key"}),
            patch("app.main.classify", return_value=classification),
            patch(
                "app.main.process_chat",
                return_value={"type": "reply", "reply": "Catatan siap diproses."},
            ),
            TestClient(app) as client,
        ):
            response = client.post(
                "/chat",
                headers={"X-API-Key": "test-secret-key"},
                json={"text": "Beli beras 50000", "referenceDate": "2026-12-17", "userRole": "owner"},
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {
                "type": "reply",
                "reply": "Catatan siap diproses.",
                "intent": "pengeluaran",
                "confidence": 0.92,
            },
        )

    def test_chat_endpoint_returns_503_service_unavailable_on_backend_error(self):
        classification = ClassifyResponse(
            intent="rekap",
            confidence=0.95,
            perlu_konfirmasi=False,
        )
        with (
            patch.dict(os.environ, {"AI_INTERNAL_API_KEY": "test-secret-key"}),
            patch("app.main.classify", return_value=classification),
            patch(
                "app.main.process_chat",
                side_effect=BackendClientError("Tidak dapat terhubung ke backend"),
            ),
            TestClient(app) as client,
        ):
            response = client.post(
                "/chat",
                headers={"X-API-Key": "test-secret-key"},
                json={"text": "Rekap hari ini", "referenceDate": "2026-12-17", "userRole": "owner"},
            )

        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json()["error"]["code"], "SERVICE_UNAVAILABLE")


if __name__ == "__main__":
    unittest.main()
