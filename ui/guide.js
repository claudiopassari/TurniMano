import { profiles } from "./profiles.js"
import { entity, siteNames } from '../database/registry.js'
import { escape as esc, link, panel, row } from './common.js'

const stages = [
  ['Reparto e sedi', 'settings', 'Modifica i dati salvati.'],
  ['Qualifiche', 'users', 'Definisci le figure professionali del reparto.'],
  ['Personale', 'users', 'Inserisci i collaboratori e le loro competenze.'],
  ['Attività', 'stethoscope', 'Indica le attività per ciascun presidio.'],
  ['Orari e fabbisogni', 'clock', 'Definisci fasce e presenze minime.'],
  ['Regole', 'list-checks', 'Imposta i riposi e i vincoli di assegnazione.'],
  ['Verifica', 'shield-check', 'Controlla i dati prima di generare i turni.']
]

export function summary(item) {
  const name = item.name + (item.code ? ' · ' + item.code : '')
  return [esc(name), esc(siteNames(item)), esc(item.role)]
}

export function overview(item) {
  const step = item.step
  const roles = item.profiles?.filter(p => p.active).length || 0
  const people = item.staff?.length || 0
  const done = Number(roles > 0) + Number(people > 0)
  const counts = [roles === 1 ? "1 attiva" : roles + " attive",
    people === 1 ? "1 scheda" : people + " schede"]
  const route = item.id + '/guida/'
  return `<section class="next">
    <div class="label">Salvato su questo dispositivo</div>
    <h2>${summary(item)[0]}</h2>
    <p>${esc(entity(item.entity).name)} · ${summary(item)[1]}</p>
    ${link('modifica/' + item.id, 'Modifica reparto', 'settings')}
  </section>` + panel('Configura il reparto', `
    <progress max="6" value="${done}" aria-label="Configurazione"></progress>
    <p>${done} di 6 sezioni avviate · Puoi completarle in più momenti.</p>
    ${link(route + step, 'Riprendi · ' + stages[step][0], 'arrow-right', 'primary')}
    ${stages.slice(1).map(([name, icon], i) =>
      row(name, counts[i] || "Anteprima", icon, route + (i+1))).join('')}`)
}

export function guide(item, step) {
  if (step === 1) return profiles(item)
  const [name, , intro] = stages[step]
  const { activity, hours, minimum } = item.config
  const route = item.id + '/guida/'
  const back = item.id + '/oggi'
  let example = ''
  if (step === 3) example = item.tasks?.map(t => t.name).join(" · ") || activity || ""
  if (hours && step === 4) example = hours + ' · Minimo ' + minimum
  if (step === 6) example = 'Generazione in progettazione.'
  return `<div class="label">Configurazione · ${step} di 6 · Anteprima</div>
    <h1>${name}</h1>
    ${step === 3 ? link(item.id + "/personale/regole", "Configura abilitazioni", "users") : ""}
    ${panel(intro, `<strong>${esc(example)}</strong>
      <p>Modulo in progettazione. Puoi riprendere la guida da qui.</p>
      <div class="line">
        ${link(step === 1 ? back : route + (step-1), 'Indietro', 'arrow-left')}
        ${step < 6 ? link(route + (step+1), 'Avanti', 'arrow-right', 'primary') : ''}
      </div>`)}
    ${link(back, 'Torna alla dashboard', 'house')}`
}
