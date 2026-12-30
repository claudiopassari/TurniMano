"""TM-083 · Vista medico, selezione annuale e storico."""
import sys
from playwright.sync_api import sync_playwright, expect


def month(p, key):
    p.click('#chooseMonth')
    expect(p.locator('.periods a')).to_have_count(12)
    p.click(f'[data-month-key="{key}"]')


if __name__ == '__main__':
    with sync_playwright() as driver:
        b = driver.chromium.launch(executable_path='/usr/bin/chromium')
        p = b.new_page(viewport={'width': 390, 'height': 850})
        p.goto(sys.argv[1] + '?demo=30&account=2#entra')
        expect(p.locator('#daily')).to_be_visible()
        expect(p.locator('.calendarTabs')).to_have_count(0)
        expect(p.locator('.steps83 [aria-current]')).to_have_text('7')
        expect(p.locator('nav:visible a')).to_have_count(2)
        p.click('[data-step="1"]')
        expect(p.locator('#archive')).to_contain_text('Sola lettura')
        expect(p.locator('#wishBoard, #daily, #phase')).to_have_count(0)
        p.click('#chooseMonth')
        p.click('#prevYear')
        p.click('[data-month-key="2026-12"]')
        expect(p.locator('.steps83 [aria-current]')).to_have_text('7')
        p.click('#today')
        month(p, '2027-04')
        expect(p.locator('.steps83 button:disabled')).to_have_count(6)
        p.click('[data-kind=holiday]')
        p.click('[data-date="2027-04-15"]')
        expect(p.locator('[data-date="2027-04-15"]')).to_have_attribute('data-tint', 'holiday')
        p.click('#myRequests summary')
        expect(p.locator('#requests')).to_have_attribute('data-view','mie')
        expect(p.locator('#requestForm')).to_be_visible()
        month(p, '2027-06')
        expect(p.locator('#wishBoard')).to_be_visible()
        p.click('#today')
        expect(p.locator('#daily')).to_have_attribute('data-day','2027-01-08')
        p.click('nav:visible a[href$="/colleghi"]')
        expect(p.locator('.colleague')).to_have_count(29)
        expect(p.locator('.colleague a[href^="mailto:"]').first).to_be_visible()
        for width in [320, 390, 1280]:
            p.set_viewport_size({'width':width, 'height':800})
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not p.page_errors()
        print('Calendario medico OK')
        b.close()
