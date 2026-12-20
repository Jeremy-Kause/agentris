import unittest

from app.chat_orchestrator import process_chat, route_before_manifest
from app.llm_worker import IDENTITY_REPLY
from app.schemas import ChatRequest, ClassifyResponse
from tests.fixtures import FakeGeminiClient, SAMPLE_MANIFEST, make_response


class OrchestratorRoutingTests(unittest.TestCase):
    def test_identity_questions_get_intro_before_guardrail(self):
        def fail_manifest():
            raise AssertionError("Manifest tidak boleh diambil untuk pertanyaan identitas")

        cls = ClassifyResponse(intent="di_luar_konteks", confidence=0.95, perlu_konfirmasi=False)
        for text in (
            "siapa nama kamu",
            "kamu siapa",
            "Siapa kamu?",
            "namamu siapa",
            "lu siapa sih",
            "perkenalkan dirimu",
            "apa tugas kamu",
            "peranmu apa",
            "kamu bisa apa aja",
        ):
            with self.subTest(text=text):
                req = ChatRequest(text=text, referenceDate="2026-12-17", userRole="owner")
                res = process_chat(req, cls, manifest_provider=fail_manifest)
                self.assertEqual(res["type"], "reply")
                self.assertEqual(res["reply"], IDENTITY_REPLY)

    def test_identity_pattern_does_not_catch_other_out_of_context_questions(self):
        cls = ClassifyResponse(intent="di_luar_konteks", confidence=0.95, perlu_konfirmasi=False)
        for text in ("Siapa presiden Amerika?", "siapa yang menang piala dunia", "kamu suka makan apa"):
            with self.subTest(text=text):
                res = route_before_manifest(cls, text)
                self.assertIsNotNone(res)
                self.assertIn("hanya dapat membantu", res.reply)

    def test_identity_pattern_ignored_for_transaction_intent(self):
        cls = ClassifyResponse(intent="pemasukan", confidence=0.88, perlu_konfirmasi=False)

        self.assertIsNone(route_before_manifest(cls, "kamu siapa? catat terjual 2 soto ayam"))

    def test_high_confidence_out_of_context_blocks_before_manifest(self):
        called = False

        def fail_manifest():
            nonlocal called
            called = True
            return SAMPLE_MANIFEST

        req = ChatRequest(text="Siapa presiden Amerika?", referenceDate="2026-12-17", userRole="owner")
        cls = ClassifyResponse(intent="di_luar_konteks", confidence=0.93, perlu_konfirmasi=False)
        res = process_chat(req, cls, manifest_provider=fail_manifest)

        self.assertFalse(called)
        self.assertEqual(res["type"], "reply")
        self.assertIn("hanya dapat membantu", res["reply"])

    def test_medium_confidence_out_of_context_passes_to_llm_for_read_tools(self):
        fake_client = FakeGeminiClient([make_response(text="Daftar menu tersedia.")])
        req = ChatRequest(text="Menu apa aja yang ada?", referenceDate="2026-12-17", userRole="staff")
        cls = ClassifyResponse(intent="di_luar_konteks", confidence=0.74, perlu_konfirmasi=False)

        res = process_chat(
            req,
            cls,
            manifest_provider=lambda: SAMPLE_MANIFEST,
            gemini_client=fake_client,
        )
        self.assertEqual(res["type"], "reply")
        self.assertEqual(res["reply"], "Daftar menu tersedia.")

        # Sentiment query at 0.74 with domain hint also passes through
        sentiment_client = FakeGeminiClient([make_response(text="Sentimen ulasan dominan positif.")])
        req_sent = ChatRequest(text="Sentimen ulasan minggu ini?", referenceDate="2026-12-17", userRole="owner")
        res_sent = process_chat(
            req_sent,
            cls,
            manifest_provider=lambda: SAMPLE_MANIFEST,
            gemini_client=sentiment_client,
        )
        self.assertEqual(res_sent["reply"], "Sentimen ulasan dominan positif.")

    def test_soft_threshold_blocks_ooc_without_domain_hint(self):
        called = False

        def fail_manifest():
            nonlocal called
            called = True
            return SAMPLE_MANIFEST

        req = ChatRequest(
            text="Pengeluaran pribadi bulan ini Rp86.000 untuk bayar servis sepeda.",
            referenceDate="2026-12-17",
            userRole="owner",
        )
        cls = ClassifyResponse(intent="di_luar_konteks", confidence=0.7404, perlu_konfirmasi=False)
        res = process_chat(req, cls, manifest_provider=fail_manifest)

        self.assertFalse(called)
        self.assertEqual(res["type"], "reply")
        self.assertIn("hanya dapat membantu", res["reply"])

    def test_rekap_blocked_when_rekap_tools_absent_and_allowed_when_present(self):
        req = ChatRequest(text="Rekap pemasukan hari ini", referenceDate="2026-12-17", userRole="owner")
        cls = ClassifyResponse(intent="rekap", confidence=0.97, perlu_konfirmasi=False)

        res_blocked = process_chat(req, cls, manifest_provider=lambda: SAMPLE_MANIFEST)
        self.assertEqual(res_blocked["type"], "reply")
        self.assertIn("belum tersedia", res_blocked["reply"])

        manifest_with_rekap = {
            **SAMPLE_MANIFEST,
            "tools": [
                *SAMPLE_MANIFEST["tools"],
                {
                    "name": "get_transactions",
                    "type": "read",
                    "requiresConfirmation": False,
                    "allowedRoles": ["owner", "staff"],
                    "description": "Ambil rekap transaksi.",
                    "parameters": {"type": "object", "properties": {}, "additionalProperties": False},
                },
            ],
        }
        fake_client = FakeGeminiClient([make_response(text="Total pemasukan hari ini Rp100.000.")])
        res_allowed = process_chat(
            req,
            cls,
            manifest_provider=lambda: manifest_with_rekap,
            gemini_client=fake_client,
        )
        self.assertEqual(res_allowed["reply"], "Total pemasukan hari ini Rp100.000.")


if __name__ == "__main__":
    unittest.main()
