"""Bản đóng gói giữ đúng nội dung JS và các tài nguyên khi triển khai."""
import hashlib
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory


ROOT = Path(__file__).resolve().parents[1]

with TemporaryDirectory() as folder:
    out = Path(folder) / "dist"
    command = [sys.executable, str(ROOT / "tools/build.py"), "--out", str(out)]
    subprocess.run(command, check=True, capture_output=True)
    html = (out / "index.html").read_text(encoding="utf-8")
    built = list(out.glob("app.*.js"))
    assert len(built) == 1
    app = built[0]
    assert app.name == f"app.{hashlib.sha256(app.read_bytes()).hexdigest()[:10]}.js"
    source = (ROOT / "index.html").read_text(encoding="utf-8")
    script = max(re.findall(r"<script>(.*?)</script>", source, re.S), key=len)
    assert app.read_bytes() == script.encode("utf-8")
    assert f'<script src="{app.name}"></script>' in html
    assert html.index('src="vendor/three-r128.min.js"') < html.index(f'src="{app.name}"')
    assert f'href="{app.name}" as="script"' in html

    for folder_name in ("assets", "vendor"):
        for original in (ROOT / folder_name).rglob("*"):
            if original.is_file():
                assert (out / original.relative_to(ROOT)).read_bytes() == original.read_bytes()
    assert (out / "udika-data.json").read_bytes() == (ROOT / "udika-data.json").read_bytes()
    assert f"/{app.name}\n  Cache-Control: public, max-age=31536000, immutable" in (
        out / "_headers"
    ).read_text(encoding="utf-8")

    subprocess.run(command, check=True, capture_output=True)
    assert list(out.glob("app.*.js")) == [app]

print("KẾT QUẢ: ĐẠT – JavaScript theo mã băm, đủ tài nguyên và cấu hình cache")
