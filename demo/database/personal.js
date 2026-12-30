import { account } from './account.js'
import { people } from './demo.js'
import { ensure, key } from './registry.js'

const storageKey = id => 'turnimano.profile.' + id

export function personal(id = account) {
  const [first, last] = people[id - 1].split(' ')
  let saved
  try { saved = JSON.parse(localStorage.getItem(storageKey(id))) } catch {}
  const data = { first, last, phone: '', email: '', serials: {}, theme: 'auto', ...saved }
  if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(data.photo || '')) data.photo = ''
  return data
}

export function savePersonal(data) {
  ensure(data.first && data.last, 'Compila nome e cognome.')
  ensure(!data.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email), 'Email non valida.')
  for (const serial of Object.values(data.serials)) {
    ensure(!serial || key(serial), 'La matricola deve contenere lettere o numeri.')
  }
  try {
    localStorage.setItem(storageKey(account), JSON.stringify(data))
  } catch {
    throw Error('Salvataggio non riuscito. Controlla lo spazio nel browser.')
  }
}
