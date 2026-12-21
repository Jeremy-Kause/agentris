from types import SimpleNamespace

from google.genai import types

SAMPLE_MANIFEST = {
    "version": "1.0",
    "executeEndpoint": "/api/chat/tools/execute",
    "tools": [
        {
            "name": "get_menus",
            "type": "read",
            "requiresConfirmation": False,
            "allowedRoles": ["owner", "staff"],
            "description": "Mengambil daftar menu beserta ID, nama, kategori, dan harga resmi.",
            "parameters": {
                "type": "object",
                "properties": {
                    "search": {"type": "string"},
                    "kategori": {"type": "string"},
                },
                "additionalProperties": False,
            },
        },
        {
            "name": "create_penjualan",
            "type": "write",
            "requiresConfirmation": True,
            "allowedRoles": ["owner", "staff"],
            "targetEndpoint": "POST /api/penjualan",
            "description": "Membuat draft penjualan.",
            "parameters": {
                "type": "object",
                "properties": {
                    "tanggal": {"type": "string", "pattern": r"^\d{4}-\d{2}-\d{2}$"},
                    "sumberPesanan": {
                        "type": "string",
                        "enum": ["Umum", "GoFood", "ShopeeFood"],
                        "default": "Umum",
                    },
                    "items": {
                        "type": "array",
                        "minItems": 1,
                        "items": {
                            "type": "object",
                            "properties": {
                                "menuId": {"type": "string"},
                                "quantity": {"type": "integer", "minimum": 1},
                            },
                            "required": ["menuId", "quantity"],
                            "additionalProperties": False,
                        },
                    },
                },
                "required": ["tanggal", "items"],
                "additionalProperties": False,
            },
        },
        {
            "name": "create_pengeluaran",
            "type": "write",
            "requiresConfirmation": True,
            "allowedRoles": ["owner", "staff"],
            "targetEndpoint": "POST /api/pengeluaran",
            "description": "Membuat draft pengeluaran.",
            "parameters": {
                "type": "object",
                "properties": {
                    "tanggal": {"type": "string", "pattern": r"^\d{4}-\d{2}-\d{2}$"},
                    "kategori": {
                        "type": "string",
                        "enum": ["Umum", "GoFood", "ShopeeFood"],
                        "default": "Umum",
                    },
                    "items": {
                        "type": "array",
                        "minItems": 1,
                        "items": {
                            "type": "object",
                            "properties": {
                                "item": {"type": "string"},
                                "harga": {"type": "integer", "minimum": 1},
                                "keterangan": {"type": ["string", "null"]},
                            },
                            "required": ["item", "harga"],
                            "additionalProperties": False,
                        },
                    },
                },
                "required": ["tanggal", "items"],
                "additionalProperties": False,
            },
        },
        {
            "name": "create_menu",
            "type": "write",
            "requiresConfirmation": True,
            "allowedRoles": ["owner"],
            "targetEndpoint": "POST /api/menus",
            "description": "Membuat draft menu baru khusus owner.",
            "parameters": {
                "type": "object",
                "properties": {
                    "name": {"type": "string"},
                    "kategori": {"type": "string"},
                    "price": {"type": "integer", "minimum": 0},
                },
                "required": ["name", "kategori", "price"],
                "additionalProperties": False,
            },
        },
    ],
}


class FakeGeminiModels:
    def __init__(self, responses):
        self._responses = list(responses)
        self.calls = []

    def generate_content(self, **kwargs):
        snapshot = dict(kwargs)
        if "contents" in snapshot and isinstance(snapshot["contents"], list):
            snapshot["contents"] = list(snapshot["contents"])
        self.calls.append(snapshot)
        if not self._responses:
            raise AssertionError("Mock Gemini kehabisan respons")
        return self._responses.pop(0)


class FakeGeminiClient:
    def __init__(self, responses):
        self.models = FakeGeminiModels(responses)


def make_response(text="", function_calls=None):
    calls = [
        SimpleNamespace(name=name, args=args)
        for name, args in (function_calls or [])
    ]
    parts = []
    if text:
        parts.append(types.Part.from_text(text=text))
    for call in calls:
        parts.append(types.Part.from_function_call(name=call.name, args=call.args))
    content = types.Content(role="model", parts=parts) if parts else None
    candidates = [SimpleNamespace(content=content)] if content is not None else []
    return SimpleNamespace(text=text, function_calls=calls, candidates=candidates)
