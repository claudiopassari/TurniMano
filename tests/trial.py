"""TM-075. Dati di prova, profili, ripristino e isolamento fra archivi."""
import sys
from switch import switch
from playwright.sync_api import sync_playwright, expect
from activities import nav
from personnel import department, layout
from matrix import add


def opening(page):
    daily = page.locator('#daily')
    expect(daily).to_have_attribute('data-day', '2027-01-08')
    expect(page.locator('[data-profile="1"]')).to_contain_text('Villa')
    expect(page.locator('.badge.risk')).to_have_count(4)
    expect(daily.locator('[data-risk]')).to_contain_text('Disponibili 1 su 2')
    expect(daily.locator('[data-risk]')).to_contain_text('09/01/2027')
    layout(page)


def cases(page):
    opening(page)
    daily = page.locator('#daily')
    page.click('.days a[href="#3/calendario/4"]')
    expect(daily).to_have_attribute('data-day', '2027-01-12')
    expect(daily.locator('.reviewRow')).to_have_count(3)
    expect(page.locator('.shift')).to_have_count(3)
    expect(daily.locator('[data-risk]')).to_have_count(0)
    page.click('.days a[href="#3/calendario/8"]')
    expect(daily).to_contain_text('Possibili sostituti')
    page.click('.days a[href="#3/calendario/14"]')
    expect(daily.locator('[data-risk]')).to_contain_text('Conti')
    nav(page, 'personale')
    expect(page.locator('.member')).to_have_count(20)
    nav(page, 'attivita')
    expect(page.locator('.taskCard')).to_have_count(3)
    nav(page, 'richieste')
    expect(page.locator('.requestCard')).to_have_count(40)
    expect(page.locator('.requestCard[data-state=pending]')).to_have_count(23)
    print('Medici, attività, richieste e conflitti OK')


def edit(page):
    opening(page)
    switch(page, 1, 2)
    page.locator('.calendarTabs a').first.click()
    date = page.locator('[data-date="2027-01-26"]')
    page.click('[data-kind=holiday]')
    date.click()
    expect(date).to_have_attribute('data-tint', 'holiday')
    page.reload()
    expect(date).to_have_attribute('data-tint', 'holiday')
    expect(page.locator('[data-profile="2"]')).to_contain_text('Riva')
    switch(page, 2, 1)
    page.click('#restart')
    page.click('dialog .light')
    expect(page.locator('dialog')).to_have_count(0)
    switch(page, 1, 2)
    expect(date).to_have_attribute('data-tint', 'holiday')
    switch(page, 2, 1)
    print('Cambio medico, salvataggio e annullamento OK')


def isolation(page, url):
    department(page, url, 'Controllo')
    add(page, 'Test', 'Sara')
    expect(page.locator('.member')).to_have_count(1)
    page.click('.switch')
    page.click('.tryWard')
    edit(page)
    other = page.context.new_page()
    other.goto(url + '?demo=20')
    expect(other.locator('[data-profile="1"]')).to_be_visible()
    page.click('#restart')
    page.click('dialog .danger')
    opening(page)
    other.click('#restart')
    other.click('dialog .danger')
    expect(other.locator('dialog [role=alert]')).to_contain_text('altrove')
    assert not other.page_errors()
    other.close()
    nav(page, 'richieste')
    expect(page.locator('.requestCard')).to_have_count(40)
    page.click('.exitTrial')
    expect(page.locator('.localUnit')).to_have_count(1)
    expect(page.locator('.localUnit')).to_contain_text('Controllo')
    page.click('.localUnit a')
    nav(page, 'personale')
    expect(page.locator('.member')).to_have_count(1)
    expect(page.locator('.member')).to_contain_text('Sara')
    print('Ripristino, seconda finestra e reparto locale separato OK')


if __name__ == '__main__':
    url = sys.argv[1]
    engine = sys.argv[2] if len(sys.argv) > 2 else 'chromium'
    with sync_playwright() as driver:
        opts = {}
        if engine == 'chromium':
            opts['executable_path'] = '/usr/bin/chromium'
        browser = getattr(driver, engine).launch(**opts)
        context = browser.new_context(viewport={'width': 390, 'height': 844})
        context.set_default_timeout(10000)
        page = context.new_page()
        page.goto(url + '?demo=20')
        cases(page)
        page.set_viewport_size({'width': 1280, 'height': 840})
        isolation(page, url)
        assert not page.page_errors()
        print(engine, 'Demo OK')
        browser.close()
