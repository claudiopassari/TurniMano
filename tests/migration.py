"""Simula la 0.4 con una sede storica e una mai usata."""
import sys
from playwright.sync_api import sync_playwright, expect

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8790/'

with sync_playwright() as driver:
    browser = driver.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page()
    page.goto(url + '#crea')
    page.wait_for_selector('#query')
    page.evaluate("""async () => {
      const db = await new Promise(resolve => {
        const req = indexedDB.open('TurniMano-reparti')
        req.onsuccess = () => resolve(req.result)
      })
      const entity = 'asstgp'
      const tx = db.transaction('local', 'readwrite')
      tx.objectStore('local').put({
        revision: 1, requests: [], entityRoles: [],
        sites: [{id:1, entity, name:'Pini'}, {id:2, entity, name:'CTO'}],
        units: [{id:3, entity, name:'Mano', role:'Responsabile',
          step:1, config:{}, periods:[
            {site:2, start:'2020-01-01', end:'2021-01-01'}
          ]}]
      }, 'state')
      await new Promise(resolve => tx.oncomplete = resolve)
    }""")
    page.reload()
    page.fill('#query', 'Pini CTO')
    page.click('#entities [role=option]')
    page.click('#save')
    expect(page.locator('#choices button')).to_have_text(['+ CTO'])
    page.fill('#periods input[list]', 'Pini')
    page.click('#save')
    page.fill('#name', 'Secondo reparto')
    page.click('#save')
    page.check('[value="Responsabile"]')
    page.click('#save')
    expect(page.locator('.switch')).to_contain_text('Pini')
    page.goto(url + '#modifica/3')
    expect(page.locator('#periods input[list]')).to_have_value('CTO')
    browser.close()
    print('Migrazione OK')
