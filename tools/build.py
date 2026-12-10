#!/usr/bin/env python3
"""Đóng gói UDIKA Event Studio thành bản web tĩnh có JavaScript cache dài hạn."""

import argparse
import hashlib
from pathlib import Path
import re
import shutil


ROOT = Path(__file__).resolve().parents[1]
STATIC_DIRS = ("assets", "vendor", "thumbs")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=ROOT / "dist", help="Thư mục đầu ra (mặc định: dist/)")
    out = parser.parse_args().out.resolve()
    if out == ROOT or out in ROOT.parents or any(
        out == ROOT / name or ROOT / name in out.parents for name in STATIC_DIRS
    ):
        parser.error("Thư mục đầu ra phải tách khỏi thư mục mã nguồn và tài nguyên")

    source = (ROOT / "index.html").read_text(encoding="utf-8")
    # Thẻ script ứng dụng dài hơn các thẻ tải Three.js dự phòng.
    script = max(re.finditer(r"<script>(.*?)</script>", source, re.S), key=lambda m: len(m[1]), default=None)
    if script is None or len(script[1]) < 100_000:
        parser.error("Không tìm thấy thẻ <script> chứa mã ứng dụng")

    js = script[1].encode("utf-8")
    digest = hashlib.sha256(js).hexdigest()[:10]
    name = f"app.{digest}.js"
    html = source[:script.start()] + f'<script src="{name}"></script>' + source[script.end():]
    html = html.replace("</head>", f'<link rel="preload" href="{name}" as="script">\n</head>', 1)

    out.mkdir(parents=True, exist_ok=True)
    for directory in STATIC_DIRS:
        origin = ROOT / directory
        if origin.is_dir():
            shutil.copytree(origin, out / directory, dirs_exist_ok=True)
    for filename in ("udika-data.json", "THIRD_PARTY_NOTICES.md"):
        origin = ROOT / filename
        if origin.is_file():
            shutil.copy2(origin, out / filename)

    (out / name).write_bytes(js)
    (out / "_headers").write_text(f"""# Netlify/Cloudflare Pages
/
  Cache-Control: no-cache
/index.html
  Cache-Control: no-cache
/udika-data.json
  Cache-Control: no-cache
/{name}
  Cache-Control: public, max-age=31536000, immutable
/vendor/*
  Cache-Control: public, max-age=2592000
/thumbs/*
  Cache-Control: public, max-age=604800
""", encoding="utf-8")
    # Ghi HTML sau khi tệp JavaScript mà nó tham chiếu đã có sẵn.
    (out / "index.html").write_text(html, encoding="utf-8")
    print(f"{out / 'index.html'} ({len(html.encode()) // 1024} KB) · {name} ({len(js) // 1024} KB)")


if __name__ == "__main__":
    main()
