"""TM-078 · Accesso senza credenziali, profili e creazione."""
import sys
from playwright.sync_api import sync_playwright, expect

url = sys.argv[1]
with sync_playwright() as driver:
    browser = driver.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page()
    page.set_default_timeout(10000)
    for i, name in enumerate(['Andrea Villa', 'Marta Riva', 'Luca Conti'], 1):
        page.set_viewport_size({'width': 390 if i == 2 else 1280, 'height': 850})
        page.goto(url)
        expect(page.locator('[data-account]')).to_have_count(3)
        page.click('[data-account="%s"]' % i)
        if i == 2:
            page.click('[data-method=email]')
        page.click('#enter')
        expect(page.locator('main')).to_contain_text(name)
        expect(page.locator('.localUnit')).to_have_count(0)
        page.click('main a[href="#profilo"]')
        page.check('#compact')
        page.reload()
        expect(page.locator('#compact')).to_be_checked()
        page.click('main a[href="#reparti"]')
        page.click('.tryWard')
        expect(page.locator('[data-profile]')).to_have_attribute('data-profile', str(i))
        expect(page.locator('nav:visible a')).to_have_count(5 if i == 1 else 2)
        page.click('.exitTrial')
        expect(page.locator('main')).to_contain_text(name)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.click('a[href="#crea"]')
        page.fill('#query', 'Pini CTO')
        page.click('#entities [role=option]')
        page.fill('#name', 'Unità ' + str(i))
        page.click('#save')
        page.fill('#periods input[list]', 'Pini')
        if i == 2:
            for n in range(2, 8):
                page.click('#add')
                page.locator('#periods input[list]').last.fill('Presidio ' + str(n))
            page.reload()
            expect(page.locator('#periods fieldset')).to_have_count(7)
        page.click('#save')
        expect(page.locator('.switch')).to_contain_text('Responsabile')
        page.click('.switch')
        expect(page.locator('.localUnit')).to_contain_text('Unità ' + str(i))
        print(name, 'OK')
    assert not page.page_errors()
    browser.close()
