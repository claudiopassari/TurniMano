import { today } from '../database/registry.js'

// Il markup riceve solo etichette interne e dati di esempio.
export function icon(name) {
  return `<svg aria-hidden="true" width="21" height="21">
    <use href="ui/icons.svg#${name}"></use></svg>`
}

export function link(path, label, symbol, style = '') {
  return `<a class="${style}" href="#${path}">
    ${symbol ? icon(symbol) : ''}${label}</a>`
}

export function row(title, detail, symbol, path) {
  const text = `<span>${title}<small>${detail}</small></span>`
  const body = `<i>${icon(symbol)}</i>${text}`
  if (!path) return `<div class="row">${body}</div>`
  return link(path, body + icon('chevron-right'), '', 'row')
}

export function panel(title, body) {
  return `<section><h2>${title}</h2>${body}</section>`
}

export function dateAt(offset = 0) {
  const now = new Date(today() + 'T12:00:00')
  now.setHours(12, 0, 0, 0)
  now.setDate(now.getDate() + offset)
  return now
}

export function format(offset, options = { dateStyle: 'full' }) {
  return dateAt(offset).toLocaleDateString('it-IT', options)
}

// Tutti i valori variabili sono inseriti soltanto in testo o attributi quotati.
export function escape(text) {
  return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}
