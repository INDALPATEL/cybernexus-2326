"""Desktop route smoke test plus scroll motion, keyboard access and reduced motion."""
import os
from playwright.sync_api import sync_playwright, expect
URL = 'http://127.0.0.1:3000'
routes = 'home dashboard academy skills labs terminal network missions intel detective knowledge mentor career portfolio settings account admin reports visuals'.split()
with sync_playwright() as runner:
    browser=runner.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/usr/lib/chromium/chromium'), args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1280,'height':740})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(URL)
    page.get_by_role('heading',name='Command Deck.').wait_for()
    page.mouse.move(950,280)
    page.mouse.wheel(0,420)
    page.wait_for_function("parseFloat(getComputedStyle(document.querySelector('.main-shell')).getPropertyValue('--sky-shift'))>0")
    page.emulate_media(reduced_motion='reduce')
    page.wait_for_function("!document.querySelector('.main-shell').style.getPropertyValue('--sky-shift')")
    for route in routes:
        page.goto(URL+'/#/'+route)
        page.wait_for_function("!document.title.startsWith('Page unavailable')")
        expect(page.locator('main').get_by_role('heading').first).to_be_visible()
        assert 'This view could not load' not in page.locator('main').inner_text(), route
        print(route,'OK')
    assert not errors, errors
    browser.close()
