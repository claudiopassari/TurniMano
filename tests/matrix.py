"""TM-067–069. Griglia, due sedi, errori di scrittura e omonimi."""
import sys
from playwright.sync_api import sync_playwright, expect
from personnel import department, layout


def add(page, surname, given):
    page.fill('[name=surname]', surname)
    page.fill('[name=given]', given)
    page.click('#quick button')


def grid(page):
    expect(page.locator('nav a[href="#3/personale/griglia"]')).to_have_count(0)
    page.wait_for_selector('#matrix tbody tr')
    layout(page)


def batch(page):
    a, b, c = [page.locator(f'tr[data-person="{i}"]') for i in (1, 2, 3)]
    grid(page)
    expect(a.locator('[data-site]')).to_have_count(2)
    a.locator('.pick').check()
    b.locator('.pick').check()
    a.locator('[data-title="1"]').check()
    a.locator('[data-hours]').fill('24.5')
    a.locator('[data-site="3"]').click()
    expect(b.locator('[data-title="1"]')).to_be_checked()
    expect(b.locator('[data-hours]')).to_have_value('24.5')
    expect(b.locator('[data-site="3"]')).to_have_text('No')
    expect(c.locator('[data-site="3"]')).to_have_text('Sì')
    page.select_option('#sort', 'first')
    page.select_option('#sort', 'profile')
    expect(page.locator('tbody tr').first).to_have_attribute('data-person', '3')
    page.click('#submit')
    page.wait_for_selector('.gridSave', state='hidden')
    page.wait_for_selector('#quick')
    page.reload()
    grid(page)
    for row in (a, b):
        expect(row.locator('[data-title="1"]')).to_be_checked()
        expect(row.locator('[data-hours]')).to_have_value('24.5')
        expect(row.locator('[data-site="3"]')).to_have_text('No')
        expect(row.locator('[data-site="4"]')).to_have_text('Sì')
    c.locator('a').click()
    for _ in range(5):
        page.click('#moreTerms > summary')
    expect(page.locator('#terms [name^=site-]')).to_have_count(2)
    page.click('#periodOptions > summary')
    page.click('#newPeriod')
    expect(page.locator('#newPeriod')).to_be_hidden()
    page.fill('#exceptions [name=start]', '2020-01-01')
    page.fill('#exceptions [name=end]', '2099-12-31')
    page.fill('#exceptions [name=hours]', '15')
    page.click('#submit')
    page.wait_for_selector('.gridSave', state='hidden')
    grid(page)
    page.check('#all')
    a.locator('[data-hours]').fill('30')
    a.locator('[data-site="4"]').click()
    expect(c.locator('[data-hours]')).to_be_disabled()
    expect(c.locator('[data-site="4"]')).to_be_disabled()
    expect(page.locator('#selection')).to_contain_text('protette per 1')
    page.click('#submit')
    page.wait_for_selector('.gridSave', state='hidden')
    grid(page)
    expect(c.locator('[data-hours]')).to_have_value('15')
    expect(c.locator('[data-site="4"]')).to_have_text('Sì')
    expect(b.locator('[data-hours]')).to_have_value('30')
    expect(b.locator('[data-site="4"]')).to_have_text('No')
    a.locator('[data-hours]').fill('99')
    page.once('dialog', lambda msg: msg.dismiss())
    a.locator('a').click()
    expect(a.locator('[data-hours]')).to_have_value('99')
    page.click('#discard')
    grid(page)
    expect(a.locator('[data-hours]')).to_have_value('30')


def run(browser, url):
    context = browser.new_context(viewport={'width': 360, 'height': 820})
    page = context.new_page()
    page.set_default_timeout(10000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    department(page, url, 'Prova griglia', second_site=True)
    for i, name in enumerate(['Ada', 'Elena', 'Mario'], start=1):
        add(page, 'De Luca', name)
        expect(page.locator('.member')).to_have_count(i)
    add(page, 'De Luca', 'Ada')
    expect(page.locator('#acceptNames')).to_be_disabled()
    page.click('#reviewNames .light')
    expect(page.locator('.member')).to_have_count(3)
    batch(page)
    page.set_viewport_size({'width': 1212, 'height': 799})
    page.goto(url + '#modifica/3')
    page.locator('fieldset input[type=date]').nth(1).fill('2020-12-31')
    page.click('#save')
    grid(page)
    expect(page.locator('[data-site="3"]')).to_have_count(0)
    expect(page.locator('[data-site="4"]')).to_have_count(3)
    stale = page.context.new_page()
    stale.goto(url + '#3/personale')
    stale.wait_for_selector('#quick')
    page.locator('[data-hours]').first.fill('31')
    page.click('#submit')
    page.wait_for_selector('.gridSave', state='hidden')
    page.wait_for_selector('#quick')
    add(stale, 'De Luca', 'Sara')
    expect(stale.locator('#entryError')).to_contain_text('altrove')
    expect(stale.locator('[name=given]')).to_have_value('Sara')
    stale.reload()
    expect(stale.locator('.member')).to_have_count(3)
    assert not errors, errors


if __name__ == '__main__':
    engine = sys.argv[2] if len(sys.argv) > 2 else 'chromium'
    with sync_playwright() as driver:
        opts = {}
        if engine == 'chromium':
            opts['executable_path'] = '/usr/bin/chromium'
        browser = getattr(driver, engine).launch(**opts)
        run(browser, sys.argv[1])
        print(engine, browser.version, 'Griglia OK')
        browser.close()
