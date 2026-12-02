"""Verify state-aware tooltips, keyboard access, viewport bounds and motion preferences."""
import os
from playwright.sync_api import sync_playwright
from browser_fixture import load

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='no-preference')
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)));load(page)
    tip=page.locator('#control-tooltip')
    def hover(selector,expected):
        page.mouse.move(1,100);page.locator(selector).hover();assert tip.get_attribute('data-visible')=='true';assert expected in tip.inner_text();page.wait_for_timeout(200)
        assert tip.evaluate('e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1}')
    hover('#ambient-toggle','Pause portfolio animations')
    page.locator('#ambient-toggle').click();hover('#ambient-toggle','Resume portfolio animations')
    hover('#theme','Switch to light theme');page.locator('#theme').click();hover('#theme','Switch to dark theme')
    hover('#search-open','Search portfolio');hover('#mode-toggle','Switch to recruiter mode');page.locator('#mode-toggle').click();hover('#mode-toggle','Return to immersive mode');page.locator('#mode-toggle').click()
    hover('.header-resume','Open résumé');page.keyboard.press('Escape');assert tip.get_attribute('data-visible')=='false'
    page.mouse.move(1,100);page.locator('#theme').focus();page.keyboard.press('Tab');assert page.locator('#search-open').evaluate('e=>e===document.activeElement');assert tip.get_attribute('data-visible')=='true';assert 'Search portfolio' in tip.inner_text();page.keyboard.press('Escape');assert tip.get_attribute('data-visible')=='false'
    for width in [320,390,768,1024,1440]:
        page.set_viewport_size({'width':width,'height':900});hover('#search-open','Search portfolio');assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        if page.locator('#menu').is_visible():
            hover('#menu','Open navigation menu');page.locator('#menu').click();hover('#menu','Close navigation menu');page.locator('#menu').click()
    page.emulate_media(reduced_motion='reduce');hover('#theme','Switch to dark theme');assert tip.evaluate("e=>getComputedStyle(e).transitionDuration==='0s'")
    assert not errors,errors
    browser.close();print('PASS: state-aware tooltips, keyboard focus, Escape, both themes, reduced motion, five viewport widths.')
