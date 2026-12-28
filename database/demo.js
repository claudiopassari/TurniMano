// Dati fittizi della singola pagina. Nessun accesso alle bozze locali.
export const wards = [
  ['Chirurgia della Mano', 'Pini · CTO', 'Amministratore'],
  ['Ortopedia', 'CTO', 'Medico'],
  ['Traumatologia', 'Pini', 'Medico'],
  ['Chirurgia Demo', 'Pini', 'Amministratore']
]

export const sections = {
  oggi: ['Dashboard', 'house'],
  calendario: ['Calendario', 'calendar-days'],
  personale: ['Personale', 'users'],
  attivita: ['Attività', 'stethoscope'],
  assenze: ['Assenze', 'calendar-off'],
  desiderata: ['Desiderata', 'heart'],
  scambi: ['Scambi', 'arrow-left-right'],
  statistiche: ['Statistiche', 'chart-column'],
  archivio: ['Archivio', 'archive'],
  impostazioni: ['Impostazioni', 'settings']
}

export const requests = ['assenze', 'desiderata', 'scambi']
export const people = ['Andrea Villa', 'Marta Riva', 'Luca Conti']
export const activities = ['Ambulatorio', 'Sala operatoria', 'Pronto soccorso']

// Giorni relativi a oggi, per evitare una demo con date scadute.
export function shifts(id) {
  if (id === 3) return []
  const site = wards[id][1].split(' · ')[0]
  return [
    [0, '08:00 – 14:00', activities[0], site, people[0]],
    [0, '14:00 – 20:00', activities[1], site, people[1]],
    [0, '20:00 – 08:00', activities[2], id ? site : 'CTO', people[2]],
    [1, '08:00 – 14:00', activities[1], site, people[0]],
    [2, '14:00 – 20:00', activities[2], site, people[0]],
    [3, '08:00 – 14:00', activities[0], site, people[1]]
  ]
}

export const setup = [
  ['Reparto e sedi', 'Chirurgia Demo · Pini'],
  ['Qualifiche', 'Medico chirurgo'],
  ['Personale', 'Solo amministratore. Organico da completare.'],
  ['Attività', 'Ambulatorio'],
  ['Orari e fabbisogni', '08:00 – 14:00 · Un medico'],
  ['Regole', 'Solo medici abilitati'],
  ['Verifica', 'Manca il personale. Generazione turni sospesa.']
]
