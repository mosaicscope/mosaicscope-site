#!/usr/bin/env python3
"""
Trade Me Deal Finder: one file, GUI and command line.

Start the point-and-click version (opens in your browser):
    python3 trademe_deal_finder.py

Or run a scan straight from the command line:
    python3 trademe_deal_finder.py --search "Sony projector" --pages 3 --rrp 3500
    Options: --pages N, --threshold 0.25, --min-comps 5, --lookback 30,
             --reviews reviews.json, --history-csv prices.csv, --rrp 3500, --report report.html

What it does:
  - Reads the public Trade Me search pages and stores listings, photos and price history in SQLite.
  - Matches similar items (model numbers must match), removes outliers, and flags
    listings priced well below comparable listings. Buy Now and auctions are kept separate.
  - Tracks price trends week by week, compares with an RRP you enter, and imports
    price history you exported yourself (CSV: product,date,price,source).
  - Attaches reviews from a reviews.json you supply, attributed to their source.
  - Writes an HTML report with photos, a trend chart, and a CSV of deals.

Setup: nothing to install by hand. Missing packages are installed on first run.
No Trade Me developer keys and no login are needed. The tool reads Trade Me's public
search pages, the same pages anyone sees in a browser, and reads only what they show.

Keys and passwords are never asked for or stored.
The GUI is served on 127.0.0.1 (your computer only).
Results are saved next to this file in the gui_output folder when using the GUI.
"""


# ==========================================================================
# ENGINE: Trade Me polling, matching, price analysis, trends, reports
# ==========================================================================

import argparse
import csv
import datetime as dt
import html
import json
import logging
import math
import os
import re
import sqlite3
import statistics
import sys
import time
from collections import Counter
from dataclasses import dataclass

def _ensure_dependencies():
    """Install missing third-party packages on first run, then continue."""
    import importlib
    import importlib.util
    import subprocess

    required = {"requests": "requests"}
    missing = [pkg for mod, pkg in required.items() if importlib.util.find_spec(mod) is None]
    if not missing:
        return

    print(f"Installing missing dependencies: {', '.join(missing)}")
    base = [sys.executable, "-m", "pip", "install", "--quiet"]
    attempts = [base + missing, base + ["--user"] + missing]
    for cmd in attempts:
        try:
            subprocess.check_call(cmd)
            importlib.invalidate_caches()
            return
        except subprocess.CalledProcessError:
            continue

    sys.exit(
        "Could not install dependencies automatically. Run this and try again:\n"
        f"    {sys.executable} -m pip install {' '.join(missing)}\n"
        "On Linux with a system Python, use a virtual environment: "
        "python3 -m venv venv && source venv/bin/activate"
    )


_ensure_dependencies()

import requests  # noqa: E402

log = logging.getLogger("trademe")

SITE_BASE = "https://www.trademe.co.nz"
SEARCH_PATH = "/a/marketplace/search"
BROWSER_HEADERS = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml",
    "Accept-Language": "en-NZ,en;q=0.8",
}


@dataclass
class Settings:
    request_delay: float = 2.0
    rows_per_page: int = 100
    max_retries: int = 4
    min_comparables: int = 5
    underpriced_threshold: float = 0.25
    similarity_threshold: float = 0.35   # IDF-weighted similarity for "same item"
    lookback_days: int = 30
    trim_outliers: bool = True
    review_match_threshold: float = 0.5


STOPWORDS = {
    "the", "a", "an", "and", "or", "for", "with", "of", "in", "to", "on", "at",
    "new", "used", "good", "great", "excellent", "cheap", "free", "ono", "bnib",
    "brand", "like", "as", "only", "sale", "urgent", "bargain", "wanted",
}

# Phrases normalised before tokenising, so "PlayStation 5" matches "PS5".
# Add the model names you care about, written the ways sellers write them.
PHRASE_SYNONYMS = {
    "playstation 5": "ps5",
    "play station 5": "ps5",
    "ps 5": "ps5",
    "playstation 4": "ps4",
    "iphone 15 pro max": "iphone15promax",
    "iphone 15 pro": "iphone15pro",
    "iphone 15": "iphone15",
}

SCHEMA = """
CREATE TABLE IF NOT EXISTS listings (
    listing_id   TEXT PRIMARY KEY,
    search_term  TEXT,
    title        TEXT,
    category     TEXT,
    region       TEXT,
    price_type   TEXT,
    ends         TEXT,
    url          TEXT,
    picture_url  TEXT,
    first_seen   TEXT,
    last_seen    TEXT,
    latest_price REAL,
    active       INTEGER DEFAULT 1
);
CREATE TABLE IF NOT EXISTS price_history (
    listing_id TEXT,
    price      REAL,
    seen_at    TEXT
);
CREATE INDEX IF NOT EXISTS idx_history ON price_history (listing_id, seen_at);
CREATE TABLE IF NOT EXISTS external_prices (
    product    TEXT,
    price_date TEXT,
    price      REAL,
    source     TEXT,
    UNIQUE (product, price_date, price, source)
);
CREATE INDEX IF NOT EXISTS idx_listings_term ON listings (search_term, last_seen);
"""


# ---------------------------------------------------------------- API client

def new_session():
    """A plain browser-style session. No keys and no login: it reads the public search pages."""
    session = requests.Session()
    session.headers.update(BROWSER_HEADERS)
    return session


def _retry_wait(resp, attempt):
    try:
        return float(resp.headers.get("Retry-After", ""))
    except ValueError:
        return float(2 ** (attempt + 1))


def fetch_page(session, url, params, cfg, timeout=30):
    """Fetch one public page. Retries politely on slow or busy responses, never around a block."""
    for attempt in range(cfg.max_retries):
        try:
            resp = session.get(url, params=params, timeout=timeout)
        except requests.RequestException as exc:
            wait = 2 ** attempt
            log.warning("Network error (%s); retrying in %ss", exc, wait)
            time.sleep(wait)
            continue

        if resp.status_code in (429, 500, 502, 503, 504):
            wait = _retry_wait(resp, attempt)
            log.warning("HTTP %s from Trade Me; retrying in %.0fs", resp.status_code, wait)
            time.sleep(wait)
            continue

        resp.raise_for_status()
        return resp.text

    raise RuntimeError(f"Trade Me pages still failing after {cfg.max_retries} attempts")


_CARD_LINK_RE = re.compile(r'href="(?:https://www\.trademe\.co\.nz)?/a/[^"]*?/(\d{9,})(?:[/?#"][^"]*)?"')
_CARD_TITLE_RE = re.compile(r'title="([^"]{3,200})"')
_CARD_TEXT_RE = re.compile(r">([^<]{4,200})</a>")
_CARD_PRICE_RE = re.compile(r"\$\s?(\d[\d,]*(?:\.\d{1,2})?)")
_CARD_IMG_RE = re.compile(r'<img[^>]+src="(https://[^"]+)"')


def parse_search_page(page_html):
    """Read listing cards from a public Trade Me search page.

    Written from the card layout as it was when this was written. Trade Me changes its pages,
    so run Test connection after any change: it shows what was read.
    """
    links = list(_CARD_LINK_RE.finditer(page_html))
    items, seen = [], set()
    for k, m in enumerate(links):
        lid = m.group(1)
        if lid in seen:
            continue
        seen.add(lid)
        end = links[k + 1].start() if k + 1 < len(links) else len(page_html)
        chunk = page_html[m.start():min(end, m.end() + 3000)]
        t = _CARD_TITLE_RE.search(chunk) or _CARD_TEXT_RE.search(chunk)
        title = html.unescape(t.group(1)).strip() if t else ""
        pm = _CARD_PRICE_RE.search(chunk)
        if not title or not pm:
            continue
        price = float(pm.group(1).replace(",", ""))
        buy_now = bool(re.search(r"buy\s*now", chunk, re.I))
        img = _CARD_IMG_RE.search(chunk)
        items.append({
            "ListingId": int(lid), "Title": title,
            "BuyNowPrice": price if buy_now else None,
            "StartPrice": None if buy_now else price,
            "PictureHref": img.group(1) if img else "",
            "Category": "", "Region": "",
        })
    return items


def search_listings(session, term, pages, cfg):
    items, seen = [], set()
    for page in range(1, pages + 1):
        text = fetch_page(session, SITE_BASE + SEARCH_PATH, {"search_string": term, "page": page}, cfg)
        page_items = parse_search_page(text)
        if not page_items:
            break
        for raw in page_items:
            if raw["ListingId"] not in seen:
                seen.add(raw["ListingId"])
                items.append(raw)
        if page < pages:
            time.sleep(cfg.request_delay)
    return items


def _trim_strings(obj, limit=80):
    if isinstance(obj, dict):
        return {k: _trim_strings(v, limit) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_trim_strings(v, limit) for v in obj[:20]]
    if isinstance(obj, str) and len(obj) > limit:
        return obj[:limit] + "…"
    return obj


def diagnose(session, term="test", timeout=20):
    """One plain request, no retries, returning what was seen so problems can be found.

    Used by the GUI's Test connection button. Never raises for network problems.
    """
    url = SITE_BASE + SEARCH_PATH
    out = {"url": url, "status": None, "ok": False, "error": "", "body_snippet": "",
           "item_count": None, "first_item_keys": [], "first_item": None, "parsed": None}
    try:
        resp = session.get(url, params={"search_string": term}, timeout=timeout)
    except requests.RequestException as exc:
        out["error"] = f"{type(exc).__name__}: {exc}"
        return out

    out["status"] = resp.status_code
    out["body_snippet"] = resp.text[:400]
    if resp.status_code != 200:
        return out

    items = parse_search_page(resp.text)
    out["ok"] = True
    out["item_count"] = len(items)
    if items:
        out["first_item_keys"] = sorted(items[0].keys())
        out["first_item"] = _trim_strings(items[0])
        out["parsed"] = parse_listing(items[0])
    return out


_NUM_RE = re.compile(r"\d[\d,]*(?:\.\d+)?")


def _num(value):
    if isinstance(value, (int, float)):
        return float(value) if value > 0 else None
    if isinstance(value, str):
        m = _NUM_RE.search(value)
        if m:
            n = float(m.group().replace(",", ""))
            return n if n > 0 else None
    return None


def _safe_photo_url(raw):
    """Only keep https photo links. Photos are hotlinked from Trade Me's own CDN."""
    url = raw.get("PictureHref") or ""
    if not url and isinstance(raw.get("Pictures"), list) and raw["Pictures"]:
        first = raw["Pictures"][0]
        url = first.get("Thumbnail") or first.get("Medium") or first.get("Large") or ""
    return url if isinstance(url, str) and url.startswith("https://") else ""


def parse_listing(raw):
    listing_id = raw.get("ListingId")
    if listing_id is None:
        listing_id = raw.get("Id")
    if listing_id is None:
        return None

    buy_now = _num(raw.get("BuyNowPrice"))
    start = _num(raw.get("StartPrice"))
    display = _num(raw.get("PriceDisplay"))

    if buy_now:
        price, price_type = buy_now, "buy_now"
    elif start:
        price, price_type = start, "auction"
    elif display:
        price, price_type = display, "unknown"
    else:
        return None

    return {
        "listing_id": str(listing_id),
        "title": (raw.get("Title") or "").strip(),
        "category": raw.get("Category") or raw.get("CategoryName") or "",
        "region": raw.get("Region") or "",
        "price_type": price_type,
        "ends": raw.get("EndDate") or raw.get("Ends") or "",
        "url": f"https://www.trademe.co.nz/a/{listing_id}",
        "picture_url": _safe_photo_url(raw),
        "price": price,
    }


# ----------------------------------------------------------------- storage

def open_db(path):
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    conn.executescript(SCHEMA)
    return conn


def store_listing(conn, item, term, now_iso):
    row = conn.execute(
        "SELECT latest_price FROM listings WHERE listing_id = ?", (item["listing_id"],)
    ).fetchone()
    previous = row["latest_price"] if row else None

    if row:
        conn.execute(
            """UPDATE listings SET search_term=?, title=?, category=?, region=?, price_type=?,
               ends=?, url=?, picture_url=?, last_seen=?, latest_price=?, active=1
               WHERE listing_id=?""",
            (term, item["title"], item["category"], item["region"], item["price_type"],
             item["ends"], item["url"], item["picture_url"], now_iso, item["price"],
             item["listing_id"]),
        )
    else:
        conn.execute(
            """INSERT INTO listings (listing_id, search_term, title, category, region,
               price_type, ends, url, picture_url, first_seen, last_seen, latest_price, active)
               VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)""",
            (item["listing_id"], term, item["title"], item["category"], item["region"],
             item["price_type"], item["ends"], item["url"], item["picture_url"],
             now_iso, now_iso, item["price"]),
        )

    if previous is None or previous != item["price"]:
        conn.execute(
            "INSERT INTO price_history (listing_id, price, seen_at) VALUES (?,?,?)",
            (item["listing_id"], item["price"], now_iso),
        )
    return previous


def mark_removed(conn, term, now_iso):
    """Mark listings not seen this run as inactive (sold, ended or withdrawn).
    Call only when the run reached the end of the results."""
    cur = conn.execute(
        "UPDATE listings SET active=0 WHERE search_term=? AND active=1 AND last_seen<?",
        (term, now_iso),
    )
    return cur.rowcount


# ---------------------------------------------------------------- relevance

def normalise_tokens(text):
    text = text.lower()
    for phrase, canon in PHRASE_SYNONYMS.items():
        text = text.replace(phrase, canon)
    return {w for w in re.findall(r"[a-z0-9]+", text)
            if w not in STOPWORDS and len(w) > 1}


def _is_model(token):
    """Model-like tokens mix letters and digits: ps5, iphone15pro, rx7800."""
    return any(c.isdigit() for c in token) and any(c.isalpha() for c in token)


def build_idf(token_sets):
    """Rare words count for more than common ones. Model numbers count double."""
    n = len(token_sets)
    df = Counter()
    for toks in token_sets:
        df.update(toks)
    idf = {}
    for tok, count in df.items():
        weight = math.log((n + 1) / (count + 1)) + 1
        idf[tok] = weight * 2 if _is_model(tok) else weight
    return idf


def weighted_similarity(a, b, idf):
    inter = a & b
    union = a | b
    if not union:
        return 0.0
    num = sum(idf.get(t, 1.0) for t in inter)
    den = sum(idf.get(t, 1.0) for t in union)
    return num / den


def is_same_item(a, b, idf, cfg):
    a_models = {t for t in a if _is_model(t)}
    b_models = {t for t in b if _is_model(t)}
    # Two different model numbers mean different products (PS4 vs PS5).
    if a_models and b_models and not (a_models & b_models):
        return False
    return weighted_similarity(a, b, idf) >= cfg.similarity_threshold


def trim_outliers(prices):
    if len(prices) < 5:
        return prices
    q1, _, q3 = statistics.quantiles(prices, n=4)
    iqr = q3 - q1
    kept = [p for p in prices if q1 - 1.5 * iqr <= p <= q3 + 1.5 * iqr]
    return kept or prices


# ------------------------------------------------------------------ reviews

def load_reviews(path):
    if not path:
        return []
    if not os.path.exists(path):
        log.warning("Review file %s not found; continuing without reviews", path)
        return []
    with open(path, encoding="utf-8") as f:
        data = json.load(f)

    reviews = []
    for r in data:
        product = str(r.get("product", "")).strip()
        text = str(r.get("text", "")).strip()
        if not product or not text:
            continue
        try:
            rating = float(r["rating"]) if r.get("rating") is not None else None
        except (TypeError, ValueError):
            rating = None
        reviews.append({
            "tokens": normalise_tokens(product),
            "rating": rating,
            "text": text,
            "source": str(r.get("source", "")).strip(),
            "url": str(r.get("url", "")).strip(),
            "date": str(r.get("date", "")).strip(),
        })
    log.info("Loaded %d reviews from %s", len(reviews), path)
    return reviews


def _shorten(text, limit=220):
    if len(text) <= limit:
        return text
    return text[:limit - 1].rsplit(" ", 1)[0] + "…"


def review_summary(title, reviews, cfg):
    if not reviews:
        return None
    tokens = normalise_tokens(title)
    matched = [r for r in reviews
               if weighted_similarity(tokens, r["tokens"], {}) >= cfg.review_match_threshold]
    if not matched:
        return None
    ratings = [r["rating"] for r in matched if r["rating"] is not None]
    # Show the most recent quotes first.
    matched.sort(key=lambda r: r["date"], reverse=True)
    return {
        "count": len(matched),
        "avg": round(statistics.mean(ratings), 1) if ratings else None,
        "quotes": [
            {"text": _shorten(r["text"]), "source": r["source"],
             "url": r["url"] if r["url"].startswith("https://") else "", "date": r["date"]}
            for r in matched[:2]
        ],
    }


# ------------------------------------------------------------------ analysis

def find_deals(conn, term, cfg, now):
    cutoff = (now - dt.timedelta(days=cfg.lookback_days)).isoformat()
    rows = conn.execute(
        """SELECT listing_id, title, category, url, region, price_type,
                  latest_price, picture_url
           FROM listings WHERE search_term = ? AND last_seen >= ?""",
        (term, cutoff),
    ).fetchall()

    prepared = [(r, normalise_tokens(r["title"])) for r in rows]
    idf = build_idf([toks for _, toks in prepared])
    buy_now, auctions = [], []

    for item, item_tokens in prepared:
        ptype = item["price_type"]
        if ptype not in ("buy_now", "auction"):
            continue

        peers = []
        for other, other_tokens in prepared:
            if other["listing_id"] == item["listing_id"]:
                continue
            if other["price_type"] != ptype:
                continue
            if item["category"] and other["category"] and other["category"] != item["category"]:
                continue
            if is_same_item(item_tokens, other_tokens, idf, cfg):
                peers.append(other["latest_price"])

        if cfg.trim_outliers:
            peers = trim_outliers(peers)
        if len(peers) < cfg.min_comparables:
            continue

        median = statistics.median(peers)
        q1 = statistics.quantiles(peers, n=4)[0]
        price = item["latest_price"]
        discount = 1 - price / median

        if discount < cfg.underpriced_threshold or price > q1:
            continue

        confidence = min(1.0, len(peers) / 15)
        label = "auctions (provisional)" if ptype == "auction" else "listings"
        deal = {
            "title": item["title"],
            "url": item["url"],
            "picture_url": item["picture_url"] or "",
            "region": item["region"],
            "category": item["category"],
            "price": price,
            "median": median,
            "discount": discount,
            "comparables": len(peers),
            "score": round(discount * 100 * confidence, 1),
            "reason": (f"${price:,.0f} is {discount:.0%} below the median ${median:,.0f} "
                       f"of {len(peers)} similar {label}"),
            "review": None,
        }
        (auctions if ptype == "auction" else buy_now).append(deal)

    buy_now.sort(key=lambda d: d["score"], reverse=True)
    auctions.sort(key=lambda d: d["score"], reverse=True)
    return buy_now, auctions


# ------------------------------------------------------------- price trends

def import_history(conn, path):
    """Import historical prices you exported yourself from a source that allows it.

    CSV columns: product,date,price,source   (date as YYYY-MM-DD)
    Re-importing the same file is safe; duplicate rows are ignored.
    """
    if not os.path.exists(path):
        log.warning("History file %s not found; skipping import", path)
        return 0

    added = 0
    with open(path, newline="", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            product = (row.get("product") or "").strip()
            date_text = (row.get("date") or "").strip()[:10]
            price = _num(row.get("price"))
            if not product or not price:
                continue
            try:
                dt.date.fromisoformat(date_text)
            except ValueError:
                continue
            cur = conn.execute(
                "INSERT OR IGNORE INTO external_prices (product, price_date, price, source) "
                "VALUES (?,?,?,?)",
                (product, date_text, price, (row.get("source") or "").strip()),
            )
            added += cur.rowcount
    conn.commit()
    log.info("Imported %d historical price rows from %s", added, path)
    return added


def _week_start(iso_text):
    d = dt.date.fromisoformat(iso_text[:10])
    return d - dt.timedelta(days=d.weekday())


def compute_trend(conn, term, rrp=None):
    """Price movement for a search term, from your own tracking plus imported history.

    Trade Me figures are asking prices of Buy Now listings, not sale prices.
    """
    rows = conn.execute(
        """SELECT ph.listing_id, ph.price, ph.seen_at
           FROM price_history ph JOIN listings l ON l.listing_id = ph.listing_id
           WHERE l.search_term = ? AND l.price_type = 'buy_now'
           ORDER BY ph.listing_id, ph.seen_at""",
        (term,),
    ).fetchall()

    by_listing = {}
    for r in rows:
        by_listing.setdefault(r["listing_id"], []).append((r["seen_at"], r["price"]))

    weekly, cuts = {}, []
    for history in by_listing.values():
        first_at, first_price = history[0]
        weekly.setdefault(_week_start(first_at), []).append(first_price)
        last_price = history[-1][1]
        if len(history) > 1 and last_price < first_price:
            cuts.append(1 - last_price / first_price)

    # Median asking price of listings first seen in each week.
    trade = [(week, statistics.median(p), len(p)) for week, p in sorted(weekly.items())]

    term_tokens = normalise_tokens(term)
    external = []
    for r in conn.execute(
        "SELECT product, price_date, price, source FROM external_prices ORDER BY price_date"
    ).fetchall():
        if term_tokens and term_tokens <= normalise_tokens(r["product"]):
            external.append((dt.date.fromisoformat(r["price_date"]), r["price"], r["source"]))

    latest = trade[-1][1] if trade else None
    return {
        "trade": trade,
        "external": external,
        "rrp": rrp,
        "latest_median": latest,
        "trade_change": ((latest - trade[0][1]) / trade[0][1]) if len(trade) >= 2 else None,
        "ext_change": ((external[-1][1] - external[0][1]) / external[0][1])
                      if len(external) >= 2 else None,
        "vs_rrp": ((rrp - latest) / rrp) if rrp and latest else None,   # positive = below RRP
        "cut_count": len(cuts),
        "tracked": len(by_listing),
        "avg_cut": statistics.mean(cuts) if cuts else None,
    }


def _move(v):
    return f"{'down' if v < 0 else 'up'} {abs(v):.0%}"


def _trend_svg(trend):
    points = [(d, p) for d, p, _ in trend["trade"]]
    ext = [(d, p) for d, p, _ in trend["external"]]
    allpts = points + ext
    rrp = trend["rrp"]
    if len(allpts) < 2:
        return ""

    xs = [d.toordinal() for d, _ in allpts]
    prices = [p for _, p in allpts] + ([rrp] if rrp else [])
    x0, x1 = min(xs), max(xs)
    y0, y1 = min(prices) * 0.9, max(prices) * 1.05
    if x1 == x0:
        x1 = x0 + 1
    W, H, L, R, T, B = 760, 260, 64, 20, 15, 36

    def X(d):
        return L + (d.toordinal() - x0) / (x1 - x0) * (W - L - R)

    def Y(p):
        return T + (1 - (p - y0) / (y1 - y0)) * (H - T - B)

    parts = [f"<svg class='chart' viewBox='0 0 {W} {H}' role='img' "
             f"aria-label='Price trend chart'>"]
    parts.append(f"<line x1='{L}' y1='{H - B}' x2='{W - R}' y2='{H - B}' class='axis'/>")
    if rrp:
        parts.append(f"<line x1='{L}' y1='{Y(rrp):.1f}' x2='{W - R}' y2='{Y(rrp):.1f}' class='rrp'/>"
                     f"<text x='{L + 4}' y='{Y(rrp) - 4:.1f}' class='ax'>RRP ${rrp:,.0f}</text>")
    if len(points) >= 2:
        coords = " ".join(f"{X(d):.1f},{Y(p):.1f}" for d, p in points)
        parts.append(f"<polyline class='l1' points='{coords}'/>")
    for d, p in points:
        parts.append(f"<circle cx='{X(d):.1f}' cy='{Y(p):.1f}' r='3.5' class='dot1'/>")
    for d, p in ext:
        parts.append(f"<circle cx='{X(d):.1f}' cy='{Y(p):.1f}' r='4' class='dot'/>")
    lo, hi = min(prices), max(prices)
    parts.append(f"<text x='4' y='{Y(hi) + 4:.1f}' class='ax'>${hi:,.0f}</text>")
    parts.append(f"<text x='4' y='{Y(lo) + 4:.1f}' class='ax'>${lo:,.0f}</text>")
    parts.append(f"<text x='{L}' y='{H - 12}' class='ax'>{dt.date.fromordinal(x0).isoformat()}</text>")
    parts.append(f"<text x='{W - R}' y='{H - 12}' text-anchor='end' class='ax'>"
                 f"{dt.date.fromordinal(x1).isoformat()}</text>")
    parts.append("</svg>")
    return "".join(parts)


def _trend_html(trend):
    if not trend:
        return ""

    lines = []
    trade = trend["trade"]
    if trend["trade_change"] is not None:
        lines.append(
            f"Median asking price of new Buy Now listings is "
            f"<b>{_move(trend['trade_change'])}</b> between week of {trade[0][0].isoformat()} "
            f"({_money(trade[0][1])}) and week of {trade[-1][0].isoformat()} "
            f"({_money(trade[-1][1])}), across {len(trade)} weeks tracked."
        )
    else:
        lines.append("Not enough tracked history yet. The trend needs listings first seen in "
                     "at least two different weeks, so keep running the engine on a schedule.")

    if trend["vs_rrp"] is not None:
        direction = "below" if trend["vs_rrp"] >= 0 else "above"
        lines.append(f"Latest median {_money(trend['latest_median'])} is "
                     f"<b>{abs(trend['vs_rrp']):.0%} {direction}</b> the RRP of {_money(trend['rrp'])}.")

    ext = trend["external"]
    if trend["ext_change"] is not None:
        sources = ", ".join(sorted({s for _, _, s in ext if s})) or "imported file"
        lines.append(
            f"Imported history ({len(ext)} points, source: {html.escape(sources)}): "
            f"{_money(ext[0][1])} on {ext[0][0].isoformat()} to {_money(ext[-1][1])} on "
            f"{ext[-1][0].isoformat()}, <b>{_move(trend['ext_change'])}</b>."
        )

    if trend["avg_cut"] is not None:
        lines.append(f"{trend['cut_count']} of {trend['tracked']} tracked listings cut their price, "
                     f"by an average of <b>{trend['avg_cut']:.0%}</b>.")

    items = "".join(f"<li>{line}</li>" for line in lines)
    return (f"<h2>Price trend</h2><ul>{items}</ul>{_trend_svg(trend)}"
            "<p class='note'>Blue line: median asking price of listings first seen each week. "
            "Orange dots: imported historical prices. Asking prices are not sale prices.</p>")


# ------------------------------------------------------------------ outputs

def write_csv(path, deals):
    fields = ["score", "title", "price", "median", "discount", "comparables",
              "region", "category", "url", "picture_url", "reason",
              "review_avg", "review_count"]
    with open(path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        for d in deals:
            rev = d.get("review") or {}
            writer.writerow({**d, "review_avg": rev.get("avg"), "review_count": rev.get("count")})


def _money(v):
    return f"${v:,.0f}"


def _card(d, provisional=False):
    safe_url = html.escape(d["url"])
    if d["picture_url"]:
        img = (f"<a href='{safe_url}'><img src='{html.escape(d['picture_url'])}' "
               f"alt='' loading='lazy'></a>")
    else:
        img = "<div class='noimg'>No photo</div>"

    rev = d.get("review")
    if rev:
        stars = f"★ {rev['avg']} avg · " if rev["avg"] is not None else ""
        quotes = "".join(
            f"<blockquote>“{html.escape(q['text'])}”<cite>"
            + (f" <a href='{html.escape(q['url'])}'>{html.escape(q['source'] or 'source')}</a>"
               if q["url"] else f" {html.escape(q['source'] or 'source')}")
            + (f" · {html.escape(q['date'])}" if q["date"] else "")
            + "</cite></blockquote>"
            for q in rev["quotes"]
        )
        review_html = f"<p class='rev'>{stars}{rev['count']} review(s)</p>{quotes}"
    else:
        review_html = "<p class='note'>No reviews supplied for this item.</p>"

    flag = "<span class='flag'>Provisional</span>" if provisional else ""
    return f"""<article class='card'>
{img}
<div class='body'>
<h3><a href='{safe_url}'>{html.escape(d['title'])}</a></h3>
<p class='price'>{_money(d['price'])} <span class='muted'>median {_money(d['median'])}</span> {flag}</p>
<p class='muted'>{html.escape(d['reason'])} · score {d['score']}</p>
{review_html}
</div></article>"""


def write_report(path, term, summary, deals, auction_deals, drops, run_time, trend=None):
    prices = summary["prices"]
    if prices:
        price_line = (f"{_money(min(prices))} to {_money(max(prices))}, "
                      f"median {_money(statistics.median(prices))}")
    else:
        price_line = "No Buy Now prices found"

    removed_line = (str(summary["removed"]) if summary["removed"] is not None
                    else "not checked (run did not reach the end of results)")

    trend_html = _trend_html(trend)
    deal_cards = "".join(_card(d) for d in deals[:24]) or "<p>No underpriced Buy Now listings this run.</p>"
    auction_cards = "".join(_card(d, True) for d in auction_deals[:12]) or "<p>None this run.</p>"

    drop_rows = "".join(
        f"<tr><td><a href='{html.escape(d['url'])}'>{html.escape(d['title'])}</a></td>"
        f"<td>{_money(d['old'])}</td><td>{_money(d['new'])}</td></tr>"
        for d in drops[:30]
    ) or "<tr><td colspan='3'>No price drops since the last run.</td></tr>"

    page = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Trade Me report: {html.escape(term)}</title>
<style>
:root {{ color-scheme: light dark; }}
body {{ font-family: system-ui, -apple-system, sans-serif; max-width: 1100px; margin: 2rem auto; padding: 0 1rem; line-height: 1.45; }}
h1 {{ margin-bottom: .2rem; }}
h2 {{ margin-top: 2.2rem; border-bottom: 1px solid #8884; padding-bottom: .3rem; }}
.muted, .note {{ color: #777; font-size: .9rem; }}
.stats {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: .6rem; margin: 1rem 0; }}
.stat {{ border: 1px solid #8884; border-radius: 8px; padding: .6rem .8rem; }}
.stat b {{ display: block; font-size: 1.3rem; }}
.grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }}
.card {{ border: 1px solid #8884; border-radius: 10px; overflow: hidden; display: flex; flex-direction: column; }}
.card img {{ width: 100%; height: 190px; object-fit: cover; display: block; background: #8882; }}
.noimg {{ height: 190px; display: flex; align-items: center; justify-content: center; background: #8882; color: #777; }}
.body {{ padding: .7rem .9rem; }}
.body h3 {{ font-size: 1rem; margin: 0 0 .3rem; }}
.price {{ font-size: 1.2rem; font-weight: 600; margin: .2rem 0; }}
.flag {{ background: #b8860b33; border-radius: 4px; padding: 0 .4rem; font-size: .75rem; font-weight: 400; }}
.rev {{ font-weight: 600; margin: .6rem 0 .2rem; }}
blockquote {{ margin: .4rem 0; padding-left: .7rem; border-left: 3px solid #8885; font-size: .9rem; }}
blockquote cite {{ display: block; font-size: .8rem; color: #777; font-style: normal; margin-top: .2rem; }}
.chart {{ width: 100%; height: auto; margin-top: .5rem; }}
.chart .l1 {{ fill: none; stroke: #2a7de1; stroke-width: 2.5; }}
.chart .dot1 {{ fill: #2a7de1; }}
.chart .dot {{ fill: #e1862a; }}
.chart .rrp {{ stroke: #888; stroke-dasharray: 5 4; }}
.chart .axis {{ stroke: #8886; }}
.chart .ax {{ fill: #888; font-size: 11px; }}
table {{ border-collapse: collapse; width: 100%; }}
th, td {{ text-align: left; padding: .4rem .6rem; border-bottom: 1px solid #8883; }}
</style></head><body>
<h1>Trade Me report: {html.escape(term)}</h1>
<p class="muted">Run at {html.escape(run_time)}</p>
<div class="stats">
<div class="stat">Listings scanned<b>{summary['scanned']}</b></div>
<div class="stat">Underpriced Buy Now<b>{len(deals)}</b></div>
<div class="stat">Auctions to watch<b>{len(auction_deals)}</b></div>
<div class="stat">Price drops since last run<b>{len(drops)}</b></div>
<div class="stat">No longer listed<b>{html.escape(removed_line)}</b></div>
</div>
<p class="muted">Buy Now price range: {html.escape(price_line)}</p>

{trend_html}

<h2>Underpriced Buy Now listings</h2>
<div class="grid">{deal_cards}</div>

<h2>Auctions under the median</h2>
<p class="note">Bids are not final prices. Treat these as leads, not confirmed bargains.</p>
<div class="grid">{auction_cards}</div>

<h2>Price drops since last run</h2>
<table><tr><th>Listing</th><th>Was</th><th>Now</th></tr>{drop_rows}</table>
</body></html>"""

    with open(path, "w", encoding="utf-8") as f:
        f.write(page)


# ---------------------------------------------------------------------- main

def run(args):
    cfg = Settings(
        underpriced_threshold=args.threshold,
        min_comparables=max(4, args.min_comps),
        lookback_days=args.lookback,
    )
    session = new_session()
    conn = open_db(args.db)
    now = dt.datetime.now(dt.timezone.utc)
    now_iso = now.isoformat()

    log.info("Searching Trade Me for %r (up to %d page(s))", args.search, args.pages)
    raw_items = search_listings(session, args.search, args.pages, cfg)
    complete = len(raw_items) < args.pages * cfg.rows_per_page

    prices, drops, scanned = [], [], 0
    for raw in raw_items:
        item = parse_listing(raw)
        if item is None:
            continue
        scanned += 1
        if item["price_type"] == "buy_now":
            prices.append(item["price"])
        previous = store_listing(conn, item, args.search, now_iso)
        if previous is not None and item["price"] < previous:
            drops.append({"title": item["title"], "url": item["url"],
                          "old": previous, "new": item["price"]})

    removed = mark_removed(conn, args.search, now_iso) if complete else None
    conn.commit()

    if args.history_csv:
        import_history(conn, args.history_csv)
    trend = compute_trend(conn, args.search, args.rrp)

    deals, auction_deals = find_deals(conn, args.search, cfg, now)
    conn.close()

    reviews = load_reviews(args.reviews)
    for d in deals + auction_deals:
        d["review"] = review_summary(d["title"], reviews, cfg)

    summary = {"scanned": scanned, "prices": prices, "removed": removed}
    run_time = now.strftime("%Y-%m-%d %H:%M UTC")
    write_report(args.report, args.search, summary, deals, auction_deals, drops, run_time, trend)
    csv_path = os.path.splitext(args.report)[0] + ".csv"
    write_csv(csv_path, deals + auction_deals)

    log.info("Scanned %d priced listings", scanned)
    log.info("Underpriced Buy Now: %d | auctions (provisional): %d", len(deals), len(auction_deals))
    log.info("Price drops since last run: %d", len(drops))
    log.info("Report: %s | CSV: %s", args.report, csv_path)
    return {
        "search": args.search,
        "scanned": scanned,
        "deals": len(deals),
        "auctions": len(auction_deals),
        "drops": len(drops),
        "removed": removed,
        "report": args.report,
        "csv": csv_path,
    }


def cli_main():
    parser = argparse.ArgumentParser(description="Trade Me underpriced finder (v3)")
    parser.add_argument("--search", required=True, help="search term, e.g. 'PS5'")
    parser.add_argument("--pages", type=int, default=3, help="result pages to fetch")
    parser.add_argument("--db", default="trademe_v3.db", help="SQLite database path")
    parser.add_argument("--report", default="report.html", help="HTML report path")
    parser.add_argument("--reviews", default="", help="optional reviews.json path")
    parser.add_argument("--history-csv", default="",
                        help="CSV of historical prices you exported yourself "
                             "(columns: product,date,price,source)")
    parser.add_argument("--rrp", type=float, default=None,
                        help="launch/RRP price in NZD, to show how far the market is below it")
    parser.add_argument("--threshold", type=float, default=0.25,
                        help="minimum discount below median (default 0.25)")
    parser.add_argument("--min-comps", type=int, default=5,
                        help="minimum similar listings (default 5, minimum 4)")
    parser.add_argument("--lookback", type=int, default=30,
                        help="days of listings used as comparables (default 30)")
    parser.add_argument("-v", "--verbose", action="store_true")
    args = parser.parse_args()

    logging.basicConfig(
        level=logging.DEBUG if args.verbose else logging.INFO,
        format="%(asctime)s %(levelname)s %(message)s",
    )
    run(args)


# ==========================================================================
# GUI: local browser interface
# ==========================================================================

import argparse
import json
import logging
import os
import secrets
import sys
import threading
import time
import traceback
import webbrowser
from argparse import Namespace
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

HERE = os.path.dirname(os.path.abspath(__file__))
engine = sys.modules[__name__]   # the engine code above lives in this same file

OUT_DIR = os.path.join(HERE, "gui_output")
os.makedirs(OUT_DIR, exist_ok=True)

TOKEN = secrets.token_urlsafe(24)   # blocks other web pages from calling this local server
MAX_BODY = 8 * 1024 * 1024

JOB_LOCK = threading.Lock()
JOB = {"state": "idle", "log": [], "summary": None,
       "error": {"title": "", "fix": "", "detail": ""}}


# ------------------------------------------------------------ plain English

def http_advice(status):
    """Return (headline, what to do) for an HTTP status from Trade Me."""
    if status in (401, 403):
        return (f"Trade Me refused the request (error {status})",
                "Trade Me is blocking automatic reading from this computer for now. Wait a while "
                "before trying again, and do not send more searches than you need.")
    if status == 404:
        return ("Trade Me could not find the search address this tool uses (error 404)",
                "The tool's search address may be out of date. Click Test connection, open the "
                "technical details, and send them to Claude so it can be corrected.")
    if status == 429:
        return ("Trade Me says you are sending too many requests (error 429)",
                "Wait a few minutes, then try again with fewer pages.")
    if status and status >= 500:
        return (f"Trade Me is having a problem on its side (error {status})",
                "This is not caused by anything on your computer. Wait a few minutes and try again.")
    return (f"Trade Me returned an unexpected answer (error {status})",
            "Open the technical details and send them to Claude.")


def explain_error(exc):
    """Turn any failure into {title, fix, detail} in plain English."""
    requests = engine.requests

    if isinstance(exc, SystemExit):
        return {"title": "The tool could not start",
                "fix": "Open the technical details and send them to Claude.",
                "detail": str(exc.code or "")}

    if isinstance(exc, requests.HTTPError) and exc.response is not None:
        title, fix = http_advice(exc.response.status_code)
        return {"title": title, "fix": fix, "detail": exc.response.text[:400]}

    if isinstance(exc, (requests.ConnectionError, requests.Timeout)):
        return {"title": "Could not reach Trade Me",
                "fix": "Check your internet connection, and turn off any VPN or firewall that "
                       "might block trademe.co.nz, then try again.",
                "detail": f"{type(exc).__name__}: {exc}"}

    if isinstance(exc, RuntimeError) and "still failing" in str(exc):
        return {"title": "Trade Me kept returning errors",
                "fix": "It may be busy or rate-limiting you. Wait a few minutes and try again "
                       "with fewer pages.",
                "detail": str(exc)}

    tail = "".join(traceback.format_exception(type(exc), exc, exc.__traceback__)[-4:])
    return {"title": "Something unexpected went wrong",
            "fix": "Open the log below and send it to Claude, including this message.",
            "detail": f"{type(exc).__name__}: {exc}\n{tail}"}


# ---------------------------------------------------------- connection test

def do_test():
    session = engine.new_session()
    d = engine.diagnose(session)
    status = d["status"]

    if status is None:
        return {"ok": False, "headline": "Could not reach Trade Me",
                "fix": "Check your internet connection, and turn off any VPN or firewall that "
                       "might block trademe.co.nz, then try again.",
                "details": d}
    if status != 200:
        headline, fix = http_advice(status)
        return {"ok": False, "headline": headline, "fix": fix, "details": d}
    if not d["ok"]:
        return {"ok": False, "headline": "Trade Me answered, but in a format the tool does not understand",
                "fix": "Open the technical details and send them to Claude.", "details": d}
    if d["item_count"] == 0:
        return {"ok": False, "headline": "The page loaded, but it holds no listings to read",
                "fix": "Trade Me fills in its listings inside your browser and asks automated tools not to "
                       "read its search pages, so live scanning does not work. Use Option A: paste listings.",
                "details": d}
    if d["parsed"] is None:
        return {"ok": False, "headline": "Connected, but the tool cannot read the listing prices",
                "fix": "Open the technical details, copy them, and send them to Claude. "
                       "It needs to adjust how listings are read.",
                "details": d}

    p = d["parsed"]
    return {"ok": True, "headline": "Connected. The tool can read listings from the public search page.",
            "fix": f"Example listing read correctly: {p['title']} at ${p['price']:,.0f}.",
            "details": d}


# ------------------------------------------------------------------- scans

class JobLogHandler(logging.Handler):
    def emit(self, record):
        JOB["log"].append(time.strftime("%H:%M:%S  ") + record.getMessage())


def job_worker(args):
    handler = JobLogHandler()
    engine.log.addHandler(handler)
    engine.log.setLevel(logging.INFO)
    try:
        summary = engine.run(args)
        with JOB_LOCK:
            JOB["summary"] = summary
            JOB["state"] = "done"
    except (Exception, SystemExit) as exc:
        err = explain_error(exc)
        JOB["log"].append(time.strftime("%H:%M:%S  ") + "Stopped: " + err["title"])
        with JOB_LOCK:
            JOB["error"] = err
            JOB["state"] = "error"
    finally:
        engine.log.removeHandler(handler)


def start_scan(payload):
    """Validate the form, then start a background scan. Returns a dict for the browser."""
    def problem(headline, fix=""):
        return {"ok": False, "headline": headline, "fix": fix}

    search = str(payload.get("search", "")).strip()
    if not search:
        return problem("Type what you want to scan for", "For example: Sony projector")

    try:
        pages = max(1, min(10, int(payload.get("pages", 3))))
        threshold = float(payload.get("threshold", 25)) / 100
    except (TypeError, ValueError):
        return problem("The pages or discount number is not valid", "Use whole numbers, like 3 and 25.")
    if not 0.05 <= threshold <= 0.9:
        return problem("The discount must be between 5 and 90 percent")

    rrp_text = str(payload.get("rrp", "")).strip().replace("$", "").replace(",", "")
    try:
        rrp = float(rrp_text) if rrp_text else None
    except ValueError:
        return problem("The launch price (RRP) is not a number", "Type digits only, like 3500, or leave it blank.")

    history_path = ""
    history_text = str(payload.get("history_text", ""))
    if history_text.strip():
        header = history_text.splitlines()[0].lower()
        if not all(col in header for col in ("product", "date", "price")):
            return problem("The price history file needs the columns: product, date, price, source",
                           "Open it in a spreadsheet and check the first row.")
        history_path = os.path.join(OUT_DIR, "uploaded_history.csv")
        with open(history_path, "w", encoding="utf-8") as f:
            f.write(history_text)

    reviews_path = ""
    reviews_text = str(payload.get("reviews_text", ""))
    if reviews_text.strip():
        try:
            json.loads(reviews_text)
        except ValueError:
            return problem("The reviews file is not valid JSON", "Check it for a missing comma or bracket.")
        reviews_path = os.path.join(OUT_DIR, "uploaded_reviews.json")
        with open(reviews_path, "w", encoding="utf-8") as f:
            f.write(reviews_text)

    args = Namespace(
        search=search, pages=pages, db=os.path.join(OUT_DIR, "trademe_v3.db"),
        report=os.path.join(OUT_DIR, "report.html"), reviews=reviews_path,
        threshold=threshold, min_comps=5, lookback=30,
        history_csv=history_path, rrp=rrp, verbose=False,
    )

    with JOB_LOCK:
        if JOB["state"] == "running":
            return problem("A scan is already running", "Wait for it to finish.")
        JOB.update(state="running", log=[], summary=None,
                   error={"title": "", "fix": "", "detail": ""})

    # Remove old results so a failed scan never shows stale numbers.
    for name in ("report.html", "report.csv"):
        try:
            os.remove(os.path.join(OUT_DIR, name))
        except FileNotFoundError:
            pass

    threading.Thread(target=job_worker, args=(args,), daemon=True).start()
    return {"ok": True}


def job_snapshot():
    with JOB_LOCK:
        return {"state": JOB["state"], "log": list(JOB["log"]),
                "summary": JOB["summary"], "error": dict(JOB["error"])}


# --------------------------------------------------- paste mode

_PASTE_PRICE_RE = re.compile(r"\$\s*(\d[\d,]*(?:\.\d{1,2})?)")
_PASTE_TRAILING_RE = re.compile(r"(?:^|[\s,|:\-\u2013\u2014])(\d[\d,]*(?:\.\d{1,2})?)\s*$")
_PASTE_URL_RE = re.compile(r"https?://\S+")
MAX_PASTE_LINES = 500


def parse_pasted(text):
    """Read one listing per line: a title, a price, and optionally a link.

    Prices are best written with a dollar sign ($1,450). A bare number at the very
    end of the line is also accepted. Returns (rows, skipped_lines).
    """
    rows, skipped = [], []
    for raw in text.splitlines():
        line = raw.strip()
        if not line:
            continue

        url = ""
        m = _PASTE_URL_RE.search(line)
        if m:
            url = m.group().rstrip(".,);")
            line = (line[:m.start()] + " " + line[m.end():]).strip()

        price = None
        pm = _PASTE_PRICE_RE.search(line)
        if pm:
            price = float(pm.group(1).replace(",", ""))
            before = re.sub(r"(?i)\bNZD?\s*$", "", line[:pm.start()])   # drop "NZ" from "NZ$890"
            line = before + " " + line[pm.end():]
        else:
            tm = _PASTE_TRAILING_RE.search(line)
            if tm:
                price = float(tm.group(1).replace(",", ""))
                line = line[:tm.start(1)]

        title = re.sub(r"^[\s|\-\u2013\u2014,:\u2022*]+", "", line)
        title = re.sub(r"[\s|\-\u2013\u2014,:]+$", "", title)
        title = re.sub(r"\s{2,}", " ", title).strip()

        if price and price > 0 and title:
            rows.append({"title": title, "price": price, "url": url})
        else:
            skipped.append(raw.strip()[:120])
    return rows, skipped


def analyze_pasted(rows, threshold, rrp=None):
    """Score pasted listings against each other. Needs 3 or more similar listings to judge one."""
    cfg = Settings(underpriced_threshold=threshold, min_comparables=3)
    toks = [normalise_tokens(r["title"]) for r in rows]
    idf = build_idf(toks)

    out = []
    for i, r in enumerate(rows):
        peers = [rows[j]["price"] for j in range(len(rows))
                 if j != i and is_same_item(toks[i], toks[j], idf, cfg)]
        peers = trim_outliers(peers)

        row = dict(r, typical=None, discount=None, comparables=len(peers),
                   flag=False, note="", vs_rrp=None)
        if len(peers) >= cfg.min_comparables:
            median = statistics.median(peers)
            discount = 1 - r["price"] / median
            cheapest_ok = True
            if len(peers) >= 5:
                cheapest_ok = r["price"] <= statistics.quantiles(peers, n=4)[0]
            row.update(typical=median, discount=discount,
                       flag=discount >= threshold and cheapest_ok)
        else:
            row["note"] = f"Only {len(peers)} similar listing(s) pasted. Need at least 3 to judge."
        if rrp:
            row["vs_rrp"] = 1 - r["price"] / rrp
        out.append(row)

    out.sort(key=lambda x: (not x["flag"], -(x["discount"] if x["discount"] is not None else -9)))
    return out


def do_paste(payload):
    def problem(headline, fix=""):
        return {"ok": False, "headline": headline, "fix": fix}

    text = str(payload.get("text", ""))
    if not text.strip():
        return problem("Paste some listings first", "One per line, with the price, like: Sony projector $1,450")
    try:
        threshold = float(payload.get("threshold", 25)) / 100
    except (TypeError, ValueError):
        return problem("The discount number is not valid", "Use a whole number, like 25.")
    if not 0.05 <= threshold <= 0.9:
        return problem("The discount must be between 5 and 90 percent")

    rrp_text = str(payload.get("rrp", "")).strip().replace("$", "").replace(",", "")
    try:
        rrp = float(rrp_text) if rrp_text else None
    except ValueError:
        return problem("The launch price (RRP) is not a number", "Type digits only, like 3500, or leave it blank.")

    rows, skipped = parse_pasted(text)
    if len(rows) > MAX_PASTE_LINES:
        return problem(f"That is more than {MAX_PASTE_LINES} listings", "Paste a smaller batch.")
    if not rows:
        return problem("No listings with a price could be read",
                       "Put the price on each line, like: Sony projector $1,450")

    analysed = analyze_pasted(rows, threshold, rrp)
    return {"ok": True, "rows": analysed, "skipped": skipped[:20],
            "flagged": sum(1 for r in analysed if r["flag"])}


# -------------------------------------------------------------------- page

PAGE = r"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Trade Me Deal Finder</title>
<style>
:root{color-scheme:light dark;--bd:#8885;--ac:#1565c0;--ok:#1b8a3a;--bad:#c62828;--warn:#b26a00}
*{box-sizing:border-box}
body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;max-width:900px;margin:0 auto;padding:1.2rem;line-height:1.5;font-size:17px}
h1{margin:.2rem 0}.sub{color:#777;margin:0 0 1.2rem}
.card{border:1px solid var(--bd);border-radius:12px;padding:1.1rem 1.3rem;margin-bottom:1.1rem}
.card h2{margin:0 0 .5rem;font-size:1.2rem}
label{display:block;font-weight:600;margin:.8rem 0 .25rem}
.hint{font-weight:400;color:#777;font-size:.9rem}
p.help{color:#777;margin:.2rem 0 .6rem;font-size:.95rem}
input[type=text],input[type=password],input[type=number],input[type=file],select{width:100%;padding:.6rem .7rem;font-size:1rem;border:1px solid var(--bd);border-radius:8px;background:transparent;color:inherit}
.row{display:grid;grid-template-columns:1fr 1fr;gap:.8rem}
@media(max-width:640px){.row{grid-template-columns:1fr}}
button{font-size:1rem;padding:.65rem 1.2rem;border-radius:8px;border:1px solid var(--bd);background:transparent;color:inherit;cursor:pointer}
button.primary{background:var(--ac);color:#fff;border-color:var(--ac);font-size:1.15rem;padding:.85rem 2rem;font-weight:600}
button:disabled{opacity:.5;cursor:not-allowed}
.status{margin-top:.8rem;padding:.7rem .9rem;border-radius:8px;border:2px solid var(--bd);display:none}
.status.ok{display:block;border-color:var(--ok)}.status.bad{display:block;border-color:var(--bad)}.status.warn{display:block;border-color:var(--warn)}
.status b{display:block;margin-bottom:.15rem}
details{margin-top:.8rem}summary{cursor:pointer;color:var(--ac)}
textarea{width:100%;padding:.6rem .7rem;font-size:.95rem;border:1px solid var(--bd);border-radius:8px;background:transparent;color:inherit;font-family:inherit}
table.res{border-collapse:collapse;width:100%;margin-top:.8rem;font-size:.95rem}
table.res th,table.res td{text-align:left;padding:.45rem .55rem;border-bottom:1px solid var(--bd);vertical-align:top}
table.res tr.flag{background:rgba(27,138,58,.14)}
.tablewrap{overflow-x:auto}
pre{white-space:pre-wrap;word-break:break-word;background:#8881;padding:.6rem;border-radius:8px;font-size:.85rem;max-height:260px;overflow:auto}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.7rem;margin:1rem 0}
.stat{border:1px solid var(--bd);border-radius:10px;padding:.6rem .8rem}.stat b{display:block;font-size:1.7rem}
.links{display:flex;gap:.7rem;flex-wrap:wrap;margin-top:.5rem}
.links a{padding:.55rem 1rem;border:1px solid var(--bd);border-radius:8px;text-decoration:none;color:inherit}
iframe{width:100%;height:760px;border:1px solid var(--bd);border-radius:10px;margin-top:1rem;background:#fff}
.bar{height:6px;border-radius:3px;background:#8883;overflow:hidden;display:none;margin-top:.8rem}
.bar i{display:block;height:100%;width:30%;background:var(--ac);animation:slide 1.1s infinite ease-in-out}
@keyframes slide{0%{margin-left:-30%}100%{margin-left:100%}}
</style></head><body>
<h1>Trade Me Deal Finder</h1>
<p class="sub">Finds underpriced listings and tracks how prices move. Two ways to use it: paste listings (works right now, no setup), or run a live scan (needs free Trade Me keys).</p>

<section class="card">
<h2>Option A: Paste listings (no setup)</h2>
<p class="help">Copy listings from Trade Me, Facebook or anywhere, one per line, with the price.
Example: <code>Sony VPL-HW45ES projector $1,450 https://...</code> You need at least 3 similar listings
for it to judge a price.</p>
<textarea id="pasteBox" rows="9" placeholder="Sony VPL-HW45ES projector $1,450&#10;Sony VPL-HW45ES home theatre projector $1,500&#10;Sony VPL-HW45ES 4K projector $1,390&#10;Sony VPL-HW45ES projector, barely used $890"></textarea>
<div class="row">
<div><label for="pthr">Flag listings at least this % cheaper than usual</label><input type="number" id="pthr" value="25" min="5" max="90"></div>
<div><label for="prrp">Launch price (RRP) in NZD <span class="hint">(optional)</span></label><input type="text" id="prrp" placeholder="3500"></div>
</div>
<p style="margin-top:1rem"><button id="pasteBtn" class="primary">Analyze pasted listings</button></p>
<div id="pasteStatus" class="status"></div>
<div id="pasteResults"></div>
</section>

<h2 style="margin:1.8rem 0 .6rem">Option B: Live scan (no keys, no login)</h2>

<section class="card">
<h2>Step 1: Check the connection</h2>
<p class="help">This reads Trade Me's public search pages, the same ones you see in a browser.
No account, keys or password are needed.</p>
<p style="margin-top:1rem"><button id="testBtn">Test connection</button></p>
<div id="testStatus" class="status"></div>
<details id="detailsBox" style="display:none"><summary>Technical details (send these to Claude if something is wrong)</summary>
<pre id="details"></pre><button id="copyBtn">Copy details</button></details>
</section>

<section class="card">
<h2>Step 2: What should it scan?</h2>
<label for="search">Search for <span class="hint">(what you would type into Trade Me)</span></label>
<input type="text" id="search" placeholder="Sony projector">
<div class="row">
<div><label for="pages">How much to check</label>
<select id="pages"><option value="1">Quick: about 100 listings</option><option value="3" selected>Normal: about 300 listings</option><option value="5">Thorough: about 500 listings</option></select></div>
<div><label for="thr">Flag listings at least this % cheaper than usual</label>
<input type="number" id="thr" value="25" min="5" max="90"></div>
</div>
<label for="rrp">Launch price (RRP) in NZD <span class="hint">(optional, shows how far prices have fallen)</span></label>
<input type="text" id="rrp" placeholder="3500">
<details><summary>Optional: add your own files</summary>
<label for="hist">Price history CSV <span class="hint">(columns: product, date, price, source)</span></label>
<input type="file" id="hist" accept=".csv,text/csv">
<label for="revs">Reviews file <span class="hint">(reviews.json you made yourself)</span></label>
<input type="file" id="revs" accept=".json,application/json">
</details>
</section>

<section class="card">
<h2>Step 3: Scan</h2>
<button id="scanBtn" class="primary">Scan now</button>
<div class="bar" id="bar"><i></i></div>
<div id="scanStatus" class="status"></div>
<details id="logBox" style="display:none" open><summary>What it is doing</summary><pre id="log"></pre></details>
<div id="results" style="display:none">
<div id="verdict" class="status"></div>
<div class="stats" id="stats"></div>
<div class="links"><a id="openReport" href="/report.html" target="_blank">Open full report in a new tab</a><a id="csvLink" href="/report.csv" download="deals.csv">Download deals as CSV</a></div>
<iframe id="frame" title="Report"></iframe>
</div>
</section>

<script>
const TOKEN="__TOKEN__";
const $=id=>document.getElementById(id);

async function api(path,body){
  const opt=body===undefined?{headers:{"X-Token":TOKEN}}
    :{method:"POST",headers:{"X-Token":TOKEN,"Content-Type":"application/json"},body:JSON.stringify(body)};
  const r=await fetch(path,opt);
  return await r.json();
}
function show(el,kind,headline,fix){
  el.className="status "+kind;el.textContent="";
  const b=document.createElement("b");b.textContent=headline;el.appendChild(b);
  if(fix){const d=document.createElement("div");d.textContent=fix;el.appendChild(d);}
}
function readFile(id){return new Promise(res=>{
  const f=$(id).files[0];if(!f)return res("");
  const r=new FileReader();r.onload=()=>res(String(r.result));r.readAsText(f);});}

$("testBtn").onclick=async()=>{
  $("testBtn").disabled=true;show($("testStatus"),"warn","Testing the connection…","");
  try{
    const r=await api("/api/test",{});
    show($("testStatus"),r.ok?"ok":"bad",r.headline,r.fix);
    $("detailsBox").style.display="block";
    $("details").textContent=JSON.stringify(r.details,null,2);
  }catch(e){show($("testStatus"),"bad","The program on your computer did not answer",String(e));}
  $("testBtn").disabled=false;
};
$("pasteBtn").onclick=async()=>{
  const st=$("pasteStatus"),out=$("pasteResults");out.textContent="";
  if(!$("pasteBox").value.trim()){show(st,"bad","Paste some listings first","One per line, with the price.");return;}
  $("pasteBtn").disabled=true;
  let r;
  try{r=await api("/api/paste",{text:$("pasteBox").value,threshold:$("pthr").value,rrp:$("prrp").value});}
  catch(e){show(st,"bad","The program on your computer did not answer",String(e));$("pasteBtn").disabled=false;return;}
  $("pasteBtn").disabled=false;
  if(!r.ok){show(st,"bad",r.headline,r.fix);return;}
  const n=r.flagged,money=x=>"$"+Math.round(x).toLocaleString(),pct=x=>Math.round(Math.abs(x)*100)+"%";
  show(st,n?"ok":"warn",n?("Found "+n+" possibly underpriced listing"+(n===1?"":"s")):"Nothing looks underpriced",
    "Read "+r.rows.length+" listings. These are asking prices, so check condition and photos before you buy.");
  const hasRrp=r.rows.some(x=>x.vs_rrp!==null);
  const wrap=document.createElement("div");wrap.className="tablewrap";
  const t=document.createElement("table");t.className="res";
  const head=document.createElement("tr");
  ["Listing","Price","Typical price","Compared with typical"].concat(hasRrp?["Compared with RRP"]:[]).concat(["Notes"])
    .forEach(h=>{const th=document.createElement("th");th.textContent=h;head.appendChild(th);});
  t.appendChild(head);
  r.rows.forEach(x=>{
    const tr=document.createElement("tr");if(x.flag)tr.className="flag";
    const c=(txt)=>{const td=document.createElement("td");td.textContent=txt;tr.appendChild(td);return td;};
    const first=c("");
    if(/^https?:\/\//.test(x.url)){const a=document.createElement("a");a.href=x.url;a.target="_blank";a.rel="noopener";a.textContent=x.title;first.appendChild(a);}
    else first.textContent=x.title;
    c(money(x.price));
    c(x.typical===null?"not enough data":money(x.typical)+" ("+x.comparables+" similar)");
    c(x.discount===null?"":(x.discount>=0?pct(x.discount)+" cheaper":pct(x.discount)+" more expensive")+(x.flag?"  ← possible deal":""));
    if(hasRrp)c(x.vs_rrp===null?"":(x.vs_rrp>=0?pct(x.vs_rrp)+" below RRP":pct(x.vs_rrp)+" above RRP"));
    c(x.note);
    t.appendChild(tr);
  });
  wrap.appendChild(t);out.appendChild(wrap);
  if(r.skipped.length){
    const d=document.createElement("details"),sm=document.createElement("summary"),pre=document.createElement("pre");
    sm.textContent="Could not read "+r.skipped.length+" line(s): they had no price";
    pre.textContent=r.skipped.join("\n");d.appendChild(sm);d.appendChild(pre);out.appendChild(d);
  }
};


$("copyBtn").onclick=async()=>{
  try{await navigator.clipboard.writeText($("details").textContent);$("copyBtn").textContent="Copied";}
  catch(e){const r=document.createRange();r.selectNodeContents($("details"));
    const s=getSelection();s.removeAllRanges();s.addRange(r);$("copyBtn").textContent="Selected: press Ctrl+C";}
};

$("scanBtn").onclick=async()=>{
  if(!$("search").value.trim()){show($("scanStatus"),"bad","Type what you want to scan for in step 2","For example: Sony projector");return;}
  $("scanBtn").disabled=true;$("results").style.display="none";
  $("log").textContent="";$("logBox").style.display="block";$("bar").style.display="block";
  show($("scanStatus"),"warn","Scanning…","This usually takes under a minute.");
  try{
    const r=await api("/api/run",{search:$("search").value,pages:$("pages").value,
      threshold:$("thr").value,rrp:$("rrp").value,
      history_text:await readFile("hist"),reviews_text:await readFile("revs")});
    if(!r.ok){show($("scanStatus"),"bad",r.headline,r.fix);$("scanBtn").disabled=false;$("bar").style.display="none";return;}
    poll();
  }catch(e){show($("scanStatus"),"bad","The program on your computer did not answer",String(e));
    $("scanBtn").disabled=false;$("bar").style.display="none";}
};

async function poll(){
  let s;
  try{s=await api("/api/status");}catch(e){setTimeout(poll,1500);return;}
  $("log").textContent=s.log.join("\n");
  if(s.state==="running"){setTimeout(poll,1000);return;}
  $("bar").style.display="none";$("scanBtn").disabled=false;
  if(s.state==="error"){
    show($("scanStatus"),"bad",s.error.title,s.error.fix);
    if(s.error.detail)$("log").textContent+="\n\nDetails:\n"+s.error.detail;
    return;
  }
  if(s.state==="done"&&s.summary){
    $("scanStatus").className="status";
    const m=s.summary;$("results").style.display="block";
    const v=$("verdict");
    if(m.scanned===0)show(v,"warn","The search worked, but found no listings with a price","Try a broader search term.");
    else if(m.deals>0)show(v,"ok","Found "+m.deals+" underpriced listing"+(m.deals===1?"":"s"),"Scroll down to see photos, prices and why each was flagged.");
    else show(v,"warn","No underpriced listings this time","That is normal. Run it again later, or lower the percentage in step 2.");
    $("stats").innerHTML="";
    [["Listings scanned",m.scanned],["Underpriced found",m.deals],["Auctions to watch",m.auctions],["Price drops",m.drops]]
      .forEach(([k,n])=>{const d=document.createElement("div");d.className="stat";
        d.textContent=k;const b=document.createElement("b");b.textContent=n;d.appendChild(b);$("stats").appendChild(d);});
    $("frame").src="/report.html?t="+Date.now();
  }
}
</script></body></html>
"""


# ----------------------------------------------------------------- server

class Handler(BaseHTTPRequestHandler):
    server_version = "TradeMeGUI"

    def log_message(self, *args):
        pass   # keep the terminal quiet; keys never appear in logs

    def _host_ok(self):
        host = (self.headers.get("Host") or "").rsplit(":", 1)[0]
        return host in ("127.0.0.1", "localhost")

    def _authed(self):
        return secrets.compare_digest(self.headers.get("X-Token", ""), TOKEN)

    def _send(self, code, body, ctype, extra=None):
        data = body if isinstance(body, bytes) else body.encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(data)

    def _json(self, obj, code=200):
        self._send(code, json.dumps(obj), "application/json")

    def do_GET(self):
        if not self._host_ok():
            return self._send(403, "Forbidden", "text/plain")
        path = urlparse(self.path).path

        if path == "/":
            page = PAGE.replace("__TOKEN__", TOKEN)
            return self._send(200, page, "text/html; charset=utf-8")

        if path == "/api/status":
            if not self._authed():
                return self._json({"error": "not allowed"}, 403)
            return self._json(job_snapshot())

        if path in ("/report.html", "/report.csv"):
            fp = os.path.join(OUT_DIR, path.lstrip("/"))
            if not os.path.exists(fp):
                return self._send(404, "No report yet. Run a scan first.", "text/plain")
            with open(fp, "rb") as f:
                data = f.read()
            if path.endswith(".html"):
                return self._send(200, data, "text/html; charset=utf-8")
            return self._send(200, data, "text/csv; charset=utf-8",
                              {"Content-Disposition": "attachment; filename=deals.csv"})

        self._send(404, "Not found", "text/plain")

    def do_POST(self):
        if not self._host_ok():
            return self._send(403, "Forbidden", "text/plain")
        if not self._authed():
            return self._json({"error": "not allowed"}, 403)

        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length > MAX_BODY:
                return self._json({"ok": False, "headline": "That file is too large",
                                   "fix": "Use a smaller file (under 8 MB)."}, 413)
            payload = json.loads(self.rfile.read(length) or b"{}")
        except (ValueError, TypeError):
            return self._json({"ok": False, "headline": "The form data could not be read",
                               "fix": "Reload the page and try again."}, 400)

        path = urlparse(self.path).path
        if path == "/api/paste":
            return self._json(do_paste(payload))
        if path == "/api/test":
            return self._json(do_test())
        if path == "/api/run":
            return self._json(start_scan(payload))
        self._send(404, "Not found", "text/plain")


def gui_main():
    parser = argparse.ArgumentParser(
        description="Trade Me Deal Finder GUI",
        epilog='To run without the GUI, add --search "your term" (see the top of this file).')
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--no-browser", action="store_true", help="do not open the browser automatically")
    args = parser.parse_args()

    server = None
    for port in range(args.port, args.port + 10):
        try:
            server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
            break
        except OSError:
            continue
    if server is None:
        sys.exit(f"Could not start: ports {args.port} to {args.port + 9} are all in use. "
                 "Close other copies of this program and try again.")

    url = f"http://127.0.0.1:{port}/"
    print(f"Trade Me Deal Finder is running at {url}")
    print("Leave this window open while you use it. Press Ctrl+C to stop.")
    if not args.no_browser:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


# ============================================================================
# ENTRY POINT
# ============================================================================

def main():
    """No arguments: open the GUI. With --search ...: run from the command line."""
    if any(a == "--search" or a.startswith("--search=") for a in sys.argv[1:]):
        cli_main()
    else:
        gui_main()


if __name__ == "__main__":
    main()
