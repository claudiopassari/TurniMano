import { escape as esc } from './common.js'
import { active, fullName } from '../database/people.js'

export function colleagues(unit) {
  const people = unit.staff.filter(p => !p.mine && active(p))
    .sort((a,b) => fullName(a).localeCompare(fullName(b), 'it'))
  return '<div class="colleagues">' + people.map(p => {
    const phone = p.consent && p.phone
    const email = p.shareEmail && p.email
    const tel = phone ? `<a href="tel:${phone.replace(/[^+0-9]/g, '')}">${esc(phone)}</a>` : ''
    const mail = email ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : ''
    return `<section class="colleague"><strong>${esc(fullName(p))}</strong>
      ${tel}${mail}${phone || email ? '' : '<small>Nessun recapito condiviso</small>'}</section>`
  }).join('') + '</div>'
}
