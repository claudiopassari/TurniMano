// Solo identità fittizie. L'URL conserva il contesto navigando tra i due archivi.
const query = new URLSearchParams(globalThis.location?.search)
const id = Number(query.get('account'))
export const account = [1, 2, 3].includes(id) ? id : 0
export const home = account ? '?account=' + account + '#reparti' : './#reparti'
