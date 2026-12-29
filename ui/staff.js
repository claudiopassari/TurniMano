import { staff, fullName } from '../database/people.js'
import { escape as esc, link } from './common.js'
import { directory, bindDirectory } from './directory.js'
import { matrix, bindMatrix } from './matrix.js'
import { personForm, bindPerson } from './person.js'
import { settings, bindSettings } from './conditions.js'
import { importForm, bindImport } from './import.js'

export function personnel(unit, path) {
  const back = link(unit.id + '/personale', 'Personale', 'arrow-left')
  const page = (title, body) => `<main class="portal editor">
    ${back}<h1>${title}</h1>${body}</main>`
  if (path === 'griglia') {
    return staff(unit).length ? matrix(unit)
      : `<section><p>Aggiungi la prima persona per configurare la griglia.</p>
         ${back}</section>`
  }
  if (path === 'regole') return page('Orari e abilitazioni', settings(unit))
  if (path === 'importa') return page('Importa Excel', importForm(unit))
  if (path === 'nuovo') return page('Aggiungi persona', personForm(unit))
  const p = staff(unit).find(p => p.id === Number(path))
  if (p) return page(esc(fullName(p)), personForm(unit, p))
  if (path) return page('Scheda non disponibile', back)
  return directory(unit)
}

export function bindStaff(main, unit, path) {
  const form = main.querySelector('form')
  if (main.querySelector('#directory')) bindDirectory(main, unit.id)
  if (form?.id === 'matrix') bindMatrix(form, unit)
  if (form?.id === 'settings') bindSettings(form, unit)
  if (form?.id === 'excel') bindImport(form, unit)
  if (form?.id === 'person') {
    bindPerson(form, unit, staff(unit).find(p => p.id === Number(path)))
  }
}
