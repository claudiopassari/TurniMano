import { doctor } from './role.js'
import { format, dateAt, icon, link } from './common.js'
import { dateKey } from './planning.js'
import { review } from '../database/review.js'

export function calendarTabs(id, day, view) {
  const base = id + '/calendario/' + day
  const tab = (path, label) => link(base + path, label, '',
    view === path ? 'current' : '')
  return `<div class="tabs calendarTabs">
    ${tab('/desiderata', 'Desiderata')}
    ${doctor ? '' : tab('', 'Reparto')}
    ${tab('/me', 'I miei turni')}</div>`
}

// Calendario personale e di reparto condividono le date civili locali.
export function monthGrid(day, path, cell, legend, footer = '') {
  const date = dateAt(day)
  const first = day - date.getDate() + 1
  const pad = (dateAt(first).getDay() + 6) % 7
  let cells = '<div></div>'.repeat(pad)
  let n = first
  while (dateAt(n).getMonth() === date.getMonth()) {
    cells += cell(n, n - first + 1)
    n++
  }
  const month = format(day, { month: 'long', year: 'numeric' })
  const arrow = (offset, direction, label) =>
    `<a aria-label="${label}" href="#${path(offset)}">
       ${icon('chevron-' + direction)}</a>`
  return `<section class="month"><div class="line">
    ${arrow(first - 1, 'left', 'Mese precedente')}
    ${footer ? `<button class="light" aria-haspopup="dialog" id="chooseMonth">${month} ▾</button>` : `<h2>${month}</h2>`}${arrow(n, 'right', 'Mese successivo')}</div>
    <div class="days">
    ${'LMMGVSD'.split('').map(d => '<b>' + d + '</b>').join('')}
    ${cells}</div>${legend}${footer}</section>`
}

export function marker(unit, offset) {
  const { rows, conflicts, missingData } = review(unit, dateKey(offset))
  if (!rows.length) return null
  const pending = rows.filter(r => r.status === 'pending').length
  const state = conflicts.length ? 'risk' : pending ? 'waiting' : 'done'
  const note = conflicts.length ? 'conflitto' :
    missingData ? 'copertura da verificare' : pending ? 'da valutare' : 'valutate'
  const symbol = conflicts.length ? '!' : missingData ? '?' : pending ? '' : '✓'
  return {
    label: `, ${rows.length} desiderata, ${note}`,
    badge: `<span class="badge ${state}">${symbol}${rows.length}</span>`
  }
}
