import { deleteUnit, unit, entity } from '../database/registry.js'
import { draftFor } from '../database/form-draft.js'
import { escape as esc } from './common.js'

function question(item) {
  const count = item.staff?.length || 0
  const cards = count === 1 ? '1 scheda personale' : count + ' schede personali'
  return `<h2 id="confirmTitle">Eliminare il reparto?</h2>
    <strong>${esc(item.name)}</strong>
    <small>${esc(entity(item.entity).name)}</small>
    <p>Eliminerai da questo browser il reparto, le sue impostazioni
      e ${cards}. L’operazione è definitiva.</p>
    <p>Ente, presidi e altri reparti restano disponibili.</p>
    <p role="alert"></p>
    <div class="line">
      <button type="button" class="light" autofocus>Annulla</button>
      <button type="button" class="danger">Elimina definitivamente</button>
    </div>`
}

export function bindRemoval(main, render) {
  main.onclick = event => {
    const trigger = event.target.closest('[data-delete]')
    if (!trigger) return
    const item = unit(Number(trigger.dataset.delete))
    if (!item) return
    const dialog = document.createElement('dialog')
    dialog.setAttribute('aria-labelledby', 'confirmTitle')
    dialog.innerHTML = question(item)
    main.append(dialog)
    dialog.onclose = () => dialog.remove()
    const cancel = dialog.querySelector('.light')
    const confirm = dialog.querySelector('.danger')
    cancel.onclick = () => dialog.close()
    confirm.onclick = async () => {
      cancel.disabled = confirm.disabled = true
      dialog.oncancel = e => e.preventDefault()
      try {
        await deleteUnit(item.id)
      } catch (error) {
        dialog.querySelector('[role=alert]').textContent = error.message
        cancel.disabled = confirm.disabled = false
        dialog.oncancel = null
        return
      }
      try { draftFor(item).clear() } catch { /* ID non riutilizzabile. */ }
      if (!main.isConnected) return
      dialog.close()
      render()
      document.getElementById('removalStatus').textContent =
        'Reparto eliminato da questo browser · ' + item.name
    }
    dialog.showModal()
  }
}
