"""TM-014. Tutti i dati sono fittizi, in profili temporanei."""
import json
import sys
from playwright.sync_api import sync_playwright, expect

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8782/'


def test(context):
    page = context.new_page()
    page.set_default_timeout(4000)
    page.goto(url + 'backup.html')
    field = page.locator('#draft')
    click = page.click
    answers = []

    def respond(dialog):
        if answers.pop(0):
            dialog.accept()
        else:
            dialog.dismiss()

    page.on('dialog', respond)

    def write(value):
        field.fill(value)
        expect(page.locator('#status')).to_contain_text('Salvata')

    def attempt(accept=True):
        answers.extend([True, accept])
        click('#use')
        expect(page.locator('#diff')).to_be_visible()
        click('#use')

    def preview(kind):
        click('#list')
        page.locator('#copies button').filter(has_text=kind).click()
        assert field.is_disabled()
        assert page.evaluate('document.body.scrollWidth <= innerWidth')

    write('uno\n<test>')
    click('#pin')
    with page.expect_download() as download:
        click('#export')
    path = download.value.path()
    write('due')
    preview('Manuale')
    click('#compare')
    assert '<test>' in page.inner_text('#diff')
    click('#back')
    expect(field).to_have_value('due')
    page.set_input_files('#file', path)
    attempt(False)
    click('#back')
    expect(field).to_have_value('due')
    click('summary')
    click('#fail')
    preview('Manuale')
    attempt()
    expect(page.locator('#notice')).to_contain_text('annullato')
    click('#back')
    page.reload()
    expect(field).to_have_value('due')
    page.set_input_files('#file', path)
    attempt()
    expect(field).to_have_value('uno\n<test>')
    preview('Prima del ripristino')
    attempt()
    expect(field).to_have_value('due')
    click('[data-id=b]')
    expect(field).to_be_enabled()
    page.set_input_files('#file', path)
    expect(page.locator('#feedback')).to_contain_text('altro reparto')
    click('[data-id=a]')
    expect(field).to_be_enabled()
    bad = json.loads(path.read_text())
    bad['text'] = 'alterazione'
    page.set_input_files('#file', {
        'name': 'bad.json', 'mimeType': 'application/json',
        'buffer': json.dumps(bad).encode()
    })
    expect(page.locator('#feedback')).to_contain_text('non valido')
    preview('Manuale')
    other = context.new_page()
    other.goto(url + 'backup.html')
    other.fill('#draft', 'altra scheda')
    expect(other.locator('#status')).to_contain_text('Salvata')
    attempt()
    expect(page.locator('#notice')).to_contain_text('Ricarica')
    page.reload()
    expect(field).to_have_value('altra scheda')
    assert not answers


def migration(context):
    page = context.new_page()
    page.goto(url + 'README.md')
    # Preparare un archivio v1 e ottenere la migrazione all'apertura.
    page.evaluate("""() => new Promise(resolve => {
      const req = indexedDB.open('TurniMano-demo', 1)
      req.onupgradeneeded = () => {
        req.result.createObjectStore('drafts', {keyPath:'id'})
          .put({ id:'a', rev:1, text:'v1', time:1 })
      }
      req.onsuccess = () => {req.result.close(); resolve()}
    })""")
    page.goto(url + 'backup.html')
    expect(page.locator('#draft')).to_have_value('v1')
    page.click('#list')
    expect(page.locator('#copies')).to_contain_text('Versione 0.1')
    counts = page.evaluate("""async () => {
      const {rotate, historyFor} = await import('./database/history.js')
      const {openArchive} = await import('./database/drafts.js')
      const db = await openArchive()
      const tx = db.transaction('copies', 'readwrite')
      for (let month = 0; month < 15; month++) {
        const time = new Date(2025, month, 5).getTime()
        rotate(tx.objectStore('copies'), { id:'a', time, rev:month+1 })
      }
      const rows = await historyFor(db, 'a')
      return ['Giornaliera','Settimanale','Mensile'].map(kind =>
        rows.filter(row => row.kind === kind).length)
    }""")
    assert counts == [7, 4, 12], counts


with sync_playwright() as driver:
    engine = sys.argv[2] if len(sys.argv) > 2 else 'chromium'
    options = {'executable_path': '/usr/bin/chromium'} if engine == 'chromium' else {}
    browser = getattr(driver, engine).launch(**options)
    migration(browser.new_context())
    print('Migrazione e rotazione OK')
    for width in (360, 1280):
        test(browser.new_context(viewport={'width': width, 'height': 820}))
        print(width, 'OK')
    browser.close()
