import { account } from '../database/account.js'
import { trial } from '../database/registry.js'

// Nel reparto condiviso Villa è responsabile. I reparti creati restano gestionali.
export const doctor = trial && account > 1

export function personalPath(path) {
  const [, page, offset, view] = path.split('/')
  if (page === 'richieste' && offset === 'mie') return path
  const day = page === 'calendario' && /^-?\d{1,6}$/.test(offset) ? offset : 0
  return '3/calendario/' + day + (view === 'desiderata' ? '/desiderata' : '/me')
}
