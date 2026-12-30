import { personal } from '../database/personal.js'
import { preferences, bindPreferences } from './preferences.js'
import { escape as esc } from './common.js'
import { account } from '../database/account.js'
import { people } from '../database/demo.js'
import { icon, link, panel } from './common.js'

const preference = 'turnimano.compact.' + account

export function badge(id, compact = false) {
  const { first, last, photo } = personal(id)
  const name = esc(first + ' ' + last)
  const avatar = photo ? `<img class="portrait" src="${photo}" alt="">`
    : `<b>${esc(first[0] + last[0])}</b>`
  return `${avatar}<span>${name}
    <small>${id === 1 ? 'Responsabile' : 'Medico'}${compact ? '' : ' · Chirurgia della Mano'}</small></span>`
}

export function signIn() {
  const choices = people.slice(0, 3).map((_, i) =>
    `<button class="identity" data-account="${i+1}" aria-pressed="${!i}">
      ${badge(i+1)}${icon('check')}</button>`).join('')
  return `<main class="welcome">
    <div class="scene">
      <div class="label">Quorum</div>
      <h2>I turni del tuo reparto,<br>in un solo posto.</h2>
      <img src="ui/ospedale.svg" alt="">
    </div>
    <div class="entry signIn">
      <h1>Accedi alla demo</h1>
      <p>Accesso simulato, senza credenziali.</p>
      <div class="roles" role="group" aria-label="Metodo di accesso">
        <button data-method="google" aria-pressed="true">Google</button>
        <button data-method="email" aria-pressed="false">Email</button>
      </div>
      <h2>Scegli un profilo</h2>
      ${choices}
      <a class="primary" id="enter" href="?account=1#reparti">Entra con Google</a>
    </div></main>`
}

export function bindAccount(main) {
  const enter = main.querySelector('#enter')
  if (enter) main.onclick = event => {
    const button = event.target.closest('button')
    if (!button) return
    const method = button.dataset.method
    const selector = method ? '[data-method]' : '[data-account]'
    for (const option of main.querySelectorAll(selector)) {
      option.setAttribute('aria-pressed', String(option === button))
    }
    if (method) enter.textContent = method === 'email' ? 'Entra con email' : 'Entra con Google'
    else enter.href = '?account=' + button.dataset.account + '#reparti'
  }
  if (main.querySelector('#personal')) bindPreferences(main.querySelector('#personal'))
  const compact = main.querySelector('#compact')
  if (compact) {
    compact.checked = localStorage.getItem(preference) === '1'
    compact.onchange = () => localStorage.setItem(preference, compact.checked ? '1' : '0')
  }
}

export function personalHome(page, local) {
  if (page === 'profilo') return preferences()
  const demo = `<a class="tryWard" href="?demo=30&account=${account}#entra">
    <i>${icon('calendar-days')}</i><span>Chirurgia della Mano
    <small>Pini · CTO · 30 medici · ${account === 1 ? 'Responsabile' : 'Medico'} · Demo</small>
    </span>${icon('arrow-right')}</a>`
  const own = (account === 1 ? demo : '') + local
  return `<div class="myUnits ${localStorage.getItem(preference) === '1' ? 'compact' : ''}">
    <a class="identity" href="#profilo">${badge(account)}${icon('settings')}</a>
    <div class="line"><h1>I miei reparti</h1>
      ${link('crea', 'Crea reparto', 'plus', 'primary')}</div>
    <div id="removalStatus" role="status"></div>
    ${account !== 1 ? panel('Partecipo come medico', demo) : ''}
    ${panel('Creati da me', own || '<small>Non hai ancora creato reparti.</small>')}
    <div class="line"><small>Solo dati fittizi · Salvati nel browser</small>
      <a href="./">Cambia account</a></div>
  </div>`
}
