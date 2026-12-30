"""Verifica il nome, la versione e le due viste della demo pubblicata."""
from playwright.sync_api import sync_playwright, expect
import sys

with sync_playwright() as driver:
    b = driver.chromium.launch(executable_path='/usr/bin/chromium')
    p = b.new_page(viewport={'width': 360, 'height': 820})
    p.set_default_timeout(12000)
    p.goto(sys.argv[1])
    expect(p.locator('header')).to_contain_text('Quorum')
    expect(p.locator('header')).to_contain_text('0.18.1')
    assert 'Quorum' in p.title()
    p.click('[data-account="2"]')
    p.click('#enter')
    p.click('.tryWard')
    expect(p.locator('.trial .brand')).to_contain_text('Quorum')
    expect(p.locator('nav:visible a')).to_have_count(2)
    expect(p.locator('.steps83 [data-step]')).to_have_count(7)
    expect(p.locator('[data-role]')).to_have_count(0)
    p.click('#switchAccount')
    p.click('dialog [data-account="1"]')
    p.click('nav:visible a[href$="/attivita"]')
    expect(p.locator('.postGrid tbody tr')).to_have_count(8)
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not p.page_errors()
    print('Quorum 0.18.1 · accesso, medico, cambio account, responsabile e matrice OK')
    b.close()
