import { bindMonths } from './months.js'
import { personal } from '../database/personal.js'
import { applyTheme } from './preferences.js'
import { account } from '../database/account.js'
import { bindAccount } from './accounts.js'
import { doctor, personalPath, selectRole } from './role.js'
import { trialHeader, bindTrial, trialError } from './trial.js'
import { bindPicker } from './doctor-picker.js'
import { chooseProfile } from '../database/review.js'
import { bindWishes, resetBrush } from './wishes.js'
import { bindRequests } from './requests.js'
import { bindActivities } from './activities.js'
import { bindPlanning } from './planning.js'
import { bindRemoval } from './removal.js'
import { bindStaff } from "./staff.js"
import { bindProfiles } from "./profiles.js"
import { connect, unit, remember, registry, trial } from '../database/registry.js'
import { form, bindForm } from './create.js'
import { summary } from './guide.js'
import { wards, sections, people } from '../database/demo.js'
import { icon, link, escape as esc } from './common.js'
import { login, portal } from './access.js'
import { ward } from './ward.js'

const root = document.querySelector('#app')
const members = new Set([0, 1])
const portalPages = ['reparti', 'inviti', 'crea', 'profilo']
const wardPages = [...Object.keys(sections), 'avvisi', 'richieste', 'altro']

function header(id, signed) {
  if (trial) return trialHeader(unit(3))
  const home = signed ? 'reparti' : 'accesso'
  const logo = link(home, '<b aria-hidden="true"></b>TurniMano', '', 'brand')
  let tools = '<small>Demo · v0.14.0</small>'
  if (signed) {
    const p = account && personal()
    const name = p ? esc(p.first + ' ' + p.last) : people[0]
    tools = link('profilo', name, 'user-round', 'account')
  }
  if (id !== null) {
    const me = unit(id)?.staff?.find(p => p.mine)
    if (me) {
      const label = esc(me.first + ' ' + me.last)
      tools = link(id + '/personale/' + me.id, '<span>' + label + '</span>',
        'user-round', 'account')
    }
    const [name, site, role] = unit(id) ? summary(unit(id)) : wards[id]
    tools = link('reparti',
      `<span>${name}<small>${site} · ${role}</small></span>`,
      'hospital', 'switch') +
      (unit(id) ? '' : `<a href="#${id}/avvisi" aria-label="Avvisi">
        ${icon('bell')}</a>`) + tools
  }
  return `<header><div>${logo}${tools}</div></header>`
}

// Gli indirizzi sconosciuti non entrano mai nel markup.
function render() {
  let path = location.hash.slice(1)
  if (trial) {
    // All'interno della prova non si creano né eliminano altri reparti.
    if (!unit(3)) {
      root.innerHTML = trialError()
      return
    }
    const pages = ['calendario', 'personale', 'attivita',
      'richieste', 'impostazioni', 'guida', 'oggi']
    const [target, view] = path.split('/')
    if (target !== '3' || !pages.includes(view)) path = '3/calendario/0'
  }
  if (doctor) {
    path = personalPath(path)
    if (location.hash !== '#' + path) history.replaceState(null, '', '#' + path)
  }
  const [route, page, day, filter] = path.split('/')
  const id = Number(route)
  let view
  const item = unit(id)
  if (item && page === "guida" && Number(day) === 2) {
    location.replace("#" + id + "/personale")
    return
  }
  const edit = route === 'modifica' ? unit(Number(page)) : null
  const creating = route === 'crea' || edit
  if (creating) {
    const body = registry ? form(edit)
      : '<h1>Archivio non disponibile</h1><p>Ricarica la pagina per riprovare.</p>'
    view = header(null, true) + '<main class="portal">' + body + '</main>'
  } else if (item && page === 'guida') {
    view = header(id, true) + ward(page, id, day, filter)
  } else if (route && (members.has(id) || item) && wardPages.includes(page)) {
    view = header(id, true) + ward(page, id, day, filter)
  } else if (portalPages.includes(route)) {
    view = header(null, true) + '<main class="portal">'
      + portal(route, members) + '</main>'
  } else {
    view = header(null, false) + login(route)
  }
  root.innerHTML = '<a class="skip" href="#main">Vai al contenuto</a>' + view
  const main = root.querySelector('main')
  if (trial) {
    bindTrial(root, render)
    bindMonths(main, item, render)
  }
  else bindAccount(main)
  if (route === 'reparti') bindRemoval(main, render)
  if (creating && registry) bindForm(edit)
  if (main.querySelector("#profiles")) bindProfiles(item)
  const step = page === "personale" ? 2 : Number(day)
  if (item && ["guida", "personale"].includes(page) && Number.isInteger(step)
    && step > 1 && step < 7 && step !== item.step) {
    remember(id, step).catch(() => {
      main.insertAdjacentHTML('afterbegin',
        '<p role="alert">Posizione non salvata. Ricarica la pagina.</p>')
    })
  }
  main.id = 'main'
  main.tabIndex = -1
  root.querySelector('.skip').onclick = event => {
    event.preventDefault()
    main.focus()
  }
  document.title = root.querySelector('h1').textContent + ' · TurniMano'
  if (location.hash) main.focus({ preventScroll: true })
  window.scrollTo(0, 0)
  if (item && page === 'richieste') bindRequests(main, item, render)
  if (item && page === 'attivita') bindActivities(main, item)
  if (main.querySelector('#wishBoard')) bindWishes(main, item, render)
  else {
    resetBrush()
    if (item && page === 'calendario') {
      bindPlanning(main, item, render)
      if (trial) bindPicker(main, item, async person => {
        await chooseProfile(id, person)
        if (main.isConnected) render()
      })
    }
  }
  if (item && ['personale', 'oggi'].includes(page)) bindStaff(main, item, day)
}

root.onclick = event => {
  root.querySelector('#directory')?.onLeave?.(event)
  if (event.defaultPrevented) return
  const button = event.target.closest('[data-add]')
  if (!button) return
  const id = Number(button.dataset.add)
  members.add(id)
  location.hash = id + '/oggi'
}
async function start() {
  applyTheme()
  try {
    await connect()
    if (trial && account && location.hash === '#entra') {
      selectRole(account === 1 ? 'responsabile' : 'medico')
      if (!unit(3)?.staff.some(p => p.mine && p.id === account)) {
        await chooseProfile(3, account)
      }
      history.replaceState(null, '', '#3/calendario/0')
    }
  } catch {
    if (trial && account) {
      root.innerHTML = trialError()
      return
    }
    // Il percorso dimostrativo resta disponibile senza IndexedDB.
  }
  window.addEventListener('hashchange', render)
  render()
}
start()
