"""Anagrafica locale e importazione su dati di prova."""
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from openpyxl import load_workbook
from playwright.sync_api import expect, sync_playwright


def layout(page):
    assert page.evaluate(
        "document.documentElement.scrollWidth <= innerWidth"
    ), page.url


def department(page, url, name, second_site=False):
    page.goto(url + '#crea')
    page.fill('#query', 'Pini CTO')
    page.click('#entities [role=option]')
    page.click('#save')
    page.fill('#periods input[list]', 'Pini')
    if second_site:
        page.click('#add')
        page.locator('#periods input[list]').last.fill('CTO')
    page.click('#save')
    page.fill('#name', name)
    page.click('#save')
    page.check('[value="Responsabile"]')
    page.click('#save')
    expect(page.locator('.switch')).to_contain_text(name)


def settings(page):
    page.get_by_role('link', name='Impostazioni').click()
    page.locator('a[href="#3/guida/1"]').first.click()
    page.locator('.profession input[type=checkbox]').first.check()
    page.click('#confirm')
    page.wait_for_selector('#quick')
    page.get_by_role('link', name='Impostazioni').click()
    page.click('a[href="#3/personale/regole"]')
    page.fill('[name=hours]', '38')
    page.select_option('[name=ps]', 'yes')
    layout(page)
    page.click('#submit')
    page.get_by_role('link', name='Attività', exact=True).click()
    page.click('a[href="#3/attivita/nuova"]')
    page.fill('[name=task]', 'Sala')
    page.click('#activity details summary')
    page.select_option('[name=role-1]', 'Autonomo')
    page.click('#submit')
    page.wait_for_selector('.taskCard')
    page.get_by_role('link', name='Personale').click()


def person(page):
    page.click('a[href="#3/personale/nuovo"]')
    page.fill('[name=first]', 'Ada')
    page.fill('[name=last]', 'Test')
    expect(page.locator('[name=code]')).to_have_value('AT')
    page.fill('[name=profile]', 'Dirigente medico')
    expect(page.locator('#inherited')).to_contain_text('Autonomo')
    page.click('#contacts summary')
    page.check('[name=mine]')
    page.fill('[name=serial]', '001')
    page.fill('[name=email]', 'prova@example.org')
    page.fill('[name=phone]', '00000000')
    photo = page.locator('h1').screenshot()
    page.set_input_files('#photo', {
        'name': 'demo.png', 'mimeType': 'image/png', 'buffer': photo
    })
    expect(page.locator('#avatar')).to_be_visible()
    for _ in range(5):
        page.click('#moreTerms > summary')
    expect(page.locator('#terms fieldset')).to_have_count(1)
    page.fill('#terms [name=hours]', '24')
    page.select_option('[name=mode]', 'Part-time')
    page.check('[name=day][value="0"]')
    page.select_option('[name=site-3]', 'Preferenziale')
    page.click('#limits > summary')
    page.click('#moreRules')
    page.select_option('[name=status]', 'Solo in affiancamento')
    page.click('#moreRules')
    layout(page)
    page.click('#submit')
    expect(page.locator('#error')).to_contain_text('sovrapposti')
    page.locator('[name=type]').last.select_option('Esonero notti')
    page.click('#submit')
    roster = page.locator('#roster')
    expect(roster).to_contain_text('Ada')
    page.reload()
    expect(roster).not_to_contain_text('24 ore')
    expect(roster).not_to_contain_text('00000000')
    page.click('.member')
    expect(page.locator('#moreTerms > summary')).to_contain_text('24 ore')
    expect(page.locator('#moreTerms > summary')).to_contain_text('preferita')
    expect(page.locator('[name=mine]')).to_be_checked()
    expect(page.locator('[name=day]').first).to_be_checked()
    expect(page.locator('[name=status]').first).to_have_value('Solo in affiancamento')
    expect(page.locator('[name=type]').last).to_have_value('Esonero notti')
    page.click('#contacts summary')
    expect(page.locator('#avatar')).to_be_visible()
    page.click('#clearPhoto')
    page.click('#moreTerms > summary')
    page.fill('#terms [name=hours]', '')
    page.click('#limits > summary')
    page.click('#rules [data-remove]')
    page.click('#submit')
    page.click('.member')
    expect(page.locator('#moreTerms > summary')).to_contain_text('38 ore')
    expect(page.locator('#inherited')).to_contain_text('Autonomo')
    page.click('a[href="#3/personale"]')
    page.click('a[href="#3/personale/nuovo"]')
    page.fill('[name=first]', 'Ada')
    page.fill('[name=last]', 'Test')
    page.click('#submit')
    expect(page.locator('#error')).to_contain_text('omonimo')
    expect(page.locator('[name=code]')).to_have_value('AT2')
    page.click('a[href="#3/personale"]')


def excel(page, path):
    add = 'a[href="#3/personale/importa"]'
    page.click(add)
    with page.expect_download() as result:
        page.click('#template')
    result.value.save_as(path)
    book = load_workbook(path)
    sheet = book.active
    assert sheet['A1'].value == 'Nome'
    sheet.append(['Leo', 'Demo', 'Dirigente medico', '', '002', '', 30])
    sheet.append(['Ada', 'Test'])
    sheet.append(['Altra', 'Persona', '', '', '001'])
    sheet.append(['Terza', 'Persona', 'Ricercatore'])
    sheet.append(['Quarta', 'Persona', 'RICERCATORE'])
    sheet.append(['Quinta', 'Persona', 'Tecnico'])
    book.save(path)
    page.set_input_files('#book', path)
    status = page.locator('#status')
    expect(status).to_contain_text('Selezione 4 su 6 · Errori 1')
    expect(page.locator('#newRoles')).to_have_text(
        'Qualifiche da aggiungere · Ricercatore, Tecnico'
    )
    page.locator('.importRow input').last.uncheck()
    expect(page.locator('#newRoles')).to_have_text(
        'Qualifiche da aggiungere · Ricercatore'
    )
    checks = page.locator('.importRow input')
    expect(checks.nth(1)).not_to_be_checked()
    expect(checks.nth(2)).to_be_disabled()
    layout(page)
    page.click('#submit')
    expect(page.locator('.member')).to_have_count(4)
    page.get_by_role('link', name='Impostazioni').click()
    expect(page.locator('main')).to_contain_text('2 attive')
    page.get_by_role('link', name='Personale').click()
    page.fill('#find', 'Leo')
    page.click('.member')
    expect(page.locator('#moreTerms > summary')).to_contain_text('30 ore')
    page.click('a[href="#3/personale"]')
    expect(page.locator('#find')).to_have_value('Leo')
    page.fill('#find', '')
    page.click(add)
    page.set_input_files('#book', path)
    expect(status).to_contain_text('Selezione 1 su 6')
    page.locator('.importRow input').last.uncheck()
    expect(page.locator('#submit')).to_be_disabled()
    sheet['B2'] = '=1+2'
    other = path.with_name('formula.xlsx')
    book.save(other)
    page.set_input_files('#book', other)
    expect(status).to_contain_text('formula')
    expect(checks).to_have_count(0)


def run(browser, url):
    page = browser.new_page(viewport={'width': 360, 'height': 820})
    page.set_default_timeout(9000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    department(page, url, 'Prima unità')
    settings(page)
    person(page)
    with TemporaryDirectory() as tmp:
        excel(page, Path(tmp) / 'prova.xlsx')
    department(page, url, 'Seconda unità')
    expect(page.locator('#matches')).to_have_text('0 persone')
    page.goto(url + '#3/personale')
    expect(page.locator('.member')).to_have_count(4)
    page.get_by_role('link', name='Impostazioni').click()
    expect(page.locator('main')).to_contain_text('2 attive')
    page.get_by_role('link', name='Personale').click()
    layout(page)
    assert not errors, errors


if __name__ == '__main__':
    engine = sys.argv[2] if len(sys.argv) > 2 else 'chromium'
    with sync_playwright() as driver:
        options = {}
        if engine == 'chromium':
            options['executable_path'] = '/usr/bin/chromium'
        browser = getattr(driver, engine).launch(**options)
        run(browser, sys.argv[1])
        print(engine, browser.version, 'Personale OK')
        browser.close()
