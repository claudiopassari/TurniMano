import { account } from '../database/account.js'
// Una bozza per modulo e scheda, isolata dalle revisioni confermate.
// Sopravvive al ricaricamento della scheda e si elimina alla chiusura.
export function draftFor(item) {
  const key = 'TurniMano:modulo:' + (account ? account + ':' : '') + (item?.id || 'nuovo')
  return {
    load() {
      const value = JSON.parse(sessionStorage.getItem(key))
      if (value && value.version === (item?.version || 0)) return value
      return null
    },
    save(values) {
      const data = { ...values, version: item?.version || 0 }
      sessionStorage.setItem(key, JSON.stringify(data))
    },
    clear() {
      sessionStorage.removeItem(key)
    }
  }
}
