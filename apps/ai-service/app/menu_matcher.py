
from app.backend_client import get_menus


def normalize_name(name):
    return " ".join(name.casefold().split())


def find_menu_matches(name, menus):
    normalized_name = normalize_name(name)

    if not normalized_name:
        return []

    # Prioritaskan nama menu yang sama persis.
    exact_matches = [
        menu
        for menu in menus
        if normalize_name(menu["name"]) == normalized_name
    ]

    if exact_matches:
        return exact_matches

    # Partial matching berdasarkan rangkaian kata utuh.
    # Contoh: "es teh" cocok dengan "Es Teh Manis",
    # tetapi "te" tidak cocok dengan "Es Teh".
    search_words = normalized_name.split()

    partial_matches = []

    for menu in menus:
        menu_words = normalize_name(
            menu["name"]
        ).split()

        word_count = len(search_words)

        for index in range(
            len(menu_words) - word_count + 1
        ):
            if (
                menu_words[index:index + word_count]
                == search_words
            ):
                partial_matches.append(menu)
                break

    return partial_matches


def match_income_items(items, menu_provider=None):
    if menu_provider is None:
        menu_provider = get_menus

    matched_items = []
    unmatched_items = []

    for item in items:
        name = item["namaMenu"]
        quantity = item["quantity"]

        normalized_name = normalize_name(name)

        if not normalized_name:
            unmatched_items.append({
                "name": name,
                "quantity": quantity,
            })
            continue

        result = menu_provider(
            search=normalized_name
        )

        matches = find_menu_matches(
            name,
            result["menus"],
        )

        # Jangan menebak jika menu tidak ditemukan
        # atau terdapat lebih dari satu kandidat.
        if len(matches) != 1:
            unmatched_items.append({
                "name": name,
                "quantity": quantity,
            })
            continue

        menu = matches[0]

        matched_items.append({
            "menuId": menu["id"],
            "quantity": quantity,
        })

    # Pertahankan kontrak existing dengan backend
    # dan form konfirmasi frontend.
    return {
        "status": "matched",
        "items": matched_items,
        "unmatched": unmatched_items,
    }
