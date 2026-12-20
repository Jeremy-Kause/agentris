import unittest
from unittest.mock import patch

from google.genai import types

from app.tool_manifest import (
    clear_manifest_cache,
    get_tool_catalog,
    normalize_tool_arguments,
    validate_tool_arguments,
)
from tests.fixtures import SAMPLE_MANIFEST


class ToolManifestTests(unittest.TestCase):
    def setUp(self):
        clear_manifest_cache()

    def test_role_filtering_and_declaration_conversion(self):
        owner_catalog = get_tool_catalog("owner", manifest_provider=lambda: SAMPLE_MANIFEST)
        staff_catalog = get_tool_catalog("staff", manifest_provider=lambda: SAMPLE_MANIFEST)

        self.assertIn("create_menu", owner_catalog.by_name)
        self.assertNotIn("create_menu", staff_catalog.by_name)
        self.assertEqual(staff_catalog.read_tool_names, {"get_menus"})
        self.assertEqual(staff_catalog.write_tool_names, {"create_penjualan", "create_pengeluaran"})
        self.assertEqual(len(staff_catalog.declarations), 3)
        self.assertTrue(all(isinstance(d, types.FunctionDeclaration) for d in staff_catalog.declarations))

    def test_manifest_cache_reuses_backend_fetch(self):
        with patch("app.tool_manifest.get_tools_manifest", return_value=SAMPLE_MANIFEST) as mocked:
            get_tool_catalog("owner")
            get_tool_catalog("staff")
            self.assertEqual(mocked.call_count, 1)

    def test_normalize_tool_arguments_handles_floats_and_empty_optionals(self):
        get_menus_schema = SAMPLE_MANIFEST["tools"][0]["parameters"]
        cleaned_read = normalize_tool_arguments({"search": "   ", "kategori": None}, get_menus_schema)
        self.assertEqual(cleaned_read, {})

        expense_schema = SAMPLE_MANIFEST["tools"][2]["parameters"]
        cleaned_expense = normalize_tool_arguments(
            {
                "tanggal": " 2026-12-17 ",
                "kategori": None,
                "items": [
                    {"item": " Beras 5kg ", "harga": 65000.0, "keterangan": " Pasar pagi "},
                    {"item": "Minyak", "harga": 20000.0, "keterangan": ""},
                ],
            },
            expense_schema,
        )
        self.assertNotIn("kategori", cleaned_expense)
        self.assertEqual(cleaned_expense["tanggal"], "2026-12-17")
        self.assertEqual(cleaned_expense["items"][0], {"item": "Beras 5kg", "harga": 65000, "keterangan": "Pasar pagi"})
        self.assertEqual(cleaned_expense["items"][1], {"item": "Minyak", "harga": 20000, "keterangan": None})
        self.assertIsInstance(cleaned_expense["items"][0]["harga"], int)

    def test_validate_tool_arguments_accepts_exact_template_payloads(self):
        penjualan_schema = SAMPLE_MANIFEST["tools"][1]["parameters"]
        pengeluaran_schema = SAMPLE_MANIFEST["tools"][2]["parameters"]

        self.assertEqual(
            validate_tool_arguments(
                {
                    "tanggal": "2026-12-17",
                    "sumberPesanan": "GoFood",
                    "items": [{"menuId": "M-SOTO", "quantity": 3}],
                },
                penjualan_schema,
            ),
            [],
        )
        self.assertEqual(
            validate_tool_arguments(
                {
                    "tanggal": "2026-12-17",
                    "items": [{"menuId": "M-SOTO", "quantity": 1}],
                },
                penjualan_schema,
            ),
            [],
        )
        self.assertEqual(
            validate_tool_arguments(
                {
                    "tanggal": "2026-12-17",
                    "kategori": "Umum",
                    "items": [
                        {"item": "Beras 5kg", "harga": 65000, "keterangan": "Pasar pagi"},
                        {"item": "Gula", "harga": 15000, "keterangan": None},
                        {"item": "Minyak", "harga": 20000},
                    ],
                },
                pengeluaran_schema,
            ),
            [],
        )

    def test_validate_tool_arguments_rejects_extra_fields_enum_bounds_and_missing_required(self):
        penjualan_schema = SAMPLE_MANIFEST["tools"][1]["parameters"]
        pengeluaran_schema = SAMPLE_MANIFEST["tools"][2]["parameters"]

        # Extra top-level field & extra nested field (`harga` inside create_penjualan item)
        extra_top_errors = validate_tool_arguments(
            {
                "tanggal": "2026-12-17",
                "pelanggan": "Budi",
                "items": [{"menuId": "M-SOTO", "quantity": 2}],
            },
            penjualan_schema,
        )
        self.assertTrue(
            any("pelanggan: field tidak ada di template tool" in err for err in extra_top_errors),
            extra_top_errors,
        )

        extra_nested_errors = validate_tool_arguments(
            {
                "tanggal": "2026-12-17",
                "sumberPesanan": "Umum",
                "items": [{"menuId": "M-SOTO", "quantity": 2, "harga": 12000}],
            },
            penjualan_schema,
        )
        self.assertTrue(
            any("items[0].harga: field tidak ada di template tool" in err for err in extra_nested_errors),
            extra_nested_errors,
        )

        # Invalid enum (`GrabFood`)
        enum_errors = validate_tool_arguments(
            {
                "tanggal": "2026-12-17",
                "sumberPesanan": "GrabFood",
                "items": [{"menuId": "M-SOTO", "quantity": 2}],
            },
            penjualan_schema,
        )
        self.assertTrue(any("sumberPesanan" in err for err in enum_errors), enum_errors)

        # Zero/negative/bool quantity & harga
        bad_qty_zero = validate_tool_arguments(
            {"tanggal": "2026-12-17", "items": [{"menuId": "M-SOTO", "quantity": 0}]},
            penjualan_schema,
        )
        self.assertTrue(any("quantity" in err for err in bad_qty_zero), bad_qty_zero)

        bad_qty_neg = validate_tool_arguments(
            {"tanggal": "2026-12-17", "items": [{"menuId": "M-SOTO", "quantity": -2}]},
            penjualan_schema,
        )
        self.assertTrue(any("quantity" in err for err in bad_qty_neg), bad_qty_neg)

        bad_qty_bool = validate_tool_arguments(
            {"tanggal": "2026-12-17", "items": [{"menuId": "M-SOTO", "quantity": True}]},
            penjualan_schema,
        )
        self.assertTrue(any("quantity" in err for err in bad_qty_bool), bad_qty_bool)

        bad_harga_zero = validate_tool_arguments(
            {"tanggal": "2026-12-17", "items": [{"item": "Beras", "harga": 0}]},
            pengeluaran_schema,
        )
        self.assertTrue(any("harga" in err for err in bad_harga_zero), bad_harga_zero)

        bad_harga_neg = validate_tool_arguments(
            {"tanggal": "2026-12-17", "items": [{"item": "Beras", "harga": -5000}]},
            pengeluaran_schema,
        )
        self.assertTrue(any("harga" in err for err in bad_harga_neg), bad_harga_neg)

        # Missing required fields & empty items
        missing_required = validate_tool_arguments(
            {"sumberPesanan": "Umum"},
            penjualan_schema,
        )
        self.assertTrue(any("tanggal" in err for err in missing_required), missing_required)
        self.assertTrue(any("items" in err for err in missing_required), missing_required)

        empty_required_str = validate_tool_arguments(
            {"tanggal": "   ", "items": [{"menuId": "", "quantity": 1}]},
            penjualan_schema,
        )
        self.assertTrue(any("tanggal" in err for err in empty_required_str), empty_required_str)
        self.assertTrue(any("items[0].menuId" in err for err in empty_required_str), empty_required_str)

        empty_items = validate_tool_arguments(
            {"tanggal": "2026-12-17", "items": []},
            penjualan_schema,
        )
        self.assertTrue(any("items" in err for err in empty_items), empty_items)

        # Non-dict root
        self.assertTrue(validate_tool_arguments(["not", "a", "dict"], penjualan_schema))

    def test_validate_tool_arguments_pattern_and_calendar_date(self):
        penjualan_schema = SAMPLE_MANIFEST["tools"][1]["parameters"]

        # Valid calendar date matching ^\d{4}-\d{2}-\d{2}$
        self.assertEqual(
            validate_tool_arguments(
                {
                    "tanggal": "2026-12-17",
                    "items": [{"menuId": "M-SOTO", "quantity": 1}],
                },
                penjualan_schema,
            ),
            [],
        )

        # Invalid calendar date (matches regex, fails date.fromisoformat)
        invalid_calendar = validate_tool_arguments(
            {
                "tanggal": "2026-02-30",
                "items": [{"menuId": "M-SOTO", "quantity": 1}],
            },
            penjualan_schema,
        )
        self.assertTrue(any("tanggal" in err and "kalender" in err for err in invalid_calendar), invalid_calendar)

        # Wrong date format (fails regex pattern)
        wrong_format = validate_tool_arguments(
            {
                "tanggal": "17-12-2026",
                "items": [{"menuId": "M-SOTO", "quantity": 1}],
            },
            penjualan_schema,
        )
        self.assertTrue(any("tanggal" in err and "pola" in err for err in wrong_format), wrong_format)

        # Generic regex pattern check
        custom_schema = {
            "type": "object",
            "properties": {"kode": {"type": "string", "pattern": r"^[A-Z]+-\d+$"}},
            "required": ["kode"],
            "additionalProperties": False,
        }
        self.assertEqual(validate_tool_arguments({"kode": "MENU-42"}, custom_schema), [])
        self.assertTrue(validate_tool_arguments({"kode": "menu42"}, custom_schema))

    def test_validate_tool_arguments_enforces_maximum_on_limit(self):
        tx_schema = {
            "type": "object",
            "properties": {
                "startDate": {"type": "string", "pattern": r"^\d{4}-\d{2}-\d{2}$"},
                "endDate": {"type": "string", "pattern": r"^\d{4}-\d{2}-\d{2}$"},
                "limit": {"type": "integer", "minimum": 1, "maximum": 50},
            },
            "additionalProperties": False,
        }
        self.assertEqual(
            validate_tool_arguments({"startDate": "2026-11-01", "endDate": "2026-11-30", "limit": 20}, tx_schema),
            [],
        )
        over_max = validate_tool_arguments({"limit": 51}, tx_schema)
        self.assertTrue(any("maksimum 50" in err for err in over_max), over_max)
        under_min = validate_tool_arguments({"limit": 0}, tx_schema)
        self.assertTrue(any("minimum 1" in err for err in under_min), under_min)


if __name__ == "__main__":
    unittest.main()
