import os
import unittest
from unittest.mock import patch

from app.backend_client import BackendClientError, backend_request


class BackendClientTests(unittest.TestCase):
    def test_backend_request_rejects_whitespace_only_api_key(self):
        with (
            patch("app.backend_client.AI_INTERNAL_API_KEY", "   "),
            patch.dict(os.environ, {"AI_INTERNAL_API_KEY": "   "}),
        ):
            with self.assertRaises(BackendClientError) as ctx:
                backend_request("GET", "/chat/tools")
            self.assertIn("AI_INTERNAL_API_KEY", str(ctx.exception))


if __name__ == "__main__":
    unittest.main()
