"""TM-069. Conta i clic reali. Usa un archivio temporaneo per ogni prova."""
import sys
from playwright.sync_api import sync_playwright, expect
from personnel import department, layout

last = '#quick [name=surname]'
first = '#quick [name=given]'
submit = '#quick button'


def count(page):
    return page.evaluate('window.clickCount')


def register(page):
    page.evaluate("""() => {
        window.clickCount = 0
        document.addEventListener('click', e => { if (e.detail) window.clickCount++ }, true)
    }""")


def measure(page, url, method):
    department(page, url, 'Organico di prova', second_site=True)
    page.wait_for_selector(last)
    register(page)
    page.click(last)
    if method == 'paste':
        lines = ['Cognome\tNome'] + [f'Test{i+1:02}\tAda' for i in range(30)]
        page.evaluate('s => navigator.clipboard.writeText(s)', '\n'.join(lines))
        page.keyboard.press('Control+v')
        expect(page.locator('#candidates label')).to_have_count(30)
        page.click('#acceptNames')
    else:
        for i in range(30):
            expect(page.locator(last)).to_be_focused()
            page.keyboard.type(f'Test{i+1:02}')
            if method == 'click':
                page.click(first)
            else:
                page.keyboard.press('Tab')
            page.keyboard.type('Ada')
            if method == 'click':
                page.click(submit)
            else:
                page.keyboard.press('Enter')
            expect(page.locator('.member')).to_have_count(i + 1)
    expect(page.locator('.member')).to_have_count(30)
    clicks = count(page)
    print(method, 'clic', clicks)
    if method == 'click':
        assert clicks == 61
    if method == 'paste':
        assert clicks == 2
    if method == 'keyboard':
        assert clicks == 1
    # Invio può generare un evento click sintetico sul pulsante predefinito.
    page.reload()
    expect(page.locator('.member')).to_have_count(30)
    layout(page)
    visible = page.locator('#roster tr').evaluate_all("""rows => rows.filter(r => {
        const rect = r.getBoundingClientRect()
        const area = r.closest('.gridScroll').getBoundingClientRect()
        return rect.top >= area.top && rect.bottom <= Math.min(innerHeight, area.bottom)
    }).length""")
    print('Righe intere', visible)
    assert visible >= 8
    register(page)
    page.click('#find')
    page.keyboard.type('Test30')
    page.click('.member:visible')
    page.click('[name=first]')
    page.fill('[name=first]', 'Anna')
    page.click('#submit')
    expect(page.locator('#find')).to_have_value('Test30')
    expect(page.locator('.member:visible')).to_have_count(1)
    expect(page.locator('.member:visible')).to_contain_text('Anna')
    print('Correzione con filtro', count(page))
    assert count(page) == 4
    if method == 'paste':
        common_hours(page)


def common_hours(page):
    page.fill('#find', '')
    before = count(page)
    page.click('tr[data-person="1"] [data-site="4"]')
    page.click('#submit')
    page.wait_for_selector('#quick')
    page.wait_for_selector('.gridSave', state='hidden')
    print('Escludi CTO', count(page) - before)
    assert count(page) - before == 2
    before = count(page)
    page.click('a[href="#3/personale/regole"]')
    page.click('[name=hours]')
    page.keyboard.type('38')
    page.click('#submit')
    page.wait_for_selector('#quick')
    page.wait_for_selector('.gridSave', state='hidden')
    print('Orario comune', count(page) - before)
    assert count(page) - before == 3
    expect(page.locator('[data-hours][placeholder="38"]')).to_have_count(30)
    expect(page.locator('[data-site="4"][data-state="1"]')).to_have_count(1)
    page.check('#all')
    page.locator('[data-title="1"]').first.check()
    page.click('#submit')
    page.wait_for_selector('#quick')
    page.wait_for_selector('.gridSave', state='hidden')
    page.reload()
    expect(page.locator('[data-title="1"]:checked')).to_have_count(30)


if __name__ == '__main__':
    with sync_playwright() as driver:
        b = driver.chromium.launch(executable_path='/usr/bin/chromium')
        for method in ['paste', 'click', 'keyboard']:
            page = b.new_page(viewport={'width': 1212, 'height': 799},
                              permissions=['clipboard-read', 'clipboard-write'])
            page.set_default_timeout(6500)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            measure(page, sys.argv[1], method)
            assert not errors, errors[:2]
            page.close()
        b.close()
