"""Shared Chromium fixture for built-site tests."""
import os, json
from pathlib import Path

DIST=Path(__file__).resolve().parents[1]/"dist"
# Stub the existing form endpoint; never transmit real messages.
import re
form_url=re.search(r"form: '([^']+)'", (DIST/"src/data.mjs").read_text()).group(1)
def load(page):
    if os.environ.get("PORTFOLIO_URL"):
        page.goto(os.environ["PORTFOLIO_URL"],wait_until="networkidle")
        return
    import re, base64
    html=(DIST/"index.html").read_text()
    css=(DIST/"src/styles.css").read_text()
    html=html.replace('<link rel="stylesheet" href="src/styles.css"><script type="module" src="src/app.mjs"></script>',"<style>"+css+"</style>")
    html=html.replace('href="assets/favicon.svg"','href="data:,"')
    assets={}
    for file in (DIST/"assets").glob("*.webp"):
        assets[file.name]="data:image/webp;base64,"+base64.b64encode(file.read_bytes()).decode()
    html=html.replace('assets/portrait.webp',assets["portrait.webp"])
    js="\n".join((DIST/"src"/n).read_text() for n in ["data.mjs","engine.mjs","sculpture.mjs","ambient.mjs","config.mjs","signature-data.mjs","signature.mjs","app.mjs"])
    js=re.sub(r"^import .*?;\s*$","",js,flags=re.M)
    js=re.sub(r"^export ","",js,flags=re.M)
    js=js.replace('assets/${p.image}', '${imageAssets[p.image]}')
    page.set_content(html,wait_until="load")
    page.evaluate("window.imageAssets = "+json.dumps(assets))
    page.add_script_tag(content=js)
