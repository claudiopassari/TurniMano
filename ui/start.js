import { wards, sections } from '../database/demo.js'
import { icon, link } from './common.js'
import { login, portal } from './access.js'
import { ward } from './ward.js'

const root = document.querySelector('#app')
const members = new Set([0, 1])
const portalPages = ['reparti', 'inviti', 'crea', 'profilo']
const wardPages = [...Object.keys(sections), 'avvisi', 'richieste', 'altro']

function header(id, signed) {
  const home = signed ? 'reparti' : 'accesso'
  const logo = link(home, '<b aria-hidden="true"></b>TurniMano', '', 'brand')
  let tools = '<small>Demo · v0.3</small>'
  if (signed) tools = link('profilo', 'Profilo', 'user-round')
  if (id !== null) {
    const [name, site, role] = wards[id]
    tools = link('reparti',
      `<span>${name}<small>${site} · ${role}</small></span>`,
      'hospital', 'switch') +
      `<a href="#${id}/avvisi" aria-label="Avvisi">${icon('bell')}</a>` + tools
  }
  return `<header><div>${logo}${tools}</div></header>`
}

// Gli indirizzi sconosciuti non entrano mai nel markup.
function render() {
  const [route, page, day, filter] = location.hash.slice(1).split('/')
  const id = Number(route)
  let view
  if (route && members.has(id) && wardPages.includes(page)) {
    view = header(id, true) + ward(page, id, day, filter)
  } else if (portalPages.includes(route)) {
    const step = Number(page) || 0
    const safe = Number.isInteger(step) && step >= 0 && step < 7
    view = header(null, true) + '<main class="portal">'
      + portal(route, safe ? step : 0, members) + '</main>'
  } else {
    view = header(null, false) + login(route)
  }
  root.innerHTML = '<a class="skip" href="#main">Vai al contenuto</a>' + view
  const main = root.querySelector('main')
  main.id = 'main'
  main.tabIndex = -1
  root.querySelector('.skip').onclick = event => {
    event.preventDefault()
    main.focus()
  }
  document.title = root.querySelector('h1').textContent + ' · TurniMano'
  if (location.hash) main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

root.onclick = event => {
  const button = event.target.closest('[data-add]')
  if (!button) return
  const id = Number(button.dataset.add)
  members.add(id)
  location.hash = id + '/oggi'
}
window.addEventListener('hashchange', render)
render()
