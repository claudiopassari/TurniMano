import { account } from '../database/account.js'
import { personalHome, signIn } from './accounts.js'
import { summary } from './guide.js'
import { unit, registry } from '../database/registry.js'
import { wards } from '../database/demo.js'
import { link, row, icon, panel, escape as esc } from './common.js'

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
  if (!page || page === 'accesso') return signIn()
  const [title, intro, action, next] = Object.hasOwn(stages, page) ? stages[page] : stages.accesso
  const other = !page || page === 'accesso'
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
      ${title === 'Accedi' ?
        '<a class="tryLink" href="?demo=20">Prova reparto demo</a>' : ''}
      <div class="line">${other}</div>
    </div>
  </main>`
}

export function portal(page, members) {
  const back = link('reparti', 'I miei reparti', 'arrow-left')
  const item = id => {
    const data = unit(id) ? summary(unit(id)) : wards[id]
    const hasPeople = unit(id)?.staff?.length
    const page = hasPeople ? '/calendario/0/desiderata' : '/oggi'
    return row(data[0], data.slice(1).join(' · '), 'hospital', id + page)
  }
  if (page === 'inviti') {
    return back + '<h1>Unisciti a un reparto</h1>' +
      (members.has(2) ? item(2) : panel('Invito di prova',
        '<p>Traumatologia · Pini · Medico</p>' +
        '<button data-add="2">Accetta invito demo</button>'))
  }
  if (!account && page === 'profilo') {
    return back + '<h1>Profilo</h1>' + panel('Andrea Villa',
      '<p>Account dimostrativo · Preferenze in progettazione</p>' +
      link('accesso', 'Esci dalla demo', 'log-out'))
  }
  const ids = registry?.units.map(item => item.id) || []
  const local = ids.map(id => `<div class="localUnit">
    ${item(id)}
    <button class="removeUnit" data-delete="${id}"
      aria-label="Elimina reparto ${esc(unit(id).name)}">Elimina reparto</button>
    </div>`).join('')
  if (account) return personalHome(page, local)
  return `<div class="label">Area personale</div>
    <h1>I miei reparti</h1><p>Seleziona il reparto in cui lavorare.</p>
    <a class="tryWard" href="?demo=20">
      <i>${icon('calendar-days')}</i>
      <span>Prova reparto demo<small>Chirurgia della Mano · 20 medici<br>
        40 desiderata · Gennaio 2027</small></span>${icon('arrow-right')}
    </a>
    <div id="removalStatus" role="status"></div>
    ${ids.length ? panel('In questo browser', local) : ''}
    ${panel('Reparti di esempio', Array.from(members, item).join(''))}
    <div class="line">
      ${link('crea', 'Crea reparto', 'plus', 'primary')}
      ${link('inviti', members.has(2) ? 'Invito accettato' : 'Unisciti · 1 invito',
        'mail')}
    </div><p>I reparti creati restano in questo browser. I backup 0.2 coprono solo le note.</p>
    <p>${registry ? '' : 'Archivio locale non disponibile. Ricarica per riprovare.'}</p>`
}
