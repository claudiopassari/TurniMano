import { personal } from '../database/personal.js'
import { account } from '../database/account.js'
import { trial } from '../database/registry.js'
import {
  clean, uniqueCode, staff, savePeople, fullName, sameName
} from '../database/people.js'
import { suggestions } from '../database/qualifications.js'
import { escape as esc } from './common.js'
import { value, input, period, dates, actions, onSave } from './fields.js'
import { conditions, bindConditions, readConditions } from './conditions.js'

function details(unit, p) {
  const saved = unit.profiles || []
  const current = saved.find(r => r.id === p.profile)
  const options = [...saved.filter(r => r.active), ...suggestions(unit)]
    .map(r => `<option value="${esc(r.name)}"></option>`)
  const profile = `<label>Qualifica (facoltativa)
    <input name="profile" value="${esc(current?.name || '')}"
      placeholder="Scegli o scrivi" list="jobTitles" maxlength="80"
      aria-describedby="qualificationHint">
    <datalist id="jobTitles">${options.join('')}</datalist>
    <small role="status" id="qualificationHint"></small>
  </label>`
  return `<section>
    <div class="pair">
      ${input('Nome', 'first', p.first, 'required maxlength="80"')}
      ${input('Cognome', 'last', p.last, 'required maxlength="80"')}
      ${input('Sigla in calendario', 'code', p.code, 'maxlength="12"')}
      ${profile}
    </div>
    <label id="homonym" class="tick" hidden>
      <input type="checkbox" name="confirmName">
      Ho verificato l’omonimia. È una persona diversa.</label>
    <details id="contacts"><summary>Recapiti, profilo e foto</summary>
      <label class="tick"><input name="mine" type="checkbox" ${trial ? 'disabled' : ''}
        ${p.mine ? 'checked' : ''}>Collega al mio profilo demo</label>
      <div class="pair">
        ${input('Titolo', 'title', p.title, 'maxlength="30"')}
        ${input('Matricola', 'serial', p.serial, 'maxlength="40"')}
        ${input('Email', 'email', p.email, 'type="email" maxlength="160"')}
        ${input('Telefono', 'phone', p.phone, 'type="tel" maxlength="40"')}
      </div>
      <small>Nessun invito inviato nella demo. Il telefono rimane nella scheda.</small>
      <label class="tick"><input type="checkbox" name="consent"
        ${p.consent ? 'checked' : ''}>Consenso alla condivisione del numero
        con i colleghi</label>
      <label class="tick"><input type="checkbox" name="shareEmail"
        ${p.shareEmail ? 'checked' : ''}>Consenso alla condivisione dell’email con i colleghi</label>
      <label>Foto facoltativa (JPG o PNG, massimo 5 MB)
        <input type="file" id="photo" accept="image/jpeg,image/png"></label>
      <div class="line">
        <img id="avatar" alt="Anteprima foto" class="portrait"
          ${p.photo ? `src="${p.photo}"` : 'hidden'}>
        <button id="clearPhoto" type="button" class="plain">Rimuovi foto</button>
      </div>
      <small role="status" id="photoStatus"></small>
    </details>
  </section>`
}

function historyEntry(unit, revision) {
  const date = new Date(revision.date).toLocaleString('it-IT')
  const name = revision.profileName || 'Qualifica da completare'
  const interval = row => [row.start || 'Inizio libero', row.end || 'in corso']
    .join(' – ')
  const hours = revision.terms.map(t => {
    const time = t.hours ? t.hours + ' ore' : 'Orario comune'
    return [interval(t), time, t.mode].join(' · ')
  })
  const rules = revision.rules.map(r => {
    const task = unit.tasks?.find(t => t.id === r.task)
    return [interval(r), task?.name || r.type, r.name, r.value]
      .filter(Boolean).join(' · ')
  })
  const lines = [name, interval(revision), ...hours, ...rules]
  return `<p>${date} · ${esc(revision.author)}
    ${lines.map(text => `<small>${esc(text)}</small>`).join('')}</p>`
}

function importId(p) {
  if (trial) return [1, 2, 3].includes(p.id) ? p.id : 0
  return !p.id || p.mine ? account : 0
}

export function personForm(unit, person) {
  const p = person || { rules: [], terms: [] }
  const history = (p.history || []).slice().reverse()
    .map(r => historyEntry(unit, r))
  return `<form id="person" autocomplete="off">
    ${importId(p) ? '<button type="button" class="light" id="importProfile">Importa profilo</button>' : ''}
    ${details(unit, p)}
    <details id="participation"><summary>Partecipazione ai turni
      ${p.start || p.end ? `<small>${esc(p.start || 'Inizio libero')} –
        ${esc(p.end || 'senza scadenza')}</small>` : ''}
    </summary>
      <p>Lascia le date vuote se la partecipazione è continuativa.
        Per uscire dall’organico indica l’ultimo giorno.</p>
      ${period(p, false)}
    </details>
    ${conditions(unit, p)}
    ${history.length ? `<details><summary>Storico modifiche operative</summary>
      ${history.join('')}</details>` : ''}
    ${actions(unit, 'Salva scheda')}
  </form>`
}

// Ricodifica solo i pixel in una piccola immagine, senza metadati.
async function thumbnail(file) {
  if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 5000000) {
    throw Error('Scegli una foto JPG o PNG entro 5 MB.')
  }
  const img = new Image()
  const url = URL.createObjectURL(file)
  try {
    img.src = url
    await img.decode()
    const size = Math.min(img.naturalWidth, img.naturalHeight)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 144
    const x = (img.naturalWidth - size) / 2
    const y = (img.naturalHeight - size) / 2
    canvas.getContext('2d').drawImage(img, x, y, size, size, 0, 0, 144, 144)
    return canvas.toDataURL('image/jpeg', .85)
  } finally { URL.revokeObjectURL(url) }
}

export function photoControl(form) {
  const file = form.querySelector('#photo')
  const preview = form.querySelector('#avatar')
  const clear = form.querySelector('#clearPhoto')
  const status = form.querySelector('#photoStatus')
  clear.hidden = preview.hidden
  clear.onclick = () => {
    file.value = ''
    preview.removeAttribute('src')
    clear.hidden = preview.hidden = true
    status.textContent = ''
  }
  file.onchange = async () => {
    if (!file.files[0]) return
    const save = form.querySelector('#submit')
    file.disabled = save.disabled = clear.disabled = true
    try {
      preview.src = await thumbnail(file.files[0])
      clear.hidden = preview.hidden = false
      status.textContent = 'Anteprima pronta.'
    } catch (error) {
      status.textContent = error.message
      file.value = ''
    } finally { file.disabled = save.disabled = clear.disabled = false }
  }
  return () => preview.hidden ? '' : preview.src
}

export function bindPerson(form, unit, person) {
  const others = staff(unit).filter(p => p.id !== person?.id)
  const fields = form.elements
  const get = k => clean(value(form, k))
  const identity = () => ({ first: get('first'), last: get('last') })
  const photo = photoControl(form)
  const check = form.querySelector('#homonym')
  let custom = Boolean(person)
  fields.code.oninput = () => { custom = Boolean(get('code')) }
  const refresh = () => {
    const data = identity()
    if (!custom) fields.code.value = uniqueCode(data.first, data.last, others)
    fields.confirmName.checked = false
    check.hidden = !others.some(p => sameName(data, p))
  }
  fields.first.oninput = fields.last.oninput = refresh
  refresh()
  const importer = form.querySelector('#importProfile')
  if (importer) importer.onclick = () => {
    const data = personal(importId(person || {}))
    data.serial = data.serials[unit.entity]
    for (const field of ['first', 'last', 'serial', 'phone', 'email']) {
      if (data[field]) fields[field].value = data[field]
    }
    if (data.photo) {
      const avatar = form.querySelector('#avatar')
      avatar.src = data.photo
      avatar.hidden = form.querySelector('#clearPhoto').hidden = false
    }
    if (!trial && !others.some(p => p.mine)) fields.mine.checked = true
    if (data.email && data.email !== person?.email) fields.shareEmail.checked = false
    if (data.phone && data.phone !== person?.phone) fields.consent.checked = false
    refresh()
    form.querySelector('#contacts').open = true
    form.querySelector('#photoStatus').textContent = 'Dati importati. Verifica e salva la scheda.'
  }
  const original = person || { terms: [] }
  bindConditions(form, unit, original)
  onSave(form, unit, () => {
    const { first, last } = identity()
    const record = {
      id: person?.id, first, last, photo: photo(),
      code: get('code') || uniqueCode(first, last, others),
      title: get('title'),
      serial: get('serial'), email: get('email').toLowerCase(),
      phone: get('phone'), consent: Boolean(get('phone')) && fields.consent.checked,
      shareEmail: Boolean(get('email')) && fields.shareEmail.checked,
      mine: fields.mine.checked, ...dates(form.querySelector('#participation')),
      ...readConditions(form, original)
    }
    const confirmed = fields.confirmName.checked ||
      (person && fullName(record) === fullName(person))
    return savePeople(unit.id, [{
      person: record, confirmed, qualification: get('profile')
    }])
  })
}
