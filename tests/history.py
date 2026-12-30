"""TM-081 · Calendario storico di reparto e personale."""
import sys
from switch import switch
from calendar83 import month
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as driver:
    b = driver.chromium.launch(executable_path='/usr/bin/chromium')
    p = b.new_page(viewport={'width': 390, 'height': 850})
    p.goto(sys.argv[1] + '?demo=30')
    p.click('#timeline')
    modal = p.locator('dialog.timeline')
    expect(modal.locator('option')).to_have_count(7)
    for i in range(7):
        modal.locator('select').select_option(str(i))
        expect(modal.locator('[data-history-day]')).to_have_count(31)
        assert modal.evaluate('e => e.scrollWidth <= e.clientWidth')
        if i in (0, 3):
            expect(modal.locator('.historyBody p b').first).to_contain_text('Conflitto')
    p.keyboard.press('Escape')
    switch(p, 1, 2)
    p.click('#timeline')
    modal.locator('select').select_option('0')
    expect(modal.locator('p strong')).to_have_count(1)
    expect(modal).not_to_contain_text('Villa')
    p.keyboard.press('Escape')
    switch(p, 2, 1)
    month(p, '2027-03')
    p.click('summary:text-is("Simula avanzamento")')
    p.select_option('#phase select', '3')
    p.click('#phase button')
    expect(p.locator('.steps83 [aria-current]')).to_have_text('3')
    p.reload()
    p.click('#timeline')
    expect(modal.locator('option')).to_have_count(3)
    modal.locator('select').select_option('0')
    p.keyboard.press('Escape')
    expect(p.locator('.steps83 [aria-current]')).to_have_text('3')
    month(p, '2027-01')
    p.on('dialog', lambda d: d.accept())
    p.locator('[data-remove]').first.click()
    expect(p.locator('#daily')).to_contain_text('Da coprire')
    p.click('#timeline')
    expect(modal.locator('option')).to_have_count(8)
    expect(modal).to_contain_text('Versione precedente')
    assert not p.page_errors()
    print('Sette fasi, sola lettura, ruoli e persistenza OK')
    b.close()
