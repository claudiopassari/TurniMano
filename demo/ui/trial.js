import { account, home } from '../database/account.js'
import { badge } from './accounts.js'
import { doctor } from './role.js'
import { resetTrial, trialSize } from '../database/registry.js'
import { escape as esc, icon } from './common.js'

export function trialHeader(item) {
  return `<header class="trial"><div>
    <a class="brand" href="#3/calendario" aria-label="Calendario di Quorum">
      <b aria-hidden="true"></b>
      <span>${esc(item.name)}<small>Quorum · Demo 0.20.0 · Pini e CTO</small></span>
    </a>
    <div class="identity signedProfile" data-profile="${account || 1}">
      ${badge(account || 1, true)}
    </div>
    ${doctor ? '' : '<button id="restart" class="light">Ripristina</button>'}
    <button id="switchAccount" aria-haspopup="dialog">Cambia account</button>
    <a href="${home}" class="exitTrial">Esci ${icon('log-out')}</a>
  </div></header>`
}

export function bindTrial(root, page, day, filter) {
  const key = 'turnimano.calendar.' + trialSize
  if (page === 'calendario') {
    sessionStorage.setItem(key, /^-?\d{1,6}$/.test(day) ? day : '0')
  }
  root.querySelector('#switchAccount').onclick = () => {
    const dialog = document.createElement('dialog')
    dialog.className = 'accountMenu'
    dialog.setAttribute('aria-labelledby', 'switchTitle')
    const board = root.querySelector('#wishBoard')
    const offset = Number(board?.dataset.offset ?? sessionStorage.getItem(key)) || 0
    const base = '3/calendario/' + offset
    const links = [1, 2, 3].filter(id => id !== (account || 1)).map(id => {
      const view = board || (page === 'calendario' && filter === 'desiderata')
        ? '/desiderata' : id === 1 ? '' : '/me'
      const path = page === 'richieste'
        ? '3/richieste/' + (id === 1 ? 'reparto' : 'mie') : base + view
      return `<a data-account="${id}" class="identity"
        href="?demo=${trialSize}&account=${id}#${path}">${badge(id)}</a>`
    })
    dialog.innerHTML = `<div class="line"><h2 id="switchTitle">Cambia account</h2>
      <button class="light">Chiudi</button></div>${links.join('')}`
    root.append(dialog)
    dialog.onclose = () => dialog.remove()
    dialog.querySelector('button').onclick = () => dialog.close()
    dialog.showModal()
  }
  if (doctor) return
  const button = root.querySelector('#restart')
  button.onclick = () => {
    const dialog = document.createElement('dialog')
    dialog.setAttribute('aria-labelledby', 'resetTitle')
    dialog.innerHTML = `<h2 id="resetTitle">Ripristinare la demo?</h2>
      <p>Perderai le modifiche di prova su questo browser.
        Ritroverai i ${trialSize} medici e i dati iniziali della prova.
        Gli altri reparti resteranno invariati.</p>
      <div role="alert"></div>
      <div class="line"><button class="light" autofocus>Annulla</button>
      <button class="danger">Ripristina demo</button></div>`
    root.append(dialog)
    dialog.onclose = () => dialog.remove()
    dialog.querySelector('.light').onclick = () => dialog.close()
    dialog.querySelector('.danger').onclick = async () => {
      dialog.inert = true
      try {
        await resetTrial()
        // Ricrea anche i filtri temporanei e le selezioni della griglia.
        history.replaceState(null, '', location.search + (account ? '#entra' : ''))
        location.reload()
      } catch (issue) {
        dialog.inert = false
        dialog.querySelector('[role=alert]').textContent = issue.message
      }
    }
    dialog.showModal()
  }
}

export function trialError() {
  return `<main class="portal"><h1>Demo non disponibile</h1>
    <p>Controlla la connessione e il salvataggio dei dati nel browser.</p>
    <a href="?demo=${trialSize}${account ? '&account=' + account + '#entra' : ''}" class="primary">Riprova</a>
    <a href="${home}">Torna ai miei reparti</a></main>`
}
