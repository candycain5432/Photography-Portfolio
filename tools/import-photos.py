#!/usr/bin/env python3
"""
Import photos into the site.

    python3 tools/import-photos.py ../photos

Point it at a folder of shoot folders (one sub-folder per day out, full of JPEGs),
or straight at a single shoot folder. For every photo it:

  * writes two WebP copies into img/<shoot>/:  <name>-s.webp (800px, for the grid)
    and <name>-l.webp (2000px, for the viewer). Location and all other metadata are
    stripped from the copies; the originals are never touched.
  * reads the camera settings (body, lens, focal length, aperture, shutter, ISO, time)
  * rewrites js/frames.js, the list of every photo on the site (don't edit that one)
  * adds a blank line for each new photo to js/data.js (above the "new photos land
    here" marker) so you can fill in the airline and a caption.

Photos that are already converted are skipped, so it's safe to run again after
dropping more photos in. Use --force to rebuild every image.

Needs Pillow:  pip install pillow
"""
import argparse
import json
import os
import re
import sys
from concurrent.futures import ProcessPoolExecutor
from datetime import datetime
from fractions import Fraction
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "img"
FRAMES_JS = ROOT / "js" / "frames.js"
DATA_JS = ROOT / "js" / "data.js"
MARKER = "/* new photos land here */"

SIZES = {"s": 800, "l": 2000}
QUALITY = {"s": 80, "l": 86}
EXTS = {".jpg", ".jpeg", ".png", ".tif", ".tiff", ".webp"}

# EXIF tag ids
T_MAKE, T_MODEL, T_DT = 0x010F, 0x0110, 0x0132
T_EXIF_IFD = 0x8769
T_EXPOSURE, T_FNUMBER, T_ISO, T_DTO, T_SUBSEC, T_FOCAL, T_LENS = (
    0x829A, 0x829D, 0x8827, 0x9003, 0x9291, 0x920A, 0xA434)


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-") or "shoot"


def num(v):
    try:
        return float(v)
    except (TypeError, ValueError, ZeroDivisionError):
        return None


def read_exif(im):
    out = {}
    ex = im.getexif()
    sub = ex.get_ifd(T_EXIF_IFD)
    model = (ex.get(T_MODEL) or "").replace("\x00", "").strip()
    if model:
        out["camera"] = model
    lens = (sub.get(T_LENS) or "").replace("\x00", "").strip()
    if lens:
        out["lens"] = lens
    f = num(sub.get(T_FOCAL))
    if f:
        out["focal"] = round(f)
    a = num(sub.get(T_FNUMBER))
    if a:
        out["aperture"] = round(a, 1)
    e = num(sub.get(T_EXPOSURE))
    if e:
        out["shutter"] = ("1/%d" % round(1 / e)) if e < 1 else ("%gs" % e)
    iso = sub.get(T_ISO)
    if isinstance(iso, (tuple, list)):
        iso = iso[0] if iso else None
    if iso:
        out["iso"] = int(iso)
    dt = sub.get(T_DTO) or ex.get(T_DT)
    if dt:
        try:
            t = datetime.strptime(str(dt).strip()[:19], "%Y:%m:%d %H:%M:%S").isoformat()
            ss = str(sub.get(T_SUBSEC) or "").strip()
            if ss.isdigit():
                t += "." + ss
            out["time"] = t
        except ValueError:
            pass
    if "time" not in out:
        # Some editors only keep the capture time in XMP
        xmp = im.info.get("xmp") or b""
        if isinstance(xmp, str):
            xmp = xmp.encode()
        m = re.search(rb'(?:exif:DateTimeOriginal|photoshop:DateCreated)(?:="|>)(\d{4})[-:](\d\d)[-:](\d\d)[T ](\d\d:\d\d:\d\d(?:\.\d+)?)', xmp)
        if m:
            y, mo, d, hms = (g.decode() for g in m.groups())
            out["time"] = f"{y}-{mo}-{d}T{hms}"
    return out


def convert(job):
    src, shoot, force = job
    name = src.stem
    dest = IMG / shoot
    dest.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as im:
        meta = read_exif(im)
        im = ImageOps.exif_transpose(im).convert("RGB")
        w, h = im.size
        for key, edge in SIZES.items():
            path = dest / f"{name}-{key}.webp"
            if path.exists() and not force:
                continue
            scale = min(1, edge / max(w, h))
            out = im.resize((round(w * scale), round(h * scale)), Image.LANCZOS) if scale < 1 else im
            out.save(path, "WEBP", quality=QUALITY[key], method=6)   # no exif= → metadata stripped
        scale = min(1, SIZES["l"] / max(w, h))
        meta.update(w=round(w * scale), h=round(h * scale))
    return {"id": f"{shoot}/{name}", "shoot": shoot, "file": name, **meta}


def find_shoots(folder):
    folder = Path(folder)
    direct = [p for p in folder.iterdir() if p.suffix.lower() in EXTS]
    if direct:
        return {slug(folder.name): sorted(direct)}
    shoots = {}
    for d in sorted(p for p in folder.iterdir() if p.is_dir()):
        files = sorted(p for p in d.iterdir() if p.suffix.lower() in EXTS)
        if files:
            shoots.setdefault(slug(d.name), []).extend(files)
    return shoots


def load_frames():
    if not FRAMES_JS.exists():
        return {}
    text = FRAMES_JS.read_text()
    m = re.search(r"=\s*(\[.*\]);?\s*$", text, re.S)
    return {f["id"]: f for f in json.loads(m.group(1))} if m else {}


def write_frames(frames):
    rows = sorted(frames.values(), key=lambda f: (f.get("time") or "", f["id"]))
    lines = ",\n".join("  " + json.dumps(f, ensure_ascii=False) for f in rows)
    FRAMES_JS.write_text(
        "/* Generated by tools/import-photos.py. Don't edit by hand: captions and airlines\n"
        "   go in js/data.js. One entry per photo, oldest first. */\n"
        f"window.FRAMES = [\n{lines}\n];\n")


def add_stubs(ids):
    text = DATA_JS.read_text() if DATA_JS.exists() else ""
    if MARKER not in text:
        print(f"  (couldn't find '{MARKER}' in js/data.js, so add these yourself)")
        for i in ids:
            print(f'    "{i}": {{ airline: "", caption: "" }},')
        return
    new = [i for i in ids if f'"{i}"' not in text]
    if not new:
        return
    indent = re.search(r"^([ \t]*)" + re.escape(MARKER), text, re.M).group(1)
    stub = "".join(f'{indent}"{i}": {{ airline: "", caption: "" }},\n' for i in new)
    text = text.replace(indent + MARKER, stub + indent + MARKER, 1)
    DATA_JS.write_text(text)
    print(f"  added {len(new)} blank caption line(s) to js/data.js")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("folder", help="a folder of shoot folders, or one shoot folder")
    ap.add_argument("--force", action="store_true", help="rebuild images that already exist")
    ap.add_argument("--jobs", type=int, default=os.cpu_count() or 2)
    args = ap.parse_args()

    shoots = find_shoots(args.folder)
    if not shoots:
        sys.exit("No photos found in " + args.folder)
    frames = load_frames()
    jobs = [(f, shoot, args.force) for shoot, files in shoots.items() for f in files]
    print(f"Importing {len(jobs)} photo(s) from {len(shoots)} shoot(s): {', '.join(shoots)}")

    added = []
    with ProcessPoolExecutor(args.jobs) as pool:
        for i, frame in enumerate(pool.map(convert, jobs, chunksize=2), 1):
            if frame["id"] not in frames:
                added.append(frame["id"])
            frames[frame["id"]] = frame
            if sys.stdout.isatty():
                print(f"\r  {i}/{len(jobs)}", end="", flush=True)
    print()
    write_frames(frames)
    print(f"  js/frames.js now lists {len(frames)} photos ({len(added)} new)")
    if added:
        add_stubs(added)
    print("Done. Now caption them: python3 tools/caption.py  (or edit js/data.js by hand)")


if __name__ == "__main__":
    main()
