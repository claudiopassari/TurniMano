import { escape as esc, link } from './common.js'

export const value = (root, name) =>
  root.querySelector(`[name="${name}"]`).value.trim()

export function input(label, name, data = '', options = '') {
  return `<label>${esc(label)}
    <input name="${name}" value="${esc(data)}" ${options}></label>`
}

export function select(label, name, choices, current = '') {
  const options = choices.map(choice => {
    const [id, text] = Array.isArray(choice) ? choice : [choice, choice]
    const selected = String(id) === String(current) ? 'selected' : ''
    return `<option value="${esc(id)}" ${selected}>${esc(text)}</option>`
  })
  return `<label>${esc(label)}<select name="${name}">
    ${options.join('')}</select></label>`
}

export function period(data, required = true) {
  return `<div class="pair">
    ${input('Dal', 'start', data.start, 'type="date"' + (required ? ' required' : ''))}
    ${input('Al (facoltativo)', 'end', data.end, 'type="date"')}
  </div>`
}

export function dates(row) {
  return { start: value(row, 'start'), end: value(row, 'end') }
}

export function actions(unit, text) {
  return `<p role="alert" id="error" tabindex="-1"></p>
    <div class="line">
      ${link(unit.id + '/personale', 'Annulla')}
      <button id="submit" type="submit">${text}</button>
    </div>`
}

export function onSave(form, unit, save, target = 'personale') {
  const error = form.querySelector('#error')
  const submit = form.querySelector('#submit')
  form.addEventListener('invalid', event => {
    // Rendi raggiungibile il campo anche dentro sezioni chiuse.
    let parent = event.target.closest('details')
    while (parent) {
      parent.open = true
      parent = parent.parentElement.closest('details')
    }
  }, true)
  form.onsubmit = async event => {
    event.preventDefault()
    if (submit.disabled) return
    submit.disabled = true
    try {
      await save()
      if (form.isConnected) location.replace('#' + unit.id + '/' + target)
    } catch (issue) {
      error.textContent = issue.message
      error.focus()
      submit.disabled = false
    }
  }
}

export function addGroup(id, text) {
  return `<button type="button" class="light" id="${id}">+ ${text}</button>`
}

export const remove = `<button type="button" data-remove
  class="plain">Rimuovi</button>`

export function groupControls(form, id, container, render) {
  const list = form.querySelector(container)
  const button = form.querySelector(id)
  list.onclick = e => {
    if (!e.target.matches('[data-remove]')) return
    e.target.closest('fieldset').remove()
    button.focus()
  }
  button.onclick = () => {
    // Completa il campo richiesto prima di aprire un altro gruppo.
    const empty = list.querySelector(':required:invalid')
    if (empty) {
      const section = empty.closest('details')
      if (section) section.open = true
      empty.focus()
      empty.reportValidity()
      return
    }
    list.insertAdjacentHTML('beforeend', render())
    list.lastElementChild.querySelector('input, select').focus()
  }
}
