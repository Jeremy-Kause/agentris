
from datetime import date

from app.backend_client import BackendClientError


MONTH_NAMES = (
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
)


def format_rupiah(value: int) -> str:
    if type(value) is not int:
        raise ValueError("Nominal harus berupa integer")

    nominal = f"{abs(value):,}".replace(",", ".")

    if value < 0:
        return f"-Rp{nominal}"

    return f"Rp{nominal}"


def format_date(value: str) -> str:
    parsed = date.fromisoformat(value)

    return (
        f"{parsed.day} "
        f"{MONTH_NAMES[parsed.month - 1]} "
        f"{parsed.year}"
    )


def format_period(period_filter: dict) -> str:
    start = period_filter["startDate"]
    end = period_filter["endDate"]

    if start == end:
        return format_date(start)

    return (
        f"{format_date(start)} "
        f"sampai {format_date(end)}"
    )


def format_number(value: int) -> str:
    return f"{value:,}".replace(",", ".")


def format_percentage(value) -> str:
    return f"{value:g}".replace(".", ",") + "%"


def get_transaction_count(result: dict, field: str):
    # Kompatibilitas dengan respons backend lama.
    # Field yang tidak tersedia tidak dianggap nol.
    if field not in result:
        return None

    value = result[field]

    if type(value) is not int or value < 0:
        raise ValueError(
            "Jumlah transaksi harus berupa integer nonnegatif"
        )

    return value


def format_recap(result: dict) -> str:
    try:
        return _format_recap(result)

    except (KeyError, TypeError, ValueError) as exc:
        raise BackendClientError(
            "Data rekap backend tidak sesuai kontrak"
        ) from exc


def _format_recap(result: dict) -> str:
    metric = result["metric"]
    period = format_period(result["filter"])

    sales_count = get_transaction_count(
        result, "jumlahPenjualan"
    )

    expense_count = get_transaction_count(
        result, "jumlahPengeluaran"
    )

    if metric == "ringkasan":
        balance = result["balance"]
        highlights = result["highlights"]

        income = balance["pemasukan"]
        expense = balance["pengeluaran"]
        remaining = balance["selisih"]

        if sales_count == 0 and income != 0:
            raise ValueError("Data pemasukan tidak konsisten")

        if expense_count == 0 and expense != 0:
            raise ValueError("Data pengeluaran tidak konsisten")

        if (
            sales_count is not None
            and sales_count != highlights["totalNota"]
        ):
            raise ValueError("Jumlah nota tidak konsisten")

        lines = [
            f"Berikut rekap keuangan warung periode {period}:",
            "",
            f"Pemasukan: {format_rupiah(income)}",
            f"Pengeluaran: {format_rupiah(expense)}",
            f"Sisa pemasukan: {format_rupiah(remaining)}",
            "",
            (
                "Total nota penjualan: "
                f"{format_number(highlights['totalNota'])}"
            ),
            (
                "Rata-rata nilai nota: "
                f"{format_rupiah(highlights['averageOrderValue'])}"
            ),
        ]

        busiest_dates = highlights["busiestDates"]

        if busiest_dates:
            dates = ", ".join(
                format_date(value)
                for value in busiest_dates
            )

            lines.append(
                f"Hari penjualan teramai: {dates}"
            )

        if remaining < 0:
            lines.extend([
                "",
                (
                    "Pengeluaran melebihi pemasukan sebesar "
                    f"{format_rupiah(abs(remaining))}."
                ),
            ])

        if sales_count == 0 and expense_count == 0:
            if remaining != 0:
                raise ValueError("Sisa pemasukan tidak konsisten")

            lines.extend([
                "",
                "Belum ada transaksi yang tercatat "
                "pada periode tersebut.",
            ])

        return "\n".join(lines)

    if metric == "pemasukan":
        income = result["pemasukan"]
        nominal = format_rupiah(income)

        if sales_count == 0:
            if income != 0:
                raise ValueError(
                    "Data pemasukan tidak konsisten"
                )

            return (
                "Belum ada transaksi pemasukan yang tercatat "
                f"pada periode {period}. "
                f"Total pemasukan: {nominal}."
            )

        return (
            f"Total pemasukan warung periode {period} "
            f"adalah {nominal}."
        )

    if metric == "pengeluaran":
        expense = result["pengeluaran"]
        nominal = format_rupiah(expense)

        if expense_count == 0:
            if expense != 0:
                raise ValueError(
                    "Data pengeluaran tidak konsisten"
                )

            return (
                "Belum ada transaksi pengeluaran yang tercatat "
                f"pada periode {period}. "
                f"Total pengeluaran: {nominal}."
            )

        return (
            f"Total pengeluaran warung periode {period} "
            f"adalah {nominal}."
        )

    if metric == "untung_kotor":
        remaining = result["sisaPemasukan"]

        lines = []

        if sales_count == 0 and expense_count == 0:
            if remaining != 0:
                raise ValueError(
                    "Sisa pemasukan tidak konsisten"
                )

            lines.append(
                "Belum ada transaksi yang tercatat "
                f"pada periode {period}."
            )

        lines.extend([
            (
                f"Sisa pemasukan warung periode {period} "
                f"adalah {format_rupiah(remaining)}."
            ),
            "",
            (
                "Sisa pemasukan merupakan selisih antara "
                "total pemasukan dan pengeluaran, "
                "bukan perhitungan laba kotor akuntansi."
            ),
        ])

        return "\n".join(lines)

    if metric == "top_menu":
        menus = result["topMenus"]

        if not menus:
            return (
                "Belum ada data penjualan menu "
                f"pada periode {period}."
            )

        lines = [
            f"Menu terlaris periode {period}:",
            "",
        ]

        for menu in menus:
            lines.append(
                f"{menu['rank']}. {menu['name']} - "
                f"{format_number(menu['sold'])} porsi "
                f"({format_rupiah(menu['revenue'])})"
            )

        return "\n".join(lines)

    if metric == "sentimen":
        sentiment = result["sentiment"]

        if sentiment["total"] == 0:
            return (
                "Belum ada ulasan pelanggan "
                f"pada periode {period}."
            )

        lines = [
            f"Ringkasan sentimen pelanggan periode {period}:",
            "",
            (
                "Total ulasan: "
                f"{format_number(sentiment['total'])}"
            ),
            (
                f"Positif: {sentiment['positif']} "
                f"({format_percentage(sentiment['positifPct'])})"
            ),
            (
                f"Netral: {sentiment['netral']} "
                f"({format_percentage(sentiment['netralPct'])})"
            ),
            (
                f"Negatif: {sentiment['negatif']} "
                f"({format_percentage(sentiment['negatifPct'])})"
            ),
            (
                "Belum dianalisis: "
                f"{sentiment['belumDianalisis']}"
            ),
        ]

        return "\n".join(lines)

    raise BackendClientError(
        "Jenis rekap tidak didukung"
    )
