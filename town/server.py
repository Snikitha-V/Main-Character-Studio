#!/usr/bin/env python3
"""Main Character Studio town server. Localhost only; serves town/, arena/ (not repos) and entries/."""
import json, os, re, sys, time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlsplit

ROOT = os.path.realpath(os.path.join(os.path.dirname(__file__), ".."))
PORT = int(os.environ.get("TOWN_PORT", "8787"))
BASES = {
    "town": os.path.join(ROOT, "town"),
    "arena": os.path.realpath(os.environ.get("ARENA_DIR", os.path.join(ROOT, "arena"))),
    "entries": os.path.realpath(os.environ.get("ENTRIES_DIR", os.path.join(ROOT, "entries"))),
}
WHO = ("loud", "motion", "play", "quiet", "story")


def resolve(url_path):
    """Map a URL path to a real file inside an allowed base, or None."""
    parts = [p for p in unquote(url_path).split("/") if p]
    if not parts or parts[0] not in BASES:
        return None
    if any(p.startswith(".") or "\\" in p or "\0" in p for p in parts):
        return None
    if parts[0] == "arena" and len(parts) > 1 and parts[1].lower() == "repos":
        return None  # cloned third-party code is never served or run
    base = BASES[parts[0]]
    real = os.path.realpath(os.path.join(base, *parts[1:]))
    if real != base and not real.startswith(base + os.sep):
        return None
    if parts[0] == "arena" and real.startswith(os.path.join(base, "repos")):
        return None
    return real


def read(path, limit=60000):
    try:
        if os.path.islink(path):
            return ""
        with open(path, encoding="utf-8", errors="replace") as f:
            return f.read(limit)
    except OSError:
        return ""


def listing(folder, suffix):
    d = os.path.join(BASES["arena"], folder)
    try:
        return sorted(n for n in os.listdir(d) if n.endswith(suffix) and not n.startswith("."))
    except OSError:
        return []


def state():
    a = BASES["arena"]
    events, forum, board, checks, union, entries = [], [], {}, [], [], {}
    for n in listing("events", ".json"):
        try:
            e = json.loads(read(os.path.join(a, "events", n)))
            if e.get("who") in WHO:
                m = re.match(r"(\d+)", n)
                events.append({"id": n, "t": int(m.group(1)) if m else 0,
                               **{k: str(e.get(k, ""))[:400] for k in ("who", "place", "did", "says", "link")}})
        except (ValueError, AttributeError):
            pass  # a half-written or malformed footprint is skipped until it parses
    for n in listing("forum", ".md"):
        m = re.match(r"(\d+)-([a-z]+)-([a-z]+)", n)
        if m:
            forum.append({"id": n, "t": int(m.group(1)), "from": m.group(2), "to": m.group(3),
                          # bubbles already say "To <name>:", so drop the post's "From X to Y:" header
                          "text": re.sub(r"\AFrom [^:\n]+ to [^:\n]+:\s*", "", read(os.path.join(a, "forum", n), 4000))})
    for w in WHO:
        text = read(os.path.join(a, "board", w + ".md"))
        if text:
            board[w] = text
        d = os.path.join(BASES["entries"], w)
        try:
            files = sorted(x for x in os.listdir(d) if not x.startswith("."))
        except OSError:
            files = []
        shot = "shot.png" in files
        entries[w] = {"files": files, "index": "index.html" in files, "shot": shot,
                      "shotv": int(os.path.getmtime(os.path.join(d, "shot.png"))) if shot else 0}
    for n in listing("checks", ".md"):
        m = re.match(r"([a-z]+)-on-([a-z]+)", n)
        if m:
            checks.append({"id": n, "from": m.group(1), "on": m.group(2), "text": read(os.path.join(a, "checks", n))})
    for n in listing("union", ".md"):
        m = re.match(r"([a-z]+)-(\d+)\.md$", n)
        if m and m.group(1) in WHO:
            union.append({"id": n, "who": m.group(1), "n": int(m.group(2)), "text": read(os.path.join(a, "union", n))})
    docs = [n for n in ("facts.md", "linkedin.md", "BRIEF.md", "TOWN.md") if os.path.isfile(os.path.join(a, n))]
    try:
        update = json.loads(read(os.path.join(a, "update.json")))
    except ValueError:
        update = None  # no update yet, or half-written
    return {"now": int(time.time()), "update": update, "events": sorted(events, key=lambda e: (e["t"], e["id"])),
            "forum": forum, "board": board, "checks": checks, "union": union, "entries": entries, "docs": docs}


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".md": "text/plain; charset=utf-8",
                      ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml"}

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()

    def log_message(self, fmt, *args):
        if args and str(args[1]).startswith(("4", "5")):
            sys.stderr.write("%s %s\n" % (self.path, args[1]))

    def redirect(self, to):
        self.send_response(302)
        self.send_header("Location", to)
        self.end_headers()

    def send_head(self):
        # Refuse other Host names so a web page cannot reach the town by DNS rebinding.
        if self.headers.get("Host") not in (f"127.0.0.1:{PORT}", f"localhost:{PORT}"):
            return self.send_error(403)
        path = urlsplit(self.path).path
        if path == "/":
            return self.redirect("/town/")
        if path == "/api/state":
            body = json.dumps(state()).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)
            return None
        real = resolve(path)
        if real and os.path.isdir(real):
            if not path.endswith("/"):
                return self.redirect(path + "/")
            real = resolve(path + "index.html")
        if not real or not os.path.isfile(real):
            return self.send_error(404)
        f = open(real, "rb")
        self.send_response(200)
        self.send_header("Content-Type", self.guess_type(real))
        self.send_header("Content-Length", str(os.fstat(f.fileno()).st_size))
        self.end_headers()
        return f


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
