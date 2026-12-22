import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_fixture import DIST, form_url, load

OUT=Path(os.environ.get("SCREENSHOT_DIR","/tmp/portfolio-screenshots"))
OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),headless=True,args=["--no-sandbox"])
    page=browser.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    load(page)
    assert page.locator("h1").inner_text().startswith("Ideas into")
    assert page.locator(".project-row").count()==11, errors
    assert page.locator(".project-row").first.get_attribute("data-project")=="taskforge"
    assert page.locator("#project-detail h3").inner_text()=="TaskForge"
    assert page.locator(".hero-meta").count()==0
    page.locator("#project-detail img").evaluate("img=>img.decode()")
    page.screenshot(path=str(OUT/"desktop.png"),full_page=True)
    page.locator('[data-domain="Backend"]').click()
    assert page.locator("#radar-title").inner_text()=="Backend"
    assert page.locator("#form-number").inner_text()=="02"
    assert page.locator("#motion-toggle").get_attribute("aria-pressed")=="true"
    page.locator("#motion-toggle").click()
    assert page.locator("#motion-toggle").get_attribute("aria-pressed")=="false"
    page.locator("#motion-toggle").click()
    page.locator("#radar-link").click()
    assert page.locator('[data-filter="Backend"]').get_attribute("aria-pressed")=="true"
    page.locator('[data-filter="All"]').click()
    for project in ["taskforge","atlasdb","gateflow","ledgercore","medislot","smartseat","winddesk","aegis","bookmyslot","civicfix","cloudstorage"]:
        page.locator(f'[data-project="{project}"]').click()
        assert page.locator("#project-detail h3").inner_text()
        assert page.locator("#project-detail .architecture-flow .arch-node").count()==4
        assert page.locator("#project-detail .button").count()>=1
        if project in ["taskforge","atlasdb","gateflow","ledgercore"]:
            assert page.locator("#project-detail a").filter(has_text="Source code").count()==1
            assert page.locator("#project-detail a").filter(has_text="Open application").count()==0
        assert page.locator("#project-detail img").count()==1
        if page.locator("#project-detail img").count():
            assert page.locator("#project-detail img").evaluate("(img)=>img.complete && img.naturalWidth>0") or page.locator("#project-detail img").evaluate("(img)=>img.decode().then(()=>true)")
    assert page.locator("#seating-status").inner_text().startswith("Valid arrangement")
    page.locator("#branch-0").fill("16")
    page.locator("#run-seating").click()
    assert "Capacity exceeded" in page.locator("#seating-status").inner_text()
    page.locator("#reset-seating").click()
    assert page.locator("#seating-status").inner_text().startswith("Valid arrangement")
    page.locator('[data-lab="booking"]').click()
    assert page.locator("#accepted").inner_text()=="1"
    page.locator("#guard").uncheck()
    assert page.locator("#accepted").inner_text()=="2"
    page.locator("#guard").check()
    page.locator("#order").select_option("B")
    assert page.locator("#owner").inner_text()=="Patient B"
    page.locator('[data-lab="forecast"]').click()
    baseline=page.locator("#mae").inner_text()
    page.locator("#bias").fill("60")
    assert page.locator("#mae").inner_text()!=baseline
    page.locator("#reset-bias").click()
    assert page.locator("#mae").inner_text()==baseline
    page.keyboard.press("Control+k")
    assert page.locator("#search-dialog").is_visible()
    page.locator("#search-query").fill("concurrency")
    assert page.locator("#search-results").inner_text().find("Medislot")>=0
    page.locator('#search-results a[href="#project-medislot"]').click()
    assert not page.locator("#search-dialog").is_visible()
    assert page.locator("#project-detail h3").inner_text()=="Medislot"
    page.locator("#theme").click()
    assert page.locator("html").get_attribute("data-theme")=="light"
    page.screenshot(path=str(OUT/"light.png"),full_page=False)
    page.locator("#theme").click()
    # Do not send real email. Exercise success and error via intercepted responses.
    page.route(form_url,lambda route:route.fulfill(status=200,content_type="application/json",body='{"ok":true}'))
    page.locator("#name").fill("Test")
    page.locator("#email").fill("test@example.com")
    page.locator("#message").fill("Local integration test")
    page.locator("#contact-form button").click()
    page.wait_for_function("document.querySelector('#form-status').textContent.includes('Message sent')")
    assert page.locator("#name").input_value()==""
    page.unroute(form_url)
    page.route(form_url,lambda route:route.fulfill(status=500,content_type="application/json",body='{}'))
    page.locator("#name").fill("Test")
    page.locator("#email").fill("test@example.com")
    page.locator("#message").fill("Local integration test")
    page.locator("#contact-form button").click()
    page.wait_for_function("document.querySelector('#form-status').textContent.includes('could not be sent')")
    assert page.locator("#message").input_value()=="Local integration test"
    for width in [320,390,768,1024,1440]:
        mobile=browser.new_page(viewport={"width":width,"height":844},reduced_motion="reduce")
        mobile.on("pageerror",lambda e:errors.append(str(e)))
        load(mobile)
        dims=mobile.evaluate("({scroll:document.documentElement.scrollWidth,viewport:innerWidth})")
        assert dims["scroll"]<=dims["viewport"], (width,dims)
        if width<=760:
            mobile.locator("#menu").click()
            assert mobile.locator("#nav").is_visible()
            mobile.locator('#nav a[href="#work"]').click()
            assert not mobile.locator("#nav").is_visible()
            mobile.locator('[data-project="medislot"]').click()
            assert mobile.locator("#project-detail h3").inner_text()=="Medislot"
        if width==390:
            mobile.evaluate("window.scrollTo(0,0)")
            mobile.screenshot(path=str(OUT/"mobile.png"),full_page=True)
        mobile.close()
    assert not errors,errors
    assert (DIST/"assets/resume.pdf").read_bytes().startswith(b"%PDF")
    assert (DIST/"src/app.mjs").is_file()
    assert not (DIST/"package.json").exists()
    browser.close()
    print("PASS: desktop/mobile navigation, 11 project views, radar/filter, 3 experiments, search, theme toggle, stubbed contact success/failure, assets, 5 viewport widths; no uncaught browser errors.")
