import { trial, trialSize } from '../database/registry.js'

// Preferenza della singola scheda demo, senza effetti sui reparti locali.
const key = 'turnimano.demo.role.' + trialSize
export let doctor = trial && sessionStorage.getItem(key) === 'medico'

export function selectRole(value) {
  doctor = value === 'medico'
  sessionStorage.setItem(key, value)
}

export function personalPath(path) {
  const [, page, offset, view] = path.split('/')
  if (page === 'richieste' && offset === 'mie') return path
  const day = page === 'calendario' && /^-?\d{1,6}$/.test(offset) ? offset : 0
  return '3/calendario/' + day + (view === 'desiderata' ? '/desiderata' : '/me')
}
