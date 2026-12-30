"""TM-025. Avviare il server HTTP dalla radice del progetto."""
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8785/'
sections = ('oggi calendario personale attivita assenze desiderata '
            'scambi statistiche archivio impostazioni').split()

def check(browser, width):
    page = browser.new_page(viewport={'width': width, 'height': 820})
    page.set_default_timeout(15000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def visit(path):
        page.goto(url + '#' + path)
        page.wait_for_selector('h1')
        page.evaluate('document.fonts.ready')
        assert page.evaluate('document.body.scrollWidth <= innerWidth'), path

    visit('')
    page.keyboard.press("Tab")
    assert page.locator(".skip").evaluate("a => a === document.activeElement")
    page.keyboard.press("Enter")
    page.keyboard.press("Tab")
    assert page.locator("[data-method=google]").evaluate(
        "a => a === document.activeElement")
    page.locator('.entry .primary').click()
    page.wait_for_selector('.tryWard')
    assert page.evaluate('document.body.scrollWidth <= innerWidth')
    visit('reparti')
    page.locator('a[href="#0/oggi"]').click()
    page.wait_for_selector('.next')
    for section in sections + ['altro', 'richieste', 'avvisi']:
        visit('0/' + section)
    visit('0/calendario')
    page.get_by_text('I miei turni', exact=True).click()
    page.wait_for_selector('[href="#0/calendario/0/me"].current')
    page.get_by_label('Mese successivo').click()
    page.go_back()
    visit('1/oggi')
    assert 'Pini' not in page.inner_text('body')
    visit('inviti')
    page.click('[data-add="2"]')
    page.wait_for_selector('.switch:has-text("Traumatologia")')
    visit("crea")
    page.fill('#query', 'Pini CTO')
    page.click('#entities [role=option]')
    page.click("#save")
    page.fill('#periods input[list]', 'Pini')
    page.click('#save')
    page.fill("#name", "Unità di prova")
    page.click("#save")
    page.check('[value=Responsabile]')
    page.click("#save")
    page.wait_for_selector('#quick')
    assert page.evaluate('document.body.scrollWidth <= innerWidth')
    assert not errors, errors
    page.close()

with sync_playwright() as driver:
    browser = driver.chromium.launch(executable_path='/usr/bin/chromium')
    for width in [320, 390, 768, 1280]:
        check(browser, width)
        print(width, 'OK')
    browser.close()
