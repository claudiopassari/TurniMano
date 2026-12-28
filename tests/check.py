"""Prove isolate TM-013. Nessun dato esterno."""
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8781/'


def open_page(context):
    page = context.new_page()
    page.set_default_timeout(5000)
    page.goto(url + 'backup.html')
    page.wait_for_selector('#draft:enabled')
    return page


def saved(page):
    page.wait_for_selector('#status:text("Salvata sul dispositivo")')


def check(context):
    page = open_page(context)
    note = page.locator('#draft')
    assert page.evaluate('document.body.scrollWidth <= innerWidth')
    note.press_sequentially('Sala 1')
    saved(page)
    page.click('[data-id=b]')
    assert note.input_value() == ''
    note.fill('Sala 2')
    saved(page)
    page.reload()
    saved(page)
    assert note.input_value() == 'Sala 1'
    page.click('[data-id=b]')
    saved(page)
    assert note.input_value() == 'Sala 2'
    page.click('[data-id=a]')
    page.click('summary')
    page.click('#fail')
    note.fill('Nota da recuperare')
    page.wait_for_selector('#retry')
    assert page.is_disabled('[data-id=b]')
    second = open_page(context)
    assert second.input_value('#draft') == 'Sala 1'
    page.click('#retry')
    saved(page)
    second.fill('#draft', 'Modifica concorrente')
    second.wait_for_selector('#other')
    assert 'Nota da recuperare' in second.inner_text('#other')
    assert open_page(context).input_value('#draft') == 'Nota da recuperare'
    context.close()


with sync_playwright() as driver:
    browser = driver.chromium.launch(executable_path='/usr/bin/chromium')
    for width in (390, 1280):
        check(browser.new_context(viewport={'width': width, 'height': 844}))
        print(width, 'OK')
    browser.close()
