"""Browser acceptance check against a running production preview."""
import os
from playwright.sync_api import sync_playwright, expect

URL = 'http://127.0.0.1:3000'
with sync_playwright() as runner:
    browser = runner.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/usr/lib/chromium/chromium'), args=['--no-sandbox'])
    for width, height in [(1440, 900), (390, 844)]:
        context = browser.new_context(viewport={'width': width, 'height': height}, reduced_motion='reduce')
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(URL)
        expect(page.get_by_role('heading', name='Command Deck.')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.get_by_role('button', name='Begin training').click()
        page.get_by_role('button', name='The CIA triad', exact=False).click()
        page.get_by_role('radio', name='Availability', exact=True).check()
        page.get_by_role('button', name='Check answer').click()
        expect(page.get_by_text('Review the scenario and try again.', exact=False)).to_be_visible()
        page.get_by_role('radio', name='Integrity', exact=True).check()
        page.get_by_role('button', name='Check answer').click()
        expect(page.get_by_text('1 / 24 lessons completed')).to_be_visible()
        page.get_by_role('button', name='Check answer').click()
        page.reload()
        expect(page.get_by_text('1 / 24 lessons completed')).to_be_visible()
        page.goto(URL + '/#/home')
        expect(page.get_by_role('button', name='Total experience 50 XP')).to_be_visible()
        expect(page.get_by_role('button', name='Lessons complete 01')).to_be_visible()
        assert not errors, errors
        context.close()
        print(f'{width}×{height}: quiz validation, persistence, repeat rewards and homepage totals passed')
    browser.close()
