"""TM-082 · Cambio identità e continuità del calendario."""
import sys
from playwright.sync_api import sync_playwright, expect


def switch(page, current, target):
    expect(page.locator('[data-role], button[data-profile]')).to_have_count(0)
    page.click('#switchAccount')
    expect(page.locator('dialog [data-account]')).to_have_count(2)
    expect(page.locator(f'dialog [data-account="{current}"]')).to_have_count(0)
    page.click(f'dialog [data-account="{target}"]')
    expect(page.locator(f'header [data-profile="{target}"]')).to_be_visible()


if __name__ == '__main__':
    with sync_playwright() as driver:
        b = driver.chromium.launch(executable_path='/usr/bin/chromium')
        p = b.new_page(viewport={'width': 320, 'height': 850})
        url = sys.argv[1] + '?demo=30&account='
        p.goto(url + '1#3/calendario/31')
        expect(p.locator('#daily')).to_have_attribute('data-day', '2027-02-08')
        switch(p, 1, 2)
        expect(p.locator('#archive')).to_have_attribute('data-day', '2027-02-08')
        expect(p.locator('#phase, #restart')).to_have_count(0)
        p.click('#chooseMonth')
        p.click('[data-month-key="2027-04"]')
        p.click('[data-kind=holiday]')
        p.click('[data-date="2027-04-26"]')
        expect(p.locator('[data-date="2027-04-26"]')).to_have_attribute('data-tint', 'holiday')
        switch(p, 2, 3)
        assert '/calendario/108/desiderata' in p.url
        expect(p.locator('[data-date="2027-04-26"]')).to_have_attribute('data-tint', '')
        switch(p, 3, 2)
        expect(p.locator('[data-date="2027-04-26"]')).to_have_attribute('data-tint', 'holiday')
        switch(p, 2, 1)
        expect(p.locator('#phase')).to_have_count(1)
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not p.page_errors()
        print('Cambio rapido e separazione OK')
        b.close()
