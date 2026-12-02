"""Regression tests for the section-aware background and synchronized pause."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_fixture import load

OUT=Path(os.environ.get('SCREENSHOT_DIR','/tmp/portfolio-screenshots'))
OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='no-preference')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    load(page)
    page.wait_for_timeout(1100)
    canvas=page.locator('#ambient-canvas')
    frame=lambda:canvas.evaluate('c=>c.toDataURL()')
    first=frame();page.wait_for_timeout(250);assert first!=frame(),'Ambient animation stalled'
    assert canvas.evaluate("c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)"),'Canvas is blank'
    page.screenshot(path=str(OUT/'hero.png'))
    page.mouse.move(1040,350);page.wait_for_timeout(400)
    page.locator('#ambient-toggle').click()
    assert page.locator('#motion-toggle').get_attribute('aria-pressed')=='true'
    page.wait_for_timeout(100);first=frame();page.wait_for_timeout(250);assert first==frame(),'Global pause failed'
    for scene in ['work','lab','capabilities','about','contact']:
        page.locator('#'+scene).evaluate('(el)=>el.scrollIntoView({behavior:"instant",block:"start"})')
        page.wait_for_function('(s)=>document.querySelector("#ambient-canvas").dataset.scene===s',arg=scene)
        new=frame();assert new!=first,f'No visual change for {scene}';first=new
        if scene=='work':page.screenshot(path=str(OUT/'work.png'))
    page.locator('#theme').click();page.wait_for_timeout(100);assert frame()!=first,'Theme repaint failed'
    page.locator('#ambient-toggle').click();assert page.locator('#motion-toggle').get_attribute('aria-pressed')=='false'
    first=frame();page.wait_for_timeout(200);assert first!=frame(),'Global resume failed'
    page.emulate_media(reduced_motion='reduce');page.wait_for_function("document.documentElement.dataset.motion==='paused'")
    first=frame();page.wait_for_timeout(200);assert first==frame(),'Reduced motion did not stop ambient renderer'
    mobile=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,reduced_motion='no-preference')
    mobile.on('pageerror',lambda e:errors.append(str(e)))
    load(mobile);mobile.wait_for_timeout(950)
    assert mobile.locator('#ambient-canvas').evaluate('c=>c.width/innerWidth')<=1.26
    mobile.screenshot(path=str(OUT/'mobile-motion.png'))
    assert not errors,errors
    browser.close()
    print('PASS: ambient frames, nonblank canvas, five scene changes, synchronized pause/resume, theme repaint, reduced-motion changes, capped mobile pixel ratio; no uncaught errors.')
