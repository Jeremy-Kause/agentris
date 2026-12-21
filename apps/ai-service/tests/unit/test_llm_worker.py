import unittest
from types import SimpleNamespace

from google.genai import types

from app.llm_worker import (
    IDENTITY_REPLY,
    MAX_TOOL_ROUNDS,
    PERSONAL_EXPENSE_REPLY,
    _extract_text,
    run_agent_chat,
)
from app.tool_manifest import clear_manifest_cache, get_tool_catalog
from tests.fixtures import FakeGeminiClient, SAMPLE_MANIFEST, make_response


class AgentLoopTests(unittest.TestCase):
    def setUp(self):
        clear_manifest_cache()
        self.catalog = get_tool_catalog("staff", manifest_provider=lambda: SAMPLE_MANIFEST)

    def test_read_flow_get_menus_returns_natural_reply(self):
        fake_client = FakeGeminiClient(
            [
                make_response(function_calls=[("get_menus", {"search": ""})]),
                make_response(text="Menu yang tersedia: Soto Ayam (Rp12.000) dan Teh Es (Rp4.000)."),
            ]
        )
        executed = []

        def fake_read(tool, args, user_role=None):
            executed.append((tool, args, user_role))
            return {
                "total": 2,
                "menus": [
                    {"id": "M-1", "name": "Soto Ayam", "kategori": "Soto", "price": 12000},
                    {"id": "M-2", "name": "Teh Es", "kategori": "Minuman", "price": 4000},
                ],
            }

        result = run_agent_chat(
            "Menu apa saja yang ada?",
            "2026-12-17",
            "staff",
            self.catalog,
            client=fake_client,
            read_tool_executor=fake_read,
        )

        self.assertEqual(result["type"], "reply")
        self.assertIn("Soto Ayam", result["reply"])
        self.assertEqual(executed, [("get_menus", {}, "staff")])

    def test_personal_expense_rule_is_sent_and_reply_creates_no_draft(self):
        fake_client = FakeGeminiClient([make_response(text=PERSONAL_EXPENSE_REPLY)])

        result = run_agent_chat(
            "beli bensin motor 30rb",
            "2026-12-17",
            "staff",
            self.catalog,
            client=fake_client,
            read_tool_executor=lambda *args, **kwargs: self.fail("READ tool tidak boleh dipanggil"),
        )

        system_instruction = fake_client.models.calls[0]["config"].system_instruction
        self.assertIn("hanya catat pengeluaran operasional warung", system_instruction)
        self.assertIn("bensin atau servis motor", system_instruction)
        self.assertIn(PERSONAL_EXPENSE_REPLY, system_instruction)
        self.assertEqual(result, {"type": "reply", "reply": PERSONAL_EXPENSE_REPLY})

    def test_identity_reply_is_part_of_system_instruction(self):
        fake_client = FakeGeminiClient([make_response(text=IDENTITY_REPLY)])

        result = run_agent_chat("halo", "2026-12-17", "owner", self.catalog, client=fake_client)

        system_instruction = fake_client.models.calls[0]["config"].system_instruction
        self.assertIn(IDENTITY_REPLY, system_instruction)
        self.assertIn("Pak Tommy", IDENTITY_REPLY)
        self.assertEqual(result, {"type": "reply", "reply": IDENTITY_REPLY})

    def test_write_income_flow_calls_get_menus_then_create_penjualan(self):
        fake_client = FakeGeminiClient(
            [
                make_response(function_calls=[("get_menus", {"search": "Soto"})]),
                make_response(
                    function_calls=[
                        (
                            "create_penjualan",
                            {
                                "tanggal": "2026-12-16",
                                "sumberPesanan": "GoFood",
                                "items": [{"menuId": "M-SOTO", "quantity": 3.0}],
                            },
                        )
                    ]
                ),
            ]
        )

        result = run_agent_chat(
            "Kemarin terjual 3 soto ayam via GoFood",
            "2026-12-17",
            "staff",
            self.catalog,
            client=fake_client,
            read_tool_executor=lambda tool, args, user_role=None: {
                "total": 1,
                "menus": [{"id": "M-SOTO", "name": "Soto Ayam", "kategori": "Soto", "price": 12000}],
            },
        )

        self.assertEqual(result["type"], "tool_call")
        self.assertEqual(result["reply"], "Mohon konfirmasi catatan pemasukan berikut.")
        self.assertEqual(result["tool"]["name"], "create_penjualan")
        self.assertEqual(
            result["tool"]["arguments"],
            {
                "tanggal": "2026-12-16",
                "sumberPesanan": "GoFood",
                "items": [{"menuId": "M-SOTO", "quantity": 3}],
            },
        )
        self.assertIsInstance(result["tool"]["arguments"]["items"][0]["quantity"], int)

    def test_write_expense_single_call_merges_multiple_calls_and_preserves_keterangan(self):
        fake_client = FakeGeminiClient(
            [
                make_response(
                    function_calls=[
                        (
                            "create_pengeluaran",
                            {
                                "tanggal": "2026-12-17",
                                "kategori": "Umum",
                                "items": [{"item": "Beras", "harga": 50000.0, "keterangan": "Pasar pagi"}],
                            },
                        ),
                        (
                            "create_pengeluaran",
                            {
                                "tanggal": "2026-12-17",
                                "kategori": "Umum",
                                "items": [{"item": "Gula", "harga": 15000.0}],
                            },
                        ),
                    ]
                )
            ]
        )

        result = run_agent_chat(
            "Beli beras 50000 di pasar pagi dan gula 15000",
            "2026-12-17",
            "staff",
            self.catalog,
            client=fake_client,
        )

        self.assertEqual(result["type"], "tool_call")
        self.assertEqual(result["tool"]["name"], "create_pengeluaran")
        self.assertEqual(len(result["tool"]["arguments"]["items"]), 2)
        self.assertEqual(result["tool"]["arguments"]["items"][0]["keterangan"], "Pasar pagi")
        self.assertEqual(len(fake_client.models.calls), 1)

    def test_unknown_tool_is_rejected_safely(self):
        fake_client = FakeGeminiClient(
            [make_response(function_calls=[("delete_database", {})])]
        )
        result = run_agent_chat(
            "Hapus semua data",
            "2026-12-17",
            "staff",
            self.catalog,
            client=fake_client,
        )
        self.assertEqual(result["type"], "reply")
        self.assertIn("belum tersedia", result["reply"])

    def test_max_tool_rounds_returns_safe_reply(self):
        fake_client = FakeGeminiClient(
            [make_response(function_calls=[("get_menus", {})]) for _ in range(MAX_TOOL_ROUNDS)]
        )
        result = run_agent_chat(
            "Cek menu terus",
            "2026-12-17",
            "staff",
            self.catalog,
            client=fake_client,
            read_tool_executor=lambda tool, args, user_role=None: {"total": 0, "menus": []},
        )
        self.assertEqual(result["type"], "reply")
        self.assertIn("terlalu banyak langkah", result["reply"])

    def test_write_tool_with_hallucinated_extra_field_returns_clarification_reply(self):
        fake_client = FakeGeminiClient(
            [
                make_response(
                    function_calls=[
                        (
                            "create_penjualan",
                            {
                                "tanggal": "2026-12-17",
                                "sumberPesanan": "Umum",
                                "items": [{"menuId": "M-SOTO", "quantity": 2, "harga": 12000}],
                            },
                        )
                    ]
                )
            ]
        )

        result = run_agent_chat(
            "Terjual 2 soto ayam",
            "2026-12-17",
            "staff",
            self.catalog,
            client=fake_client,
        )

        self.assertEqual(result["type"], "reply")
        self.assertEqual(
            result["reply"],
            "Data transaksi belum lengkap atau tidak sesuai format yang didukung. Mohon periksa kembali detail transaksi Anda.",
        )

    def test_write_tool_with_invalid_enum_returns_clarification_reply(self):
        fake_client = FakeGeminiClient(
            [
                make_response(
                    function_calls=[
                        (
                            "create_penjualan",
                            {
                                "tanggal": "2026-12-17",
                                "sumberPesanan": "GrabFood",
                                "items": [{"menuId": "M-SOTO", "quantity": 2}],
                            },
                        )
                    ]
                )
            ]
        )

        result = run_agent_chat(
            "Terjual 2 soto ayam via GrabFood",
            "2026-12-17",
            "staff",
            self.catalog,
            client=fake_client,
        )

        self.assertEqual(result["type"], "reply")
        self.assertEqual(
            result["reply"],
            "Data transaksi belum lengkap atau tidak sesuai format yang didukung. Mohon periksa kembali detail transaksi Anda.",
        )

    def test_write_tool_always_uses_standardized_confirmation_reply(self):
        fake_client = FakeGeminiClient(
            [
                make_response(
                    text="Transaksi sudah disimpan! Berikut puisi singkat untukmu.",
                    function_calls=[
                        (
                            "create_pengeluaran",
                            {
                                "tanggal": "2026-12-17",
                                "kategori": "Umum",
                                "items": [{"item": "Beras", "harga": 50000}],
                            },
                        )
                    ],
                )
            ]
        )

        result = run_agent_chat(
            "Beli beras 50000 dan buatkan puisi",
            "2026-12-17",
            "staff",
            self.catalog,
            client=fake_client,
        )

        self.assertEqual(result["type"], "tool_call")
        self.assertEqual(result["reply"], "Mohon konfirmasi catatan pengeluaran berikut.")

    def test_extract_text_uses_candidate_parts_without_accessing_response_text(self):
        class GuardedResponse:
            def __init__(self, candidates):
                self.candidates = candidates

            @property
            def text(self):
                raise AssertionError("response.text tidak boleh diakses jika candidates tersedia")

        fn_only_resp = GuardedResponse(
            [
                SimpleNamespace(
                    content=types.Content(
                        role="model",
                        parts=[types.Part.from_function_call(name="get_menus", args={})],
                    )
                )
            ]
        )
        self.assertEqual(_extract_text(fn_only_resp), "")

        mixed_resp = GuardedResponse(
            [
                SimpleNamespace(
                    content=types.Content(
                        role="model",
                        parts=[
                            types.Part(text="Catatan internal", thought=True),
                            types.Part.from_text(text="Menu tersedia: "),
                            types.Part.from_text(text="Soto Ayam"),
                            types.Part.from_function_call(name="get_menus", args={}),
                        ],
                    )
                )
            ]
        )
        self.assertEqual(_extract_text(mixed_resp), "Menu tersedia: Soto Ayam")

        fallback_resp = SimpleNamespace(candidates=[], text="  Fallback text  ")
        self.assertEqual(_extract_text(fallback_resp), "Fallback text")

    def test_invalid_read_tool_arg_skips_executor_and_lets_gemini_self_correct(self):
        fake_client = FakeGeminiClient(
            [
                make_response(function_calls=[("get_menus", {"filter": "Soto"})]),
                make_response(function_calls=[("get_menus", {"search": "Soto"})]),
                make_response(text="Soto Ayam tersedia seharga Rp12.000."),
            ]
        )
        executed = []

        def fake_read(tool, args, user_role=None):
            executed.append((tool, args, user_role))
            return {
                "total": 1,
                "menus": [{"id": "M-SOTO", "name": "Soto Ayam", "kategori": "Soto", "price": 12000}],
            }

        result = run_agent_chat(
            "Harga soto ayam berapa?",
            "2026-12-17",
            "staff",
            self.catalog,
            client=fake_client,
            read_tool_executor=fake_read,
        )

        self.assertEqual(result["type"], "reply")
        self.assertEqual(result["reply"], "Soto Ayam tersedia seharga Rp12.000.")
        # Executor hanya dipanggil pada ronde 2 setelah Gemini memperbaiki argumen.
        self.assertEqual(executed, [("get_menus", {"search": "Soto"}, "staff")])

        # Ronde 2 menerima function_response error validasi dari ronde 1.
        round2_contents = fake_client.models.calls[1]["contents"]
        fn_response_part = round2_contents[2].parts[0]
        self.assertEqual(fn_response_part.function_response.name, "get_menus")
        self.assertEqual(
            fn_response_part.function_response.response["error"],
            "Argumen tidak sesuai template tool",
        )
        self.assertTrue(
            any("filter" in detail for detail in fn_response_part.function_response.response["details"])
        )

    def test_conflicting_metadata_or_distinct_write_tools_returns_clarification(self):
        expected_reply = (
            "Mohon kirim satu transaksi per pesan (dengan tanggal dan kanal yang sama) "
            "agar draft dapat dibuat dengan akurat."
        )

        # 1. Tanggal berbeda pada 2 pemanggilan create_penjualan
        diff_date_client = FakeGeminiClient(
            [
                make_response(
                    function_calls=[
                        (
                            "create_penjualan",
                            {
                                "tanggal": "2026-12-16",
                                "sumberPesanan": "Umum",
                                "items": [{"menuId": "M-1", "quantity": 1}],
                            },
                        ),
                        (
                            "create_penjualan",
                            {
                                "tanggal": "2026-12-17",
                                "sumberPesanan": "Umum",
                                "items": [{"menuId": "M-2", "quantity": 2}],
                            },
                        ),
                    ]
                )
            ]
        )
        res_diff_date = run_agent_chat(
            "Kemarin laku 1 soto, hari ini laku 2 teh es",
            "2026-12-17",
            "staff",
            self.catalog,
            client=diff_date_client,
        )
        self.assertEqual(res_diff_date, {"type": "reply", "reply": expected_reply})

        # 2. Kanal berbeda (default Umum vs GoFood)
        diff_channel_client = FakeGeminiClient(
            [
                make_response(
                    function_calls=[
                        (
                            "create_penjualan",
                            {
                                "tanggal": "2026-12-17",
                                "items": [{"menuId": "M-1", "quantity": 1}],
                            },
                        ),
                        (
                            "create_penjualan",
                            {
                                "tanggal": "2026-12-17",
                                "sumberPesanan": "GoFood",
                                "items": [{"menuId": "M-2", "quantity": 2}],
                            },
                        ),
                    ]
                )
            ]
        )
        res_diff_channel = run_agent_chat(
            "Laku 1 soto umum dan 2 teh es via GoFood",
            "2026-12-17",
            "staff",
            self.catalog,
            client=diff_channel_client,
        )
        self.assertEqual(res_diff_channel, {"type": "reply", "reply": expected_reply})

        # 3. Dua write tool berbeda (create_penjualan + create_pengeluaran)
        distinct_tools_client = FakeGeminiClient(
            [
                make_response(
                    function_calls=[
                        (
                            "create_penjualan",
                            {
                                "tanggal": "2026-12-17",
                                "sumberPesanan": "Umum",
                                "items": [{"menuId": "M-1", "quantity": 1}],
                            },
                        ),
                        (
                            "create_pengeluaran",
                            {
                                "tanggal": "2026-12-17",
                                "kategori": "Umum",
                                "items": [{"item": "Beras", "harga": 50000}],
                            },
                        ),
                    ]
                )
            ]
        )
        res_distinct = run_agent_chat(
            "Laku 1 soto dan beli beras 50000",
            "2026-12-17",
            "staff",
            self.catalog,
            client=distinct_tools_client,
        )
        self.assertEqual(res_distinct, {"type": "reply", "reply": expected_reply})

        # 4. Metadata efektif sama (default Umum vs eksplisit Umum) tetap boleh digabung
        consistent_client = FakeGeminiClient(
            [
                make_response(
                    function_calls=[
                        (
                            "create_penjualan",
                            {
                                "tanggal": "2026-12-17",
                                "items": [{"menuId": "M-1", "quantity": 1}],
                            },
                        ),
                        (
                            "create_penjualan",
                            {
                                "tanggal": "2026-12-17",
                                "sumberPesanan": "Umum",
                                "items": [{"menuId": "M-2", "quantity": 2}],
                            },
                        ),
                    ]
                )
            ]
        )
        res_consistent = run_agent_chat(
            "Laku 1 soto dan 2 teh es",
            "2026-12-17",
            "staff",
            self.catalog,
            client=consistent_client,
        )
        self.assertEqual(res_consistent["type"], "tool_call")
        self.assertEqual(len(res_consistent["tool"]["arguments"]["items"]), 2)

    def test_invalid_second_write_call_is_rejected_before_merge(self):
        expected_invalid = (
            "Data transaksi belum lengkap atau tidak sesuai format yang didukung. "
            "Mohon periksa kembali detail transaksi Anda."
        )

        # Call ke-2 memiliki extra field top-level yang tidak ada di skema
        extra_field_client = FakeGeminiClient(
            [
                make_response(
                    function_calls=[
                        (
                            "create_penjualan",
                            {
                                "tanggal": "2026-12-17",
                                "sumberPesanan": "Umum",
                                "items": [{"menuId": "M-1", "quantity": 1}],
                            },
                        ),
                        (
                            "create_penjualan",
                            {
                                "tanggal": "2026-12-17",
                                "sumberPesanan": "Umum",
                                "pelanggan": "Budi",
                                "items": [{"menuId": "M-2", "quantity": 2}],
                            },
                        ),
                    ]
                )
            ]
        )
        res_extra = run_agent_chat(
            "Laku 1 soto dan 2 teh es",
            "2026-12-17",
            "staff",
            self.catalog,
            client=extra_field_client,
        )
        self.assertEqual(res_extra, {"type": "reply", "reply": expected_invalid})

        # Call ke-2 memiliki enum tidak valid (GrabFood)
        bad_enum_client = FakeGeminiClient(
            [
                make_response(
                    function_calls=[
                        (
                            "create_penjualan",
                            {
                                "tanggal": "2026-12-17",
                                "sumberPesanan": "Umum",
                                "items": [{"menuId": "M-1", "quantity": 1}],
                            },
                        ),
                        (
                            "create_penjualan",
                            {
                                "tanggal": "2026-12-17",
                                "sumberPesanan": "GrabFood",
                                "items": [{"menuId": "M-2", "quantity": 2}],
                            },
                        ),
                    ]
                )
            ]
        )
        res_enum = run_agent_chat(
            "Laku 1 soto dan 2 teh es via GrabFood",
            "2026-12-17",
            "staff",
            self.catalog,
            client=bad_enum_client,
        )
        self.assertEqual(res_enum, {"type": "reply", "reply": expected_invalid})

    def test_candidates_absent_fallback_preserves_read_and_write_function_calls(self):
        mixed_no_candidates = SimpleNamespace(
            text="",
            candidates=[],
            function_calls=[
                SimpleNamespace(name="get_menus", args={"search": "Soto"}),
                SimpleNamespace(
                    name="create_penjualan",
                    args={
                        "tanggal": "2026-12-17",
                        "items": [{"menuId": "M-SOTO", "quantity": 2}],
                    },
                ),
            ],
        )
        fake_client = FakeGeminiClient(
            [
                mixed_no_candidates,
                make_response(
                    function_calls=[
                        (
                            "create_penjualan",
                            {
                                "tanggal": "2026-12-17",
                                "items": [{"menuId": "M-SOTO", "quantity": 2}],
                            },
                        )
                    ]
                ),
            ]
        )

        result = run_agent_chat(
            "Laku 2 soto",
            "2026-12-17",
            "staff",
            self.catalog,
            client=fake_client,
            read_tool_executor=lambda tool, args, user_role=None: {
                "total": 1,
                "menus": [{"id": "M-SOTO", "name": "Soto Ayam", "kategori": "Soto", "price": 12000}],
            },
        )

        self.assertEqual(result["type"], "tool_call")
        round2_contents = fake_client.models.calls[1]["contents"]
        model_parts = round2_contents[1].parts
        user_response_parts = round2_contents[2].parts
        self.assertEqual(len(model_parts), 2)
        self.assertEqual(len(user_response_parts), 2)
        self.assertEqual([p.function_call.name for p in model_parts], ["get_menus", "create_penjualan"])
        self.assertEqual(
            [p.function_response.name for p in user_response_parts],
            ["get_menus", "create_penjualan"],
        )

    def test_rekap_read_flow_get_transactions_returns_summary_and_handles_empty(self):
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
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "startDate": {"type": "string", "pattern": r"^\d{4}-\d{2}-\d{2}$"},
                            "endDate": {"type": "string", "pattern": r"^\d{4}-\d{2}-\d{2}$"},
                            "limit": {"type": "integer", "minimum": 1, "maximum": 50},
                        },
                        "additionalProperties": False,
                    },
                },
            ],
        }
        rekap_catalog = get_tool_catalog("owner", manifest_provider=lambda: manifest_with_rekap)

        fake_client = FakeGeminiClient(
            [
                make_response(
                    function_calls=[
                        ("get_transactions", {"startDate": "2026-11-01", "endDate": "2026-11-30"})
                    ]
                ),
                make_response(
                    text="Rekap November 2026: Pemasukan Rp20.000, Pengeluaran Rp10.000, Sisa Pemasukan Rp10.000."
                ),
            ]
        )
        executed = []

        def fake_read(tool, args, user_role=None):
            executed.append((tool, args, user_role))
            return {
                "periode": {"startDate": "2026-11-01", "endDate": "2026-11-30"},
                "balance": {"pemasukan": 20000, "pengeluaran": 10000, "selisih": 10000},
                "totalNota": 1,
                "averageOrderValue": 20000,
                "topMenus": [{"rank": 1, "name": "Soto Ayam", "sold": 2, "revenue": 20000}],
                "totalReturned": 2,
                "transactions": [],
            }

        res = run_agent_chat(
            "Berapa rekap pemasukan dan pengeluaran warung bulan November 2026?",
            "2026-12-17",
            "owner",
            rekap_catalog,
            client=fake_client,
            read_tool_executor=fake_read,
        )
        self.assertEqual(res["type"], "reply")
        self.assertIn("Rp20.000", res["reply"])
        self.assertIn("Rp10.000", res["reply"])
        self.assertEqual(
            executed,
            [("get_transactions", {"startDate": "2026-11-01", "endDate": "2026-11-30"}, "owner")],
        )

        # Empty period response
        empty_client = FakeGeminiClient(
            [
                make_response(function_calls=[("get_transactions", {"startDate": "2026-12-11", "endDate": "2026-12-17"})]),
                make_response(text="Belum ada catatan transaksi pada periode 2026-12-11 hingga 2026-12-17."),
            ]
        )
        res_empty = run_agent_chat(
            "Laporan minggu ini gimana?",
            "2026-12-17",
            "owner",
            rekap_catalog,
            client=empty_client,
            read_tool_executor=lambda tool, args, user_role=None: {
                "periode": {"startDate": "2026-12-11", "endDate": "2026-12-17"},
                "balance": {"pemasukan": 0, "pengeluaran": 0, "selisih": 0},
                "totalNota": 0,
                "averageOrderValue": 0,
                "topMenus": [],
                "totalReturned": 0,
                "transactions": [],
            },
        )
        self.assertEqual(res_empty["type"], "reply")
        self.assertIn("Belum ada catatan transaksi", res_empty["reply"])


if __name__ == "__main__":
    unittest.main()
