"""TM-080 · Navigazione e fasi indipendenti nella demo da 30."""
import sys
from switch import switch
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as driver:
    b = driver.chromium.launch(executable_path='/usr/bin/chromium')
    p = b.new_page(viewport={'width': 390, 'height': 850})
    url = sys.argv[1]
    p.goto(url + '?account=1#reparti')
    p.click('.tryWard')
    expect(p.locator('.periods a')).to_have_count(6)
    expect(p.locator('.periods [aria-current]')).to_contain_text('100%')
    p.click('[data-month-key="2026-12"]')
    expect(p.locator('.shift')).to_have_count(3)
    p.click('[data-month-key="2027-03"]')
    p.select_option('#phase select', '3')
    p.click('#phase button')
    expect(p.locator('.periods [aria-current]')).to_contain_text('3/7')
    p.reload()
    expect(p.locator('[data-month-key="2027-02"]')).to_contain_text('5/7')
    expect(p.locator('.periods [aria-current]')).to_contain_text('3/7')
    switch(p, 1, 2)
    expect(p.locator('#phase')).to_have_count(0)
    p.click('.calendarTabs a:first-child')
    p.click('[data-month-key="2027-04"]')
    p.click('[data-kind=holiday]')
    p.click('[data-date="2027-04-15"]')
    expect(p.locator('[data-date="2027-04-15"]')).to_have_attribute('data-tint', 'holiday')
    p.click('[data-month-key="2027-03"]')
    expect(p.locator('[data-date="2027-03-08"]')).to_have_attribute('data-tint', 'off')
    for width in [320, 390, 1280]:
        p.set_viewport_size({'width': width, 'height': 844})
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    switch(p, 2, 1)
    p.click('nav:visible a[href$="/personale"]')
    expect(p.locator('.member')).to_have_count(30)
    p.click('#restart')
    p.click('dialog .danger')
    expect(p.locator('[data-month-key="2027-03"]')).to_contain_text('2/7')
    assert not p.page_errors()
    print('Fasi, ruoli, desiderata e ripristino OK')
    b.close()
