import { postFields, postList, bindPost } from './posts.js'
import { statuses } from '../database/people.js'
import { openSites } from '../database/schedule.js'
import { saveActivity, pair, saveTravel } from '../database/activities.js'
import { escape as esc, link, icon } from './common.js'
import { input, select, value, onSave } from './fields.js'
import { band, bindBand, readBand, tick, checked } from './bands.js'

function actions(unit) {
  return `<p role="alert" id="error" tabindex="-1"></p>
    <div class="line actions">
      ${link(unit.id + '/attivita', 'Annulla')}
      <button id="submit">Salva</button>
    </div>`
}

function card(unit, task) {
  const sites = openSites(unit).filter(s => task.sites?.includes(s.id))
  const names = sites.map(s => esc(s.name)).join(' · ')
  const count = task.rules?.filter(r => sites.some(s => s.id === r.site)).length || 0
  const label = count === 1 ? '1 fascia' : count + ' fasce'
  return `<a href="#${unit.id}/attivita/${task.id}" class="taskCard">
    <span class="swatch" style="border-color:${task.color || '#86bcb5'}">
      ${esc(task.code || '–')}</span>
    <span>${esc(task.name)}<small>${names || 'Sedi da scegliere'}</small></span>
    <small>${label}</small>${icon('chevron-right')}</a>`
}

function travelForm(unit, sites) {
  const fields = []
  sites.forEach((s, i) => {
    for (const other of sites.slice(i + 1)) {
      const key = pair(s.id, other.id)
      fields.push(input(s.name + ' ↔ ' + other.name, key, unit.travel?.[key],
        'type="number" min="0" max="1440" step="1" placeholder="Minuti"'))
    }
  })
  return `<form id="travel"><section><h2>Trasferimenti</h2>
    <small>Minuti tra presidi, in entrambe le direzioni.
      Lascia vuoto se il tempo è da definire.</small>
    <div class="pair">${fields.join('')}</div>
  </section>${actions(unit)}</form>`
}

function locationPanel(unit, task, site, single) {
  const enabled = task.sites?.includes(site.id) || (!task.sites && single)
  const rules = task.rules?.filter(r => r.site === site.id) || []
  return `<section class="taskSite" data-site-id="${site.id}">
    ${tick('location', site.id, site.name, enabled)}
    <div class="bands" ${enabled ? '' : 'hidden'}>
      ${rules.map(r => band(unit, r)).join('')}
      <button class="light" type="button" data-band>+ Fascia oraria</button>
    </div></section>`
}

function activityForm(unit, task, sites) {
  const profiles = unit.profiles?.filter(p => p.active) || []
  const simple = unit.posts && (!task.id || task.needs)
  const roles = profiles.map(p => select(p.name, 'role-' + p.id,
    statuses, task.defaults?.[p.id]))
  const others = (unit.tasks || []).filter(t => t.id !== task.id)
  const matches = others.map(t => tick('compatible', t.id, t.name,
    unit.compatible?.[pair(task.id, t.id)]))
  return `<form id="activity" class="editor" data-id="${task.id || 0}">
    <section>
      <h2>${task.id ? 'Modifica attività' : 'Nuova attività'}</h2>
      <div class="identityFields">
        ${input('Nome', 'task', task.name, 'required maxlength="80"')}
        ${input('Sigla', 'code', task.code, 'required maxlength="12"')}
        ${input('Colore', 'color', task.color || '#239c87', 'type="color"')}
      </div>
      ${simple ? postFields(unit, task, sites) : `<details>
        <summary>Abilitazioni e affiancamento</summary>
        <div class="pair">${roles.join('')}</div>
        ${tick('explicit', 1, 'Richiedi abilitazione verificata', task.explicit)}
        ${tick('count', 1, 'Conta chi è in affiancamento nel minimo',
          task.countTrainees)}
        <small>Serve un autonomo per l’intera fascia.</small>
      </details>
      ${others.length ? `<details>
        <summary>Attività compatibili nella stessa sede</summary>
        ${matches.join('')}</details>` : ''}
    </section>
    <h2 class="siteHeading">Sedi e fasce</h2>
    ${sites.map(s => locationPanel(unit, task, s, sites.length === 1)).join('')}`}
    ${actions(unit)}</form>`
}

export function activitiesPage(unit, page) {
  const sites = openSites(unit)
  const tasks = unit.tasks || []
  const task = tasks.find(t => t.id === Number(page))
  if (page === 'trasferimenti') return travelForm(unit, sites)
  if (task || page === 'nuova') return activityForm(unit, task || {}, sites)
  if (!sites.length) return link('modifica/' + unit.id, 'Configura un presidio attivo')
  return `<div class="line">
    ${link(unit.id + '/attivita/nuova', 'Nuova attività', 'plus', 'primary')}
    ${sites.length > 1 ? link(unit.id + '/attivita/trasferimenti',
      'Trasferimenti', 'clock') : ''}
    </div>
    ${unit.posts ? postList(unit, tasks, sites) : `<section class="taskList">${tasks.map(t => card(unit, t)).join('')
      || '<small>Qui troverai le attività del reparto e le loro sedi.</small>'}
    </section>`}`
}

function collect(form, unit, old) {
  const sites = checked(form, 'location')
  const ids = openSites(unit).map(s => s.id)
  // Conserva periodi e sedi chiuse, anche dopo una riapertura.
  sites.push(...(old.sites || []).filter(id => !ids.includes(id)))
  const rules = (old.rules || []).filter(r => !ids.includes(r.site))
  let next = old.nextRule || 1
  for (const section of form.querySelectorAll('.taskSite')) {
    const site = Number(section.dataset.siteId)
    if (!sites.includes(site)) {
      rules.push(...(old.rules || []).filter(r => r.site === site))
      continue
    }
    for (const row of section.querySelectorAll('.band')) {
      const id = Number(row.dataset.id) || next++
      const before = old.rules?.find(r => r.id === id)
      rules.push(readBand(row, id, site, before))
    }
  }
  const defaults = { ...old.defaults }
  for (const field of form.querySelectorAll('[name^="role-"]')) {
    defaults[field.name.slice(5)] = field.value
  }
  const task = {
    ...old, sites, defaults, rules, nextRule: next,
    name: value(form, 'task'), code: value(form, 'code').toUpperCase(),
    color: value(form, 'color'), countTrainees: form.elements.count.checked,
    explicit: form.elements.explicit.checked
  }
  return saveActivity(unit.id, task, checked(form, 'compatible'))
}

export function bindActivities(main, unit) {
  const travel = main.querySelector('#travel')
  if (travel) return onSave(travel, unit, () => {
    const data = { ...unit.travel }
    for (const field of travel.querySelectorAll('input')) {
      if (field.value) data[field.name] = Number(field.value)
      else delete data[field.name]
    }
    return saveTravel(unit.id, data)
  }, 'attivita')
  const form = main.querySelector('#activity')
  if (!form) return
  const old = unit.tasks?.find(t => t.id === Number(form.dataset.id)) || {}
  let custom = Boolean(old.code)
  const { task, code } = form.elements
  code.oninput = () => { custom = Boolean(code.value) }
  task.oninput = () => {
    if (custom) return
    const words = task.value.trim().split(/\s+/)
    const abbr = words.length > 1 ? words.map(w => w[0]).join('') : words[0].slice(0, 3)
    code.value = abbr.toUpperCase().slice(0, 12)
  }
  task.oninput()
  if (form.querySelector("#shifts")) return bindPost(form, unit, old)
  for (const box of form.querySelectorAll('.taskSite')) {
    const toggle = box.querySelector('[name=location]')
    const list = box.querySelector('.bands')
    toggle.onchange = () => {
      list.hidden = !toggle.checked
      for (const row of list.querySelectorAll('.band')) row.disabled = list.hidden
    }
    toggle.onchange()
    for (const row of list.querySelectorAll('.band')) bindBand(row)
    list.onclick = e => {
      if (e.target.matches('[data-cut]')) {
        e.target.closest('.pause, .band').remove()
      }
      if (!e.target.matches('[data-band]')) return
      const invalid = list.querySelector('input:invalid')
      if (invalid) {
        const panel = invalid.closest('details')
        if (panel) panel.open = true
        return invalid.reportValidity()
      }
      e.target.insertAdjacentHTML('beforebegin', band(unit))
      const row = e.target.previousElementSibling
      bindBand(row)
      row.querySelector('[name=from]').focus()
    }
  }
  onSave(form, unit, () => collect(form, unit, old), 'attivita')
}
