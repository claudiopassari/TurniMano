"""TM-066. Dalla ricerca al primo medico, in un browser isolato."""
import sys
from playwright.sync_api import expect, sync_playwright
from personnel import department, layout


def wizard(page, url):
    page.goto(url + '#crea')
    field = page.locator('#query')
    next_step = page.locator('#save')
    field.fill('Gaetano Pini CTO')
    expect(next_step).to_be_disabled()
    field.press('ArrowDown')
    field.press('Enter')
    expect(field).to_have_value(
        page.locator('#entities [role=option]').first.evaluate(
            'el => el.firstChild.textContent.trim()'
        )
    )
    expect(page.locator('#chosen')).to_contain_text('Ente selezionato')
    field.fill('CTO Pini')
    expect(next_step).to_be_disabled()
    page.locator('#entities [role=option]').first.tap()
    next_step.click()
    expect(page.locator('input[type=date]')).to_have_count(0)
    page.fill('#periods input', 'Pini')
    page.click('#add')
    page.locator('#periods input').last.fill('PINI')
    next_step.click()
    expect(page.locator('#error')).to_contain_text('già inserito')
    page.locator('#periods button').last.click()
    next_step.click()
    page.fill('#name', 'Prima unità')
    next_step.click()
    expect(page.get_by_role('radio')).to_have_count(2)
    expect(page.locator('[name=role]:checked')).to_have_count(0)
    page.get_by_text('Delegato del reparto', exact=True).tap()
    layout(page)
    next_step.click()
    expect(page.locator('.switch')).to_contain_text('Delegato del reparto')
    expect(page.locator('#quick')).to_be_visible()
    expect(page.locator('#quick [required]')).to_have_count(2)
    page.click('main a[href="#3/personale/nuovo"]')


def add(page, first, title):
    page.fill('[name=first]', first)
    page.fill('[name=last]', 'Test')
    page.fill('[name=profile]', title)
    page.click('#submit')
    expect(page.locator('#roster')).to_contain_text(first)


def people(page):
    add(page, 'Ada', 'Medico di reparto')
    page.click('a[href="#3/personale/nuovo"]')
    add(page, 'Leo', 'MEDICO DI REPARTO')
    page.click('a[href="#3/personale/nuovo"]')
    page.fill('[name=profile]', 'Da annullare')
    page.get_by_text('Annulla', exact=True).click()
    page.get_by_role('link', name='Impostazioni').click()
    expect(page.locator('main')).to_contain_text('1 attiv')
    page.click('a[href="#3/guida/1"]')
    page.locator('.profession input[type=checkbox]').first.uncheck()
    page.click('#confirm')
    page.click('a[href="#3/personale/nuovo"]')
    page.fill('[name=first]', 'Tina')
    page.fill('[name=last]', 'Test')
    page.fill('[name=profile]', 'Medico di reparto')
    page.click('#submit')
    expect(page.locator('#error')).to_contain_text('inattiva')
    page.get_by_text('Annulla', exact=True).click()
    expect(page.locator('.member')).to_have_count(2)


def removal(page, url):
    department(page, url, 'Seconda unità')
    page.click('main a[href="#4/personale/nuovo"]')
    add(page, 'Ugo', 'Test')
    department(page, url, 'Terza unità')
    page.goto(url + '#reparti')
    delete = page.locator('[data-delete="4"]')
    delete.click()
    dialog = page.get_by_role('dialog')
    expect(dialog).to_contain_text('Seconda unità')
    expect(dialog).to_contain_text('1 scheda personale')
    layout(page)
    dialog.get_by_text('Annulla').click()
    expect(page.locator('.localUnit')).to_have_count(3)

    # In una seconda scheda la conferma aperta deve diventare obsoleta.
    other = page.context.new_page()
    other.goto(url + '#reparti')
    other.click('[data-delete="4"]')
    delete.click()
    page.click('dialog .danger')
    expect(page.locator('#removalStatus')).to_contain_text('eliminato')
    other.click('dialog .danger')
    expect(other.locator('dialog [role=alert]')).to_contain_text('altrove')
    other.close()
    page.reload()
    expect(page.locator('.localUnit')).to_have_count(2)
    expect(page.locator('main')).not_to_contain_text('Seconda unità')
    department(page, url, 'Quarta unità')
    page.wait_for_url('**/#6/oggi')
    page.goto(url + '#5/oggi')
    expect(page.locator('.switch')).to_contain_text('Terza unità')
    expect(page.locator('.switch')).to_contain_text('Pini')
    page.goto(url + '#3/personale')
    expect(page.locator('.member')).to_have_count(2)


def run(browser, url):
    context = browser.new_context(
        viewport={'width': 360, 'height': 820}, has_touch=True
    )
    page = context.new_page()
    page.set_default_timeout(8000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    wizard(page, url)
    people(page)
    removal(page, url)
    assert not errors, errors


if __name__ == '__main__':
    engine = sys.argv[2] if len(sys.argv) > 2 else 'chromium'
    with sync_playwright() as driver:
        options = {}
        if engine == 'chromium':
            options['executable_path'] = '/usr/bin/chromium'
        browser = getattr(driver, engine).launch(**options)
        run(browser, sys.argv[1])
        print(engine, 'TM-066 OK')
        browser.close()
