import { trial } from '../database/registry.js'
import { staff, fullName } from '../database/people.js'
import { escape as esc, icon, link } from './common.js'

// Lo stesso selettore funziona anche senza una scheda già collegata.
export function doctorPicker(unit) {
  if (trial) return ''
  const me = staff(unit).find(p => p.mine)
  if (!staff(unit).length) return `<section>Aggiungi prima i medici del reparto.
    ${link(unit.id + '/personale', 'Apri Personale', 'users')}</section>`
  const name = me ? esc(fullName(me)) : 'Scegli il tuo nome'
  return `<button type="button" class="profileButton" aria-haspopup="dialog"
      data-profile="${me?.id || ''}">
    ${icon('user-round')}<span>${name}</span>
    <strong>${me ? 'Cambia medico' : 'Scegli'}</strong>
  </button>`
}

function choices(unit) {
  const people = [...staff(unit)].sort((a, b) =>
    fullName(a).localeCompare(fullName(b), 'it'))
  return people.map(p =>
    `<button type="button" data-doctor="${p.id}" aria-pressed="${!!p.mine}">
      ${icon('user-round')}<b>${esc(p.code)}</b><span>${esc(fullName(p))}</span>
    </button>`).join('')
}

export function bindPicker(main, unit, onPick) {
  const open = main.querySelector('[data-profile]')
  if (!open) return
  open.onclick = () => {
    const dialog = document.createElement('dialog')
    dialog.className = 'chooseDoctor'
    dialog.setAttribute('aria-labelledby', 'chooseTitle')
    dialog.innerHTML = `<div class="line">
        <h2 id="chooseTitle">Scegli medico</h2>
        <button type="button" class="light" autofocus>Chiudi</button>
      </div>
      <div role="alert"></div>
      <div class="doctorGrid">${choices(unit)}</div>`
    main.append(dialog)
    dialog.onclose = () => dialog.remove()
    dialog.onclick = async e => {
      const button = e.target.closest('button')
      if (!button) return
      const id = Number(button.dataset.doctor)
      if (!id || id === Number(open.dataset.profile)) return dialog.close()
      dialog.inert = true
      try {
        await onPick(id)
        if (dialog.isConnected) dialog.close()
        document.querySelector('[data-profile]')?.focus({ preventScroll: true })
      } catch (issue) {
        dialog.inert = false
        dialog.querySelector('[role=alert]').textContent = issue.message
      }
    }
    dialog.showModal()
  }
}
