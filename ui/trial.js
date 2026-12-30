import { account, home } from '../database/account.js'
import { doctor, selectRole } from './role.js'
import { resetTrial, trialSize } from '../database/registry.js'
import { escape as esc, icon } from './common.js'

export function trialHeader(item) {
  return `<header class="trial"><div>
    <a class="brand" href="#3/calendario" aria-label="Calendario della demo">
      <b aria-hidden="true"></b>
      <span>${esc(item.name)}<small>Demo · Pini e CTO</small></span>
    </a>
    <div class="roles" role="group" aria-label="Ruolo demo">
      <button data-role="medico" aria-pressed="${doctor}">Medico</button>
      <button data-role="responsabile" aria-pressed="${!doctor}">Responsabile</button>
    </div>
    <button id="restart" class="light">Ripristina</button>
    <a href="${home}" class="exitTrial">Esci ${icon('log-out')}</a>
  </div></header>`
}

export function bindTrial(root, render) {
  for (const role of root.querySelectorAll('[data-role]')) {
    role.onclick = () => {
      if (role.getAttribute('aria-pressed') === 'true') return
      selectRole(role.dataset.role)
      const path = location.hash
      if (!doctor && path.endsWith('/me')) {
        history.replaceState(null, '', path.slice(0, -3))
      }
      render()
      root.querySelector('[data-role][aria-pressed=true]').focus()
    }
  }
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
        selectRole(account > 1 ? 'medico' : 'responsabile')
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
