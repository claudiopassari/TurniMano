"""TM-077 · Simulazione locale dei due ruoli."""
import sys
from switch import switch
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as driver:
    browser = driver.chromium.launch(executable_path="/usr/bin/chromium", args=["--disable-gpu"])
    for width in (390, 1280):
        page = browser.new_page(viewport={'width': width, 'height': 850})
        page.set_default_timeout(20000)
        url = sys.argv[1] + '?demo=20'
        page.goto(url + '#3/calendario/4')
        expect(page.locator('#daily')).to_have_attribute('data-day', '2027-01-12')
        switch(page, 1, 2)
        expect(page.locator('#daily')).to_have_attribute('data-day', '2027-01-12')
        expect(page.locator('nav:visible a')).to_have_count(2)
        for route in ['personale', 'attivita', 'richieste/regole', 'calendario/4']:
            page.goto(url + '&account=2#3/' + route)
            expect(page.locator('#daily')).to_be_visible()
            expect(page.locator('[data-assign], #holiday, .reviewRow')).to_have_count(0)
        page.click('nav:visible a[href*="richieste"]')
        expect(page.locator('#requests')).to_have_attribute('data-view', 'mie')
        page.reload()
        expect(page.locator('header [data-profile]')).to_have_attribute('data-profile', '2')
        switch(page, 2, 1)
        expect(page.locator('nav:visible a')).to_have_count(5)
        page.click('nav:visible a[href$="personale"]')
        expect(page.locator('.member')).to_have_count(20)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not page.page_errors()
        page.close()
        print(width, 'OK')
    browser.close()
