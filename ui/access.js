import { wards, setup } from '../database/demo.js'
import { link, row, icon, panel } from './common.js'

const stages = {
  accesso: ['Accedi', 'Usa il profilo di prova per esplorare i reparti.',
    'Entra nella demo', 'reparti'],
  registrati: ['Registrati', 'Simula la creazione di un account di prova.',
    'Simula registrazione', 'verifica'],
  verifica: ['Verifica email', 'Nella demo la conferma è simulata.',
    'Conferma indirizzo demo', 'reparti'],
  recupero: ['Recupera accesso', 'Prova il recupero senza inviare email.',
    'Simula recupero', 'verifica']
}

export function login(page) {
  const [title, intro, action, next] = Object.hasOwn(stages, page) ? stages[page] : stages.accesso
  const other = page === 'accesso'
    ? link('registrati', 'Registrati') + link('recupero', 'Recupera accesso')
    : link('accesso', 'Torna all’accesso', 'arrow-left')
  return `<main class="welcome">
    <div class="scene">
      <div class="label">Chirurgia della Mano</div>
      <h2>I turni del tuo reparto,<br>in un solo posto.</h2>
      <img src="ui/ospedale.svg" alt="">
    </div>
    <div class="entry">
      <h1>${title}</h1><p>${intro}</p>
      <div class="identity"><b>AV</b>
        <span>Andrea Villa<small>Medico · Profilo demo</small></span>
      </div>
      ${link(next, action + icon('arrow-right'), '', 'primary')}
      <div class="line">${other}</div>
    </div>
  </main>`
}

export function portal(page, step, members) {
  const back = link('reparti', 'I miei reparti', 'arrow-left')
  const item = id => row(wards[id][0], wards[id].slice(1).join(' · '),
    'hospital', id + '/oggi')
  if (page === 'crea') {
    const [name, detail] = setup[step]
    const last = step === setup.length - 1
    return back + '<h1>Crea reparto</h1>' + panel(name, `
      <progress value="${step+1}" max="7"></progress>
      <p>Anteprima guidata · Passaggio ${step+1} di 7</p>
      <strong>${detail}</strong><div class="line">
        ${step ? link('crea/' + (step-1), 'Indietro') : ''}
        ${last ? '<button data-add="3">Crea reparto demo</button>'
          : link('crea/' + (step+1), 'Avanti', 'arrow-right', 'primary')}
      </div>`)
  }
  if (page === 'inviti') {
    return back + '<h1>Unisciti a un reparto</h1>' +
      (members.has(2) ? item(2) : panel('Invito di prova',
        '<p>Traumatologia · Pini · Medico</p>' +
        '<button data-add="2">Accetta invito demo</button>'))
  }
  if (page === 'profilo') {
    return back + '<h1>Profilo</h1>' + panel('Andrea Villa',
      '<p>Account dimostrativo · Preferenze in progettazione</p>' +
      link('accesso', 'Esci dalla demo', 'log-out'))
  }
  return `<div class="label">Area personale</div>
    <h1>I miei reparti</h1><p>Seleziona il reparto in cui lavorare.</p>
    <section>${Array.from(members, item).join('')}</section>
    <div class="line">
      ${members.has(3) ? '' : link('crea', 'Crea reparto', 'plus', 'primary')}
      ${link('inviti', members.has(2) ? 'Invito accettato' : 'Unisciti · 1 invito',
        'mail')}
    </div><p>Le scelte demo si azzerano ricaricando la pagina.</p>`
}
