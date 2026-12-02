import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_fixture import DIST, form_url, load

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path="/usr/bin/chromium",headless=True,args=["--no-sandbox"])
    page=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="no-preference")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    load(page)
    page.wait_for_timeout(1000)
    canvas=page.locator("#system-form")
    frame=lambda: canvas.evaluate("c=>c.toDataURL()")
    first=frame();page.wait_for_timeout(200);assert first!=frame(),"Animation stalled"
    page.locator("#motion-toggle").click();first=frame();page.wait_for_timeout(200);assert first==frame(),"Pause failed"
    frames=set()
    for name in ["Algorithms","Backend","Data","AI","Full stack"]:
        page.locator(f'[data-domain="{name}"]').click();frames.add(frame())
        assert page.locator("#radar-title").inner_text()==name
    assert len(frames)==5,"Forms not distinct"
    page.locator('[data-domain="Algorithms"]').click()
    page.locator("#theme").click();page.wait_for_timeout(100);assert frame() not in frames,"Light theme artwork not updated"
    assert not errors,errors
    browser.close()
    print("PASS: normal-motion frame updates, pause stability, 5 distinct forms, light theme repaint; no uncaught errors.")
