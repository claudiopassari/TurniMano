import { labels } from '../database/timeline.js'
import { dayNumber, dayString } from '../database/agenda.js'
import { today } from '../database/registry.js'
import { doctor } from './role.js'
import { escape as esc, format } from './common.js'

export function bindTimeline(main, unit) {
  const button = main.querySelector('#timeline')
  if (!button) return
  button.onclick = () => {
    const month = button.dataset.key
    const list = unit.timeline[month]
    const me = unit.staff.find(p => p.mine)
    const dialog = document.createElement('dialog')
    dialog.className = 'timeline'
    dialog.setAttribute('aria-labelledby', 'historyTitle')
    const options = list.map((v, i) => {
      const repeat = i && list[i - 1].stage === v.stage
      const title = repeat && v.stage === labels.length - 1 ? 'Variazione' : labels[v.stage]
      const revision = v.revision ? ' · Rev. ' + v.revision : ''
      return `<option value="${i}">${v.stage} · ${title}${v.sourceStage ? ' · ' + v.sourceStage : ''}${revision}</option>`
    })
    dialog.innerHTML = `<div class="line"><h2 id="historyTitle">${button.textContent}</h2>
      <button class="light" autofocus>Chiudi</button></div>
      <small>Sola lettura · ${doctor ? 'I miei dati' : 'Reparto'} · Simulazione</small>
      <label>Fase e versione<select>${options.join('')}</select></label>
      <div class="historyBody"></div>`
    const select = dialog.querySelector('select')
    const body = dialog.querySelector('.historyBody')
    const first = dayNumber(month + '-01')
    const offset = first - dayNumber(today())
    function show(date) {
      const version = list[select.selectedIndex]
      const visible = r => !doctor || r.person === me?.id
      const rows = version.rows.filter(visible)
      const previous = list[select.selectedIndex - 1]
      const before = previous?.rows.filter(visible) || []
      const changed = new Set()
      if (version.revision && previous?.stage === version.stage) {
        const dates = new Set([...before, ...rows].map(r => r.day))
        for (const d of dates) {
          const snapshot = items => JSON.stringify(items.filter(r => r.day === d))
          if (snapshot(before) !== snapshot(rows)) changed.add(d)
        }
      }
      const day = date || [...changed][0] || rows.find(r => r.alert)?.day || rows[0]?.day || month + '-01'
      const pad = (new Date(first * 86400000).getUTCDay() + 6) % 7
      let cells = '<span></span>'.repeat(pad)
      for (let n = first; dayString(n).startsWith(month); n++) {
        const d = dayString(n)
        const items = rows.filter(r => r.day === d)
        const risk = items.some(r => r.alert)
        const tag = changed.has(d) ? 'Modifica' : risk ? 'Conflitto' : items.length + ' voci'
        cells += `<button data-history-day="${d}" aria-pressed="${d === day}"
          aria-label="${n - first + 1} · ${tag}">${n - first + 1}
          <b>${changed.has(d) ? 'Δ' : risk ? '!' : items.length ? '•' : ''}</b></button>`
      }
      const details = rows.filter(r => r.day === day).map(r =>
        `<p><strong>${esc(r.name)}</strong> · ${esc(r.text)}
          ${r.alert ? '<b> · Conflitto</b>' : ''}
          <small>${r.kind === 'wish' ? 'Desiderata' :
            r.kind === 'direzione' ? 'Direzione' : 'Reparto'}</small></p>`)
      body.innerHTML = `<small>${version.demo ? 'Ricostruzione dimostrativa' :
        version.revision ? 'Versione salvata' : 'Situazione iniziale'} · • Dati · ! Conflitto
          ${changed.size ? '· Δ Modifica' : ''}</small>
        <div class="pastDays">${[...'LMMGVSD'].map(d => '<b>'+d+'</b>').join('')}${cells}</div>
        <div aria-live="polite"><h3>${format(offset + dayNumber(day) - first)}</h3>
        ${details.join('') || 'Nessuna voce per questa data.'}
        ${changed.has(day) ? '<h3>Versione precedente</h3>' +
          (before.filter(r => r.day === day).map(r =>
            '<p>' + esc(r.name) + ' · ' + esc(r.text) + '</p>').join('') || 'Nessuna voce') : ''}
        </div>`
    }
    select.selectedIndex = list.length - 1
    select.onchange = () => show()
    body.onclick = event => {
      const day = event.target.closest('[data-history-day]')?.dataset.historyDay
      if (!day) return
      show(day)
      body.querySelector('[aria-pressed=true]').focus({ preventScroll: true })
    }
    dialog.querySelector('button').onclick = () => dialog.close()
    dialog.onclose = () => dialog.remove()
    main.append(dialog)
    show()
    dialog.showModal()
  }
}
