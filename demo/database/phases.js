// Lo zero rappresenta un mese ancora da aprire.
export const stages = ['Da programmare', 'Desiderata e coordinamento',
  'Attesa Direzione', 'Turni ricevuti', 'Riconciliazione',
  'Assegnazioni interne', 'Pubblicato']
export const published = stages.length - 1
export const received = 3

// Le due versioni precedenti restano consultabili nella stessa fase.
export function mergeCollection(u) {
  if (u.cycleVersion >= 2) return
  const convert = n => n > 1 ? n - 1 : n
  for (const month of Object.keys(u.phases)) {
    u.phases[month] = convert(u.phases[month])
  }
  for (const versions of Object.values(u.timeline || {})) {
    for (const v of versions) {
      if (v.stage === 1) v.sourceStage = 'Richieste iniziali'
      if (v.stage === 2) v.sourceStage = 'Accordi'
      v.stage = convert(v.stage)
    }
  }
  u.cycleVersion = 2
}
