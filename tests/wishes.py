"""TM-073 e TM-074. Tocchi sul mese e decisioni nello stesso calendario."""
import sys
from playwright.sync_api import sync_playwright, expect
from activities import unified, nav, configure
from personnel import layout


def profile(page, person):
    page.select_option('[name=profileDemo]', str(person))
    page.wait_for_selector('#wishBoard:not([inert]) [data-date]')
    expect(page.locator('[name=profileDemo]')).to_have_value(str(person))


def wishes(page, url):
    unified(page, url)
    page.click('.switch')
    page.click('.localUnit a')
    tab = page.locator('.calendarTabs a').first
    expect(page.locator('[data-date]').first).to_be_disabled()
    profile(page, 1)
    nav(page, 'calendario')
    page.evaluate("""() => {
      window.taps = 0
      document.addEventListener('click', () => window.taps++)
    }""")
    tab.click()
    page.click('[data-kind=holiday]')
    cells = page.locator('[data-date]')
    for i in [3, 8, 15]:
        cells.nth(i - 1).click()
    expect(page.locator('[data-date][data-tint=holiday]')).to_have_count(3)
    assert page.evaluate('window.taps') == 5
    print('Tre ferie in cinque tocchi')
    layout(page)
    cells.nth(7).click()
    expect(page.locator('.wishRow')).to_have_count(2)
    page.click('a[aria-label="Mese successivo"]')
    expect(page.locator('.wishRow')).to_have_count(0)
    page.click('a[aria-label="Mese precedente"]')
    expect(page.locator('.wishRow')).to_have_count(2)
    page.reload()
    expect(page.locator('.wishRow')).to_have_count(2)
    expect(page.locator('[name=profileDemo]')).to_have_value('1')
    page.click('[data-kind=holiday]')
    for i in [3, 15]:
        cells.nth(i - 1).click()
    expect(page.locator('.wishRow')).to_have_count(0)
    cells.nth(0).evaluate("""el => {
        for (const cell of [...document.querySelectorAll('[data-date]')].slice(0, 7))
            cell.click()
    }""")
    expect(page.locator('.wishRow')).to_have_count(7)
    for i in range(7):
        cells.nth(i).click()
    expect(page.locator('.wishRow')).to_have_count(0)
    page.click('[data-kind=permit]')
    cells.nth(0).click()
    expect(page.locator('#wishNote')).to_contain_text('orario')
    page.fill('[name=from]', '22:00')
    page.fill('[name=to]', '05:30')
    cells.nth(0).click()
    expect(page.locator('[data-date][data-tint=permit]')).to_have_count(2)
    cells.nth(0).click()
    expect(page.locator('.wishRow')).to_have_count(0)
    page.click('[data-kind=off]')
    page.click('[aria-current=date]')
    expect(page.locator('.wishRow')).to_have_count(1)
    nav(page, 'calendario')
    expect(page.locator('.badge.risk')).to_have_count(0)
    expect(page.locator('#daily')).to_contain_text('Copertura da verificare')


def conflict(page):
    configure(page)
    nav(page, 'calendario')
    expect(page.locator('.badge.risk')).to_have_count(0)
    page.click('.calendarTabs a')
    profile(page, 2)
    expect(page.locator('.wishRow')).to_have_count(0)
    page.click('[data-kind=holiday]')
    page.click('.palette summary')
    page.select_option('[name=level]', 'Importante')
    page.click('[aria-current=date]')
    expect(page.locator('#wishNote')).to_contain_text('Possibile conflitto')
    expect(page.locator('#wishNote')).not_to_contain_text('Prova Ada')
    page.click('.calendarTabs a.current + a')
    expect(page.locator('.badge.risk')).to_have_count(1)
    page.click('.days a:has(.risk)')
    warning = page.locator('[data-risk]')
    expect(warning).to_contain_text('Disponibili 1 su 2')
    expect(warning).to_contain_text('Prova Ada')
    expect(warning).not_to_contain_text('Bianchi Elena')
    layout(page)
    page.once('dialog', lambda d: d.accept())
    page.locator('[data-review=declined]').first.click()
    expect(page.locator('.badge.risk')).to_have_count(0)
    expect(page.locator('[data-risk]')).to_have_count(0)
    page.click('[data-review=accept]')
    expect(page.locator('.reviewList')).to_contain_text('Accordo interno')
    page.click('.calendarTabs a')
    page.click('[data-kind=holiday]')
    page.click('[aria-current=date]')
    expect(page.locator('#wishNote')).to_contain_text('protetta')
    expect(page.locator('.wishRow')).to_have_count(1)
    page.click('.switch')
    page.click('.localUnit a')
    expect(page.locator('#wishBoard')).to_be_visible()
    nav(page, 'richieste')
    page.click('a[href="#3/richieste/regole"]')
    page.check('[name=preferences]')
    page.click('#requestPolicy button')
    expect(page.locator('#requestMessage')).to_have_text('Regole salvate')
    nav(page, 'calendario')
    page.click('.calendarTabs a')
    page.click('[data-kind=prefer]')
    page.click('[aria-current=date]')
    expect(page.locator('#wishError')).to_contain_text('sovrapposta')
    page.click('a[aria-label="Mese successivo"]')
    page.locator('[data-date]').first.click()
    expect(page.locator('.wishRow')).to_contain_text('Preferisco lavorare')
    for width in [320, 390, 768, 1024, 1212]:
        page.set_viewport_size({'width': width, 'height': 820})
        layout(page)


if __name__ == '__main__':
    engine = sys.argv[2] if len(sys.argv) > 2 else 'chromium'
    with sync_playwright() as driver:
        opts = {}
        if engine == 'chromium':
            opts['executable_path'] = '/usr/bin/chromium'
        browser = getattr(driver, engine).launch(**opts)
        page = browser.new_page(viewport={'width': 360, 'height': 820})
        page.set_default_timeout(8000)
        page.on('pageerror', lambda e: print(str(e)[:160]))
        wishes(page, sys.argv[1])
        conflict(page)
        assert not page.page_errors()
        print(engine, 'Desiderata OK')
        browser.close()
