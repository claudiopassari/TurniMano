"""Personale unificato, disponibilità delle sedi e calendario di prova."""
import sys
from playwright.sync_api import sync_playwright, expect
from personnel import department, layout
from matrix import add


def nav(page, name):
    page.click(f'nav:visible a[href="#3/{name}"]')


def unified(page, url):
    department(page, url, 'Mano', second_site=True)
    add(page, 'Prova', 'Ada')
    expect(page.locator('.member')).to_have_count(1)
    add(page, 'Bianchi', 'Elena')
    expect(page.locator('.member')).to_have_count(2)
    page.fill('#find', 'Prova')
    page.check('#all')
    page.check('tr:visible [data-title="1"]:visible')
    page.fill('#find', 'Bianchi')
    expect(page.locator('#selection')).to_contain_text('Fuori filtro 1')
    expect(page.locator('.pick:checked')).to_have_count(0)
    add(page, 'Verdi', 'Mario')
    expect(page.locator('.member')).to_have_count(3)
    expect(page.locator('[data-title="1"]:checked')).to_have_count(1)
    page.click('#submit')
    expect(page.locator('#notice')).to_have_text('Modifiche salvate')
    page.reload()
    expect(page.locator('[data-title="1"]:checked')).to_have_count(1)
    layout(page)


def configure(page):
    nav(page, 'attivita')
    page.click('a[href="#3/attivita/nuova"]')
    page.fill('[name=task]', 'Sala Mano')
    expect(page.locator('[name=code]')).to_have_value('SM')
    page.click('#activity details summary')
    page.select_option('[name=role-1]', 'Autonomo')
    page.click('#activity details summary')
    for i, site in enumerate((3, 4)):
        box = page.locator(f'[data-site-id="{site}"]')
        box.locator('[name=location]').check()
        box.locator('[data-band]').click()
        box.locator('[name=from]').fill(['08:00', '10:00'][i])
        box.locator('[name=to]').fill(['14:00', '16:00'][i])
        box.locator('[name=repeat]').select_option('week')
        if i == 0:
            box.locator('[name=min]').fill('2')
            box.locator('summary').click()
            box.locator('[name=festival]').select_option('skip')
    layout(page)
    page.click('#submit')
    expect(page.locator('.taskCard')).to_contain_text('2 fasce')
    page.reload()
    expect(page.locator('.taskCard')).to_contain_text('Pini · CTO')
    nav(page, 'personale')
    page.click('a[href="#3/personale/regole"]')
    page.fill('[name=hours]', '38')
    page.click('#submit')
    page.wait_for_selector('#quick')


def calendar(page):
    nav(page, 'calendario')
    slots = page.locator('.shift')
    expect(slots).to_have_count(2)
    expect(slots.first).to_contain_text('08:00')
    expect(slots.first).to_contain_text('Da coprire 2')
    layout(page)
    page.click('#holiday')
    expect(slots).to_have_count(1)
    page.click('#holiday')
    expect(slots).to_have_count(2)
    slots.first.locator('summary').last.click()
    slots.first.locator('[name=from]').fill('09:00')
    slots.first.locator('[data-change] button').first.click()
    expect(slots.first).to_contain_text('09:00')
    expect(slots.last).to_contain_text('10:00')
    slots.first.locator('summary').first.click()
    slots.first.locator('[name=doctor]').select_option('1')
    slots.first.locator('[name=source]').select_option('direzione')
    slots.first.locator('[data-assign] button').click()
    expect(slots.first.locator('[data-remove]')).to_have_attribute('data-source', 'direzione')
    expect(slots.first).to_contain_text('Da coprire 1')
    slots.last.locator('summary').first.click()
    slots.last.locator('[name=doctor]').select_option('1')
    slots.last.locator('[data-assign] button').click()
    expect(page.locator('#error')).to_contain_text('sedi diverse')
    page.reload()
    expect(slots.first.locator('[data-remove]')).to_have_attribute('data-source', 'direzione')
    expect(slots.last.locator('[data-remove]')).to_have_count(0)
    nav(page, 'attivita')
    page.click('.taskCard')
    page.locator('[data-cut]').first.click()
    page.click('#submit')
    expect(page.locator('#error')).to_contain_text('assegnazioni')
    page.reload()
    expect(page.locator('.band')).to_have_count(2)


if __name__ == '__main__':
    engine = sys.argv[2] if len(sys.argv) > 2 else 'chromium'
    with sync_playwright() as driver:
        opts = {}
        if engine == 'chromium':
            opts['executable_path'] = '/usr/bin/chromium'
        browser = getattr(driver, engine).launch(**opts)
        page = browser.new_page(viewport={'width': 360, 'height': 820})
        page.set_default_timeout(10000)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        unified(page, sys.argv[1])
        print('Personale OK')
        configure(page)
        print('Attività OK')
        calendar(page)
        assert not errors, errors
        print(engine, 'Calendario OK')
        browser.close()
