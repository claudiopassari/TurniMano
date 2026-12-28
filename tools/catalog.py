"""Genera il catalogo locale dalle due fonti ufficiali, senza recapiti."""
import csv
import json
import sys
from pathlib import Path

source, places = map(Path, sys.argv[1:])
with places.open(encoding='latin1', newline='') as stream:
    locations = {r[4]: r for r in csv.reader(stream, delimiter=';') if r}

# Corrispondenze provinciali per i codici sardi più recenti del CSV.
sardinia = dict(zip(range(112, 120), [
    'Sassari', 'Gallura Nord-Est Sardegna', 'Nuoro', 'Oristano',
    'Ogliastra', 'Medio Campidano', 'Cagliari', 'Sulcis Iglesiente'
]))
result = []
for item in json.loads(source.read_text()):
    if item['Ente_in_liquidazione']:
        continue
    location = locations.get(item['Codice_comune_ISTAT'])
    if not location:
        province = sardinia[int(item['Codice_comune_ISTAT'][:3])]
    result.append(dict(
        id=item['Codice_IPA'],
        name=item['Denominazione_ente'],
        tax=item['Codice_fiscale_ente'],
        region=location[10] if location else 'Sardegna',
        province=location[11] if location else province,
        city=location[6] if location else ''
    ))

for key in ('id', 'tax'):
    values = {row[key] for row in result}
    assert len(values) == len(result) and all(values)
print(len(result), 'enti')
Path('database/enti.json').write_text(
    json.dumps(result, indent=2, ensure_ascii=False) + '\n'
)
