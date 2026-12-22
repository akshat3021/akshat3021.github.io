import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_fixture import load
OUT=Path(os.environ.get('SCREENSHOT_DIR','/tmp/portfolio-screenshots'));OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce')
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)));load(page)
    for id in ['taskforge','atlasdb','gateflow','ledgercore','medislot','smartseat','winddesk','aegis','bookmyslot','civicfix','cloudstorage']:
        page.locator(f'[data-project="{id}"]').click();assert page.locator('html').get_attribute('data-active-project')==id
        page.locator('.arch-node').nth(1).click();assert page.locator('.arch-node').nth(1).get_attribute('aria-pressed')=='true'
        page.locator('.flow-run').click();assert page.locator('.flow-log li.ok').count()==4
        page.locator('.flow-failure').check();page.locator('.flow-run').click();assert page.locator('.flow-log li.error').count()==1
        page.locator('.flow-reset').click();assert page.locator('.flow-log li').count()==0
    page.locator('[data-project="medislot"]').click();page.locator('.art-zoom').click();assert page.locator('#zoom-dialog').is_visible();page.keyboard.press('Escape');assert not page.locator('#zoom-dialog').is_visible()
    page.locator('#assistant-float').click();page.locator('#assistant-question').fill('Which project uses concurrency?');page.locator('#assistant-form button').click();assert 'Medislot' in page.locator('#assistant-log').inner_text();assert page.locator('.chat-sources a').count()>0
    page.screenshot(path=str(OUT/'assistant.png'));page.locator('#assistant-question').fill('zxqvplm');page.locator('#assistant-form button').click();assert 'could not find' in page.locator('#assistant-log').inner_text();page.locator('#assistant-clear').click();assert page.locator('#assistant-log').inner_text()=='';page.keyboard.press('Escape')
    page.keyboard.press('Control+Shift+L');assert page.locator('#terminal-dialog').is_visible();page.locator('#terminal-input').fill('projects');page.locator('#terminal-form button').click();assert all(name in page.locator('#terminal-log').inner_text() for name in ['TaskForge','AtlasDB','GateFlow','LedgerCore','WindDesk']);page.locator('#terminal-input').press('ArrowUp');assert page.locator('#terminal-input').input_value()=='projects';page.locator('#terminal-input').fill('open atlasdb');page.locator('#terminal-form button').click();assert page.locator('#project-detail h3').inner_text()=='AtlasDB';assert not page.locator('#terminal-dialog').is_visible()
    page.locator('#mode-toggle').click();assert page.locator('#recruiter').is_visible();assert not page.locator('#work').is_visible();assert page.locator('.recruiter-projects article').count()==11;assert page.locator('.recruiter-projects article').first.locator('h3').inner_text()=='TaskForge';assert page.locator('.recruiter-projects article').first.locator('a').inner_text()=='Source code ↗';page.screenshot(path=str(OUT/'recruiter.png'));page.locator('[data-quick-project="medislot"]').click();assert page.locator('#work').is_visible();assert page.locator('#project-detail h3').inner_text()=='Medislot';page.screenshot(path=str(OUT/'project.png'))
    # Mock the external provider, not a fabricated live verification.
    import json
    def repo_response(route):
        name=route.request.url.split('/repos/')[-1];route.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body=json.dumps({'private':False,'visibility':'public','full_name':name,'language':'TypeScript','stargazers_count':0,'pushed_at':'2026-01-01T00:00:00Z'}))
    page.route('https://api.github.com/repos/**',repo_response);page.locator('#activity-load').click();page.wait_for_function("document.querySelectorAll('.activity-card').length===11");assert '11 of 11' in page.locator('#activity-status').inner_text();page.unroute('https://api.github.com/repos/**',repo_response)
    # Test semantic basics and narrow dialogs.
    assert page.locator('h1').count()==1;assert page.locator('img:not([alt])').count()==0;assert page.locator('meta[name="description"]').count()==1;assert page.locator('link[rel="canonical"]').count()==1
    for width in [320,390,768,1024,1440]:
        page.set_viewport_size({'width':width,'height':900});page.locator('#mode-toggle').click();assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),width;page.locator('#mode-toggle').click();page.locator('#assistant-float').click();assert page.locator('#assistant-dialog').evaluate('d=>d.scrollWidth<=d.clientWidth+2'),width;page.keyboard.press('Escape')
    assert not errors,errors;browser.close();print('PASS: 22 architecture traces, project colours, zoom, local conversation, terminal navigation/history, recruiter mode, stubbed public GitHub, semantic checks and 5 responsive viewports.')
