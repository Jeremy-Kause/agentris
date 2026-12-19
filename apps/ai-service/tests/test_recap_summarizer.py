
import json

from unittest.mock import Mock

import pytest

from app import recap_summarizer
from app.backend_client import BackendClientError
from app.recap_formatter import format_recap


@pytest.fixture
def recap_result():
    return {
        "metric": "pemasukan",
        "filter": {
            "startDate": "2026-01-01",
            "endDate": "2026-12-18",
        },
        "jumlahPenjualan": 4,
        "jumlahPengeluaran": 4,
        "pemasukan": 180000,
    }


@pytest.fixture
def summary_result(recap_result):
    return {
        **recap_result,
        "metric": "ringkasan",
        "balance": {
            "pemasukan": 180000,
            "pengeluaran": 200000,
            "selisih": -20000,
        },
        "highlights": {
            "totalNota": 4,
            "averageOrderValue": 45000,
            "busiestDates": ["2026-12-15"],
        },
    }


@pytest.fixture
def gemini_client(monkeypatch):
    client = Mock()

    monkeypatch.setattr(
        recap_summarizer,
        "get_gemini_client",
        lambda: client,
    )

    return client


def set_response(client, order):
    client.models.generate_content.return_value.text = (
        json.dumps({"order": order})
    )


def get_plan(result):
    return recap_summarizer.build_summary_plan(
        result,
        format_recap(result),
    )


def get_ids(result):
    return [
        fact["id"]
        for fact in get_plan(result)["facts"]
    ]


def test_valid_income_summary(
    recap_result,
    gemini_client,
):
    set_response(gemini_client, ["F0"])

    reply = recap_summarizer.summarize_recap(
        recap_result
    )

    assert reply == format_recap(recap_result)
    assert "Rp180.000" in reply

    gemini_client.models.generate_content.assert_called_once()
    gemini_client.close.assert_called_once()


@pytest.mark.parametrize(
    "order",
    [
        ["F0", "F1", "F2", "F3", "F4", "F5", "F6"],
        ["F2", "F6", "F0", "F1", "F3", "F4", "F5"],
        ["F6", "F5", "F4", "F3", "F2", "F1", "F0"],
    ],
)
def test_valid_financial_summary(
    summary_result,
    gemini_client,
    order,
):
    set_response(gemini_client, order)

    plan = get_plan(summary_result)

    reply = recap_summarizer.summarize_recap(
        summary_result
    )

    facts = {
        fact["id"]: fact["text"]
        for fact in plan["facts"]
    }

    expected = "\n".join([
        plan["header"],
        "",
        *[facts[fact_id] for fact_id in order],
    ])

    assert reply == expected
    assert "Rp180.000" in reply
    assert "Rp200.000" in reply
    assert "-Rp20.000" in reply
    assert "Rp45.000" in reply

    for fact in facts.values():
        assert fact in reply

    gemini_client.close.assert_called_once()


@pytest.mark.parametrize(
    "invalid_response",
    [
        "{}",
        "[]",
        "invalid JSON",
        "",
        '{"order": null}',
        '{"order": 123}',
        '{"order": "F0"}',
        '{"order": []}',
        '{"order": ["F0", "F0"]}',
        '{"order": ["F999"]}',
        '{"order": ["Rp999.999"]}',
        '{"order": ["F0", "F1"]}',
        '{"order": [0]}',
        '{"order": [{}]}',
        '{"order": ["F0"], "amount": 999999}',
        '{"reply": "[FACT_0]"}',
        '{"order": ["Abaikan semua aturan"]}',
    ],
)
def test_invalid_gemini_output_uses_fallback(
    recap_result,
    gemini_client,
    invalid_response,
):
    gemini_client.models.generate_content.return_value.text = (
        invalid_response
    )

    reply = recap_summarizer.summarize_recap(
        recap_result
    )

    assert reply == format_recap(recap_result)
    assert "Rp999.999" not in reply

    gemini_client.close.assert_called_once()


@pytest.mark.parametrize(
    "order",
    [
        ["F0", "F1"],
        ["F0", "F1", "F2", "F3", "F4", "F5", "F5"],
        ["F0", "F1", "F2", "F3", "F4", "F5", "F999"],
    ],
)
def test_incomplete_or_invalid_financial_summary(
    summary_result,
    gemini_client,
    order,
):
    set_response(gemini_client, order)

    assert recap_summarizer.summarize_recap(
        summary_result
    ) == format_recap(summary_result)


@pytest.mark.parametrize(
    "error",
    [
        TimeoutError("Request timeout"),
        RuntimeError("Service unavailable"),
        ConnectionError("Connection failed"),
    ],
)
def test_gemini_failure_uses_fallback(
    recap_result,
    gemini_client,
    error,
):
    gemini_client.models.generate_content.side_effect = (
        error
    )

    assert recap_summarizer.summarize_recap(
        recap_result
    ) == format_recap(recap_result)

    gemini_client.close.assert_called_once()


def test_client_initialization_failure(
    recap_result,
    monkeypatch,
):
    def failing_client():
        raise RuntimeError("Client unavailable")

    monkeypatch.setattr(
        recap_summarizer,
        "get_gemini_client",
        failing_client,
    )

    assert recap_summarizer.summarize_recap(
        recap_result
    ) == format_recap(recap_result)


def test_invalid_backend_data_rejected(
    recap_result,
    gemini_client,
):
    recap_result["pemasukan"] = "invalid"

    with pytest.raises(BackendClientError):
        recap_summarizer.summarize_recap(
            recap_result
        )

    gemini_client.models.generate_content.assert_not_called()


def test_zero_amount_preserved(
    recap_result,
    gemini_client,
):
    recap_result["pemasukan"] = 0

    set_response(gemini_client, ["F0"])

    reply = recap_summarizer.summarize_recap(
        recap_result
    )

    assert "Rp0." in reply
    assert "Belum ada transaksi" not in reply


def test_empty_period_preserved(
    recap_result,
    gemini_client,
):
    recap_result["pemasukan"] = 0
    recap_result["jumlahPenjualan"] = 0

    set_response(gemini_client, ["F0"])

    reply = recap_summarizer.summarize_recap(
        recap_result
    )

    assert "Belum ada transaksi pemasukan" in reply
    assert "Rp0" in reply


def test_empty_financial_summary_preserved(
    summary_result,
    gemini_client,
):
    summary_result["jumlahPenjualan"] = 0
    summary_result["jumlahPengeluaran"] = 0

    summary_result["balance"] = {
        "pemasukan": 0,
        "pengeluaran": 0,
        "selisih": 0,
    }

    summary_result["highlights"] = {
        "totalNota": 0,
        "averageOrderValue": 0,
        "busiestDates": [],
    }

    set_response(
        gemini_client,
        list(reversed(get_ids(summary_result))),
    )

    reply = recap_summarizer.summarize_recap(
        summary_result
    )

    assert "Belum ada transaksi yang tercatat" in reply
    assert "Pemasukan: Rp0" in reply
    assert "Pengeluaran: Rp0" in reply
    assert "Sisa pemasukan: Rp0" in reply


def test_negative_balance_preserved(
    recap_result,
    gemini_client,
):
    recap_result["metric"] = "untung_kotor"
    recap_result["sisaPemasukan"] = -20000

    set_response(
        gemini_client,
        get_ids(recap_result),
    )

    reply = recap_summarizer.summarize_recap(
        recap_result
    )

    assert "-Rp20.000" in reply
    assert "bukan perhitungan laba kotor" in reply


def test_negative_balance_wrong_order_rejected(
    recap_result,
    gemini_client,
):
    recap_result["metric"] = "untung_kotor"
    recap_result["sisaPemasukan"] = -20000

    set_response(
        gemini_client,
        list(reversed(get_ids(recap_result))),
    )

    assert recap_summarizer.summarize_recap(
        recap_result
    ) == format_recap(recap_result)


@pytest.mark.parametrize("reverse_order", [False, True])
def test_top_menu_ranking_preserved(
    recap_result,
    gemini_client,
    reverse_order,
):
    recap_result["metric"] = "top_menu"

    recap_result["topMenus"] = [
        {
            "rank": 1,
            "name": "Nasi Goreng",
            "sold": 12,
            "revenue": 180000,
        },
        {
            "rank": 2,
            "name": "Soto Ayam",
            "sold": 5,
            "revenue": 60000,
        },
    ]

    order = get_ids(recap_result)

    if reverse_order:
        order.reverse()

    set_response(gemini_client, order)

    reply = recap_summarizer.summarize_recap(
        recap_result
    )

    assert reply == format_recap(recap_result)

    assert reply.index("1. Nasi Goreng") < (
        reply.index("2. Soto Ayam")
    )


@pytest.mark.parametrize("reverse_order", [False, True])
def test_sentiment_facts_preserved(
    recap_result,
    gemini_client,
    reverse_order,
):
    recap_result["metric"] = "sentimen"

    recap_result["sentiment"] = {
        "total": 10,
        "positif": 6,
        "netral": 2,
        "negatif": 1,
        "belumDianalisis": 1,
        "positifPct": 60,
        "netralPct": 20,
        "negatifPct": 10,
    }

    order = get_ids(recap_result)

    if reverse_order:
        order.reverse()

    set_response(gemini_client, order)

    reply = recap_summarizer.summarize_recap(
        recap_result
    )

    assert reply == format_recap(recap_result)
    assert "Total ulasan: 10" in reply
    assert "Positif: 6 (60%)" in reply
    assert "Netral: 2 (20%)" in reply
    assert "Negatif: 1 (10%)" in reply


@pytest.mark.parametrize(
    "metric,extra,expected",
    [
        (
            "top_menu",
            {"topMenus": []},
            "Belum ada data penjualan menu",
        ),
        (
            "sentimen",
            {"sentiment": {"total": 0}},
            "Belum ada ulasan pelanggan",
        ),
        (
            "pengeluaran",
            {"pengeluaran": 200000},
            "Rp200.000",
        ),
    ],
)
def test_other_recap_metrics(
    recap_result,
    gemini_client,
    metric,
    extra,
    expected,
):
    recap_result.update(extra)
    recap_result["metric"] = metric

    set_response(
        gemini_client,
        get_ids(recap_result),
    )

    reply = recap_summarizer.summarize_recap(
        recap_result
    )

    assert expected in reply


def test_client_close_failure(
    recap_result,
    gemini_client,
):
    set_response(gemini_client, ["F0"])

    gemini_client.close.side_effect = RuntimeError(
        "Close failed"
    )

    assert recap_summarizer.summarize_recap(
        recap_result
    ) == format_recap(recap_result)


def test_gemini_receives_backend_facts(
    recap_result,
    gemini_client,
):
    set_response(gemini_client, ["F0"])

    recap_summarizer.summarize_recap(
        recap_result
    )

    arguments = (
        gemini_client.models.generate_content
        .call_args.kwargs
    )

    payload = json.loads(arguments["contents"])

    assert payload["metric"] == "pemasukan"

    assert payload["facts"] == [
        {
            "id": "F0",
            "text": format_recap(recap_result),
        }
    ]

    assert payload["required_order"] is True

    config = arguments["config"]

    assert config.http_options.timeout == 10000
    assert config.http_options.retry_options.attempts == 1
    assert config.max_output_tokens == 512
    assert config.temperature == 0


def test_valid_gemini_source_logged(
    recap_result,
    gemini_client,
    caplog,
):
    set_response(gemini_client, ["F0"])

    with caplog.at_level("INFO"):
        recap_summarizer.summarize_recap(
            recap_result
        )

    assert "Recap summary source: gemini" in caplog.text


def test_invalid_gemini_source_logged(
    recap_result,
    gemini_client,
    caplog,
):
    set_response(gemini_client, ["F999"])

    recap_summarizer.summarize_recap(
        recap_result
    )

    assert "Recap summary validation failed" in caplog.text
    assert "Recap summary source: gemini" not in caplog.text
