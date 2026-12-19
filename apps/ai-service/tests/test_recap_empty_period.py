
import pytest

from app.backend_client import BackendClientError
from app.recap_formatter import format_recap


PERIOD = {
    "startDate": "2025-01-01",
    "endDate": "2025-12-31",
}


def make_result(
    metric,
    income=0,
    expense=0,
    sales_count=0,
    expense_count=0,
):
    result = {
        "metric": metric,
        "filter": PERIOD.copy(),
        "jumlahPenjualan": sales_count,
        "jumlahPengeluaran": expense_count,
    }

    if metric == "pemasukan":
        result["pemasukan"] = income

    elif metric == "pengeluaran":
        result["pengeluaran"] = expense

    elif metric == "untung_kotor":
        result["sisaPemasukan"] = income - expense

    elif metric == "ringkasan":
        result["balance"] = {
            "pemasukan": income,
            "pengeluaran": expense,
            "selisih": income - expense,
        }

        result["highlights"] = {
            "totalNota": sales_count,
            "averageOrderValue": (
                income // sales_count
                if sales_count
                else 0
            ),
            "maxDailyNota": 0,
            "busiestDates": [],
        }

    return result


FINANCE_METRICS = [
    "pemasukan",
    "pengeluaran",
    "untung_kotor",
    "ringkasan",
]


@pytest.mark.parametrize("metric", FINANCE_METRICS)
def test_empty_period(metric):
    result = make_result(metric)

    reply = format_recap(result)

    assert "Belum ada transaksi" in reply
    assert "Rp0" in reply
    assert "1 Januari 2025" in reply
    assert "31 Desember 2025" in reply


@pytest.mark.parametrize("metric", FINANCE_METRICS)
def test_zero_value_transactions(metric):
    result = make_result(
        metric,
        sales_count=1,
        expense_count=1,
    )

    reply = format_recap(result)

    assert "Belum ada transaksi" not in reply
    assert "Rp0" in reply


@pytest.mark.parametrize("metric", FINANCE_METRICS)
def test_populated_period(metric):
    result = make_result(
        metric,
        income=180000,
        expense=200000,
        sales_count=4,
        expense_count=4,
    )

    reply = format_recap(result)

    assert "Belum ada transaksi" not in reply

    expected = {
        "pemasukan": "Rp180.000",
        "pengeluaran": "Rp200.000",
        "untung_kotor": "-Rp20.000",
        "ringkasan": "-Rp20.000",
    }

    assert expected[metric] in reply


@pytest.mark.parametrize("metric", FINANCE_METRICS)
def test_legacy_backend_without_counts(metric):
    result = make_result(metric)

    result.pop("jumlahPenjualan")
    result.pop("jumlahPengeluaran")

    reply = format_recap(result)

    assert "Rp0" in reply
    assert "Belum ada transaksi" not in reply


@pytest.mark.parametrize(
    "invalid_count",
    [-1, True, "0", 1.5, None],
)
def test_invalid_transaction_count(invalid_count):
    result = make_result("pemasukan")

    result["jumlahPenjualan"] = invalid_count

    with pytest.raises(BackendClientError):
        format_recap(result)


def test_income_empty_but_expenses_exist():
    result = make_result(
        "pemasukan",
        expense=50000,
        expense_count=1,
    )

    reply = format_recap(result)

    assert "Belum ada transaksi pemasukan" in reply


def test_expense_empty_but_income_exists():
    result = make_result(
        "pengeluaran",
        income=45000,
        sales_count=1,
    )

    reply = format_recap(result)

    assert "Belum ada transaksi pengeluaran" in reply


def test_zero_balance_with_transactions():
    result = make_result(
        "untung_kotor",
        income=50000,
        expense=50000,
        sales_count=1,
        expense_count=1,
    )

    reply = format_recap(result)

    assert "Rp0" in reply
    assert "Belum ada transaksi" not in reply


def test_inconsistent_income_count():
    result = make_result(
        "pemasukan",
        income=180000,
        sales_count=0,
    )

    with pytest.raises(BackendClientError):
        format_recap(result)


def test_inconsistent_expense_count():
    result = make_result(
        "pengeluaran",
        expense=200000,
        expense_count=0,
    )

    with pytest.raises(BackendClientError):
        format_recap(result)


def test_inconsistent_summary_count():
    result = make_result("ringkasan")

    result["highlights"]["totalNota"] = 2

    with pytest.raises(BackendClientError):
        format_recap(result)


def test_inconsistent_remaining_balance():
    result = make_result("untung_kotor")

    result["sisaPemasukan"] = 10000

    with pytest.raises(BackendClientError):
        format_recap(result)


def test_empty_top_menu():
    result = {
        "metric": "top_menu",
        "filter": PERIOD.copy(),
        "topMenus": [],
    }

    assert "Belum ada data penjualan menu" in format_recap(
        result
    )


def test_empty_sentiment():
    result = {
        "metric": "sentimen",
        "filter": PERIOD.copy(),
        "sentiment": {
            "total": 0,
        },
    }

    assert "Belum ada ulasan pelanggan" in format_recap(
        result
    )
