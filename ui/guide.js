import { profiles } from "./profiles.js"
import { entity, siteNames, trial } from '../database/registry.js'
import { escape as esc, link, panel, row } from './common.js'

const stages = [
  ['Reparto e sedi', 'settings', 'Modifica i dati salvati.'],
  // L'indice 1 resta riservato ai vecchi collegamenti alle qualifiche.
  null,
  ['Personale', 'users', 'Inserisci i collaboratori e le loro competenze.'],
  ['Attività', 'stethoscope', 'Indica le attività per ciascun presidio.'],
  ['Orari e fabbisogni', 'clock', 'Definisci fasce e presenze minime.'],
  ['Regole', 'list-checks', 'Imposta i riposi e i vincoli di assegnazione.'],
  ['Verifica', 'shield-check', 'Controlla i dati prima di generare i turni.']
]

export function summary(item) {
  const name = item.name + (item.code ? ' · ' + item.code : '')
  const role = item.role === 'Amministratore'
    ? 'Delegato del reparto' : 'Responsabile del reparto'
  return [esc(name), esc(siteNames(item)), role]
}

export function overview(item) {
  const id = item.id
  const n = item.profiles?.filter(p => p.active).length || 0
  return `<section class="next">
    <h2>${summary(item)[0]}</h2>
    <p>${esc(entity(item.entity).name)} · ${summary(item)[1]}</p>
    ${trial ? '' : link('modifica/' + id, 'Modifica reparto', 'settings')}
  </section>` + panel('Organizzazione', `
    ${row('Attività', 'Sedi, orari e fabbisogni', 'stethoscope', id + '/attivita')}
    ${row('Richieste', 'Visibilità e convalida', 'clipboard-list', id + '/richieste/regole')}
    ${row('Qualifiche', n + ' attive', 'users', id + '/guida/1')}
    ${row('Orari e abilitazioni', 'Regole comuni del reparto',
      'clock', id + '/personale/regole')}`) +
    (trial ? '' : link(id + '/archivio', 'Collaudo backup delle note', 'archive'))
}

export function guide(item, step) {
  if (step === 1) return profiles(item)
  if (step === 2) return '<h1>Configurazione</h1>' + overview(item)
  const [name, , intro] = stages[step]
  const { activity, hours, minimum } = item.config
  const route = item.id + '/guida/'
  const back = item.id + '/oggi'
  let example = ''
  if (step === 3) example = item.tasks?.map(t => t.name).join(" · ") || activity || ""
  if (hours && step === 4) example = hours + ' · Minimo ' + minimum
  if (step === 6) example = 'Generazione in progettazione.'
  return `<div class="label">Configurazione · ${step - 1} di 5 · Anteprima</div>
    <h1>${name}</h1>
    ${step === 3 ? link(item.id + "/personale/regole", "Configura abilitazioni", "users") : ""}
    ${panel(intro, `<strong>${esc(example)}</strong>
      <p>Modulo in progettazione. Puoi riprendere la guida da qui.</p>
      <div class="line">
        ${link(route + (step-1), 'Indietro', 'arrow-left')}
        ${step < 6 ? link(route + (step+1), 'Avanti', 'arrow-right', 'primary') : ''}
      </div>`)}
    ${link(back, 'Torna al personale', 'house')}`
}
