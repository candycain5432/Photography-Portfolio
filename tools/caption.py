#!/usr/bin/env python3
"""
Caption photos in your browser instead of editing js/data.js by hand.

    python3 tools/caption.py            # then open http://localhost:8001
    python3 tools/caption.py --port 9000

It serves the site on your own computer only (127.0.0.1) and opens the
captioning page. Every time you press Save, it writes that photo's line in
js/data.js, so refresh the real site to see the result. Nothing is uploaded.
Press Ctrl+C to stop it.
"""
import argparse
import json
import os
import re
import tempfile
import threading
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_JS = ROOT / "js" / "data.js"
FRAMES_JS = ROOT / "js" / "frames.js"
MARKER = "/* new photos land here */"
PHASES = {"", "takeoff", "climb", "landing", "taxi", "close"}
ORDER = ["airline", "caption", "phase", "pick"]

LINE_RE = re.compile(r'^(?P<indent>[ \t]*)"(?P<id>[^"\n]+)"\s*:\s*\{(?P<body>[^\n]*)\}\s*,?[ \t]*$', re.M)
FIELD_RE = re.compile(r'(\w+)\s*:\s*("(?:[^"\\\n]|\\.)*"|true|false|-?\d+(?:\.\d+)?)')
lock = threading.Lock()


def known_ids():
    return set(re.findall(r'"id":\s*"([^"]+)"', FRAMES_JS.read_text()))


def parse_fields(body):
    out = {}
    for k, v in FIELD_RE.findall(body):
        out[k] = json.loads(v)
    return out


def format_line(indent, pid, fields):
    keys = [k for k in ORDER if k in fields] + [k for k in fields if k not in ORDER]
    parts = []
    for k in keys:
        v = fields[k]
        if k in ("airline", "caption"):
            parts.append(f"{k}: {json.dumps(v or '', ensure_ascii=False)}")
        elif v in ("", None, False):
            continue  # leave optional fields out when they're empty
        else:
            parts.append(f"{k}: {json.dumps(v, ensure_ascii=False)}")
    return f'{indent}"{pid}": {{ {", ".join(parts)} }},'


def clean(patch):
    """Only accept the fields the site uses, with sane values."""
    out = {}
    for k in ("airline", "caption"):
        if k in patch:
            out[k] = " ".join(str(patch[k]).split())[:160]
    if "phase" in patch:
        p = str(patch["phase"]).strip().lower()
        if p not in PHASES:
            raise ValueError(f"phase must be one of {sorted(PHASES - {''})}")
        out["phase"] = p
    if "pick" in patch:
        out["pick"] = bool(patch["pick"])
    return out


def save(items):
    ids = known_ids()
    with lock:
        text = DATA_JS.read_text()
        lines = {}
        for item in items:
            pid = item.get("id", "")
            if pid not in ids:
                raise ValueError(f"unknown photo {pid!r}")
            patch = clean(item.get("fields", {}))
            m = next((m for m in LINE_RE.finditer(text) if m.group("id") == pid), None)
            if m:
                fields = parse_fields(m.group("body"))
                fields.update(patch)
                line = format_line(m.group("indent"), pid, fields)
                text = text[:m.start()] + line + text[m.end():]
            else:
                if MARKER not in text:
                    raise ValueError(f"couldn't find '{MARKER}' in js/data.js")
                indent = re.search(r"^([ \t]*)" + re.escape(MARKER), text, re.M).group(1)
                fields = {"airline": "", "caption": "", **patch}
                line = format_line(indent, pid, fields)
                text = text.replace(indent + MARKER, line + "\n" + indent + MARKER, 1)
            lines[pid] = fields
        # write to a temp file and swap it in, so a crash can't leave half a file
        fd, tmp = tempfile.mkstemp(dir=DATA_JS.parent, prefix=".data.", suffix=".js")
        with os.fdopen(fd, "w") as f:
            f.write(text)
        os.replace(tmp, DATA_JS)
    return lines


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *a):
        pass  # keep the terminal quiet

    def do_GET(self):
        if self.path == "/":
            self.send_response(302)
            self.send_header("Location", "/tools/caption.html")
            self.end_headers()
            return
        if self.path == "/api/ping":
            return self.reply(200, {"ok": True})
        super().do_GET()

    def do_POST(self):
        if self.path != "/api/save":
            return self.reply(404, {"error": "not found"})
        # only accept requests from this page, not from other sites open in the browser
        host = self.headers.get("Host", "")
        origin = self.headers.get("Origin")
        if origin and origin not in (f"http://{host}",):
            return self.reply(403, {"error": "wrong origin"})
        try:
            n = int(self.headers.get("Content-Length", 0))
            body = json.loads(self.rfile.read(min(n, 1_000_000)) or b"{}")
            saved = save(body.get("items", []))
            print("  saved " + ", ".join(f"{k} ({v.get('airline') or '?'})" for k, v in saved.items()))
            self.reply(200, {"ok": True, "saved": saved})
        except (ValueError, json.JSONDecodeError) as e:
            self.reply(400, {"error": str(e)})

    def reply(self, code, obj):
        data = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--port", type=int, default=8001)
    ap.add_argument("--no-open", action="store_true", help="don't open the browser")
    args = ap.parse_args()
    srv = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    url = f"http://localhost:{args.port}/tools/caption.html"
    print(f"Captioning at {url}  (Ctrl+C to stop)")
    if not args.no_open:
        threading.Timer(0.4, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()
