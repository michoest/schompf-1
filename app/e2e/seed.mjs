// Beispieldaten für die Oberflächen-Tests: klein, aber mit allem, was die Abläufe brauchen.
import { newId, now } from '../../api/src/db/index.js';
import { saveDish } from '../../api/src/repo/dishes.js';
import { saveMeal } from '../../api/src/repo/meals.js';
import { createPerson, createPairingCode, pairDevice } from '../../api/src/repo/auth.js';
import { todayLocal } from '../../api/src/domain/dates.js';

function insert(db, table, row) {
  const cols = Object.keys(row);
  db.prepare(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(c => '@' + c).join(',')})`).run(row);
  return row.id;
}

/** Füllt eine leere Datenbank und meldet ein Gerät an; liefert dessen Token. */
export function seed(db) {
  db.prepare("INSERT INTO settings (key, value) VALUES ('shoppingWeekdays', '[3,6]')").run();
  for (const [id, name, sort, time, optional] of [
    ['breakfast', 'Frühstück', 0, '07:30', 0], ['lunch', 'Mittagessen', 1, '12:00', 0],
    ['snack-afternoon', 'Snack', 2, '15:30', 1], ['dinner', 'Abendessen', 3, '18:00', 0],
  ]) insert(db, 'meal_slots', { id, name, sort, time, optional });

  const markt = insert(db, 'stores', { id: newId(), name: 'Markt', color: '#16A34A', sort: 0 });
  const we = insert(db, 'stores', { id: newId(), name: 'We', color: '#EF4444', sort: 1 });
  const muese = insert(db, 'store_sections', { id: newId(), store_id: markt, name: 'Müsetand', sort: 0 });
  const metzger = insert(db, 'store_sections', { id: newId(), store_id: markt, name: 'Metzger', sort: 1 });
  const weRest = insert(db, 'store_sections', { id: newId(), store_id: we, name: 'Rest', sort: 0 });
  const kuehl = insert(db, 'storage_locations', { id: newId(), name: 'Kühlschrank', sort: 0 });
  const kammer = insert(db, 'storage_locations', { id: newId(), name: 'Speisekammer', sort: 1 });

  const product = (name, unit, storeId, sectionId, storage, extra = {}) => insert(db, 'products', {
    id: newId(), name, unit, store_id: storeId, section_id: sectionId, storage_location_id: storage,
    created_at: now(), updated_at: now(), ...extra,
  });
  product('Ghetti', 'g', we, weRest, kammer);
  product('Hackleisch', 'g', markt, metzger, kuehl);
  product('Maten', 'g', markt, muese, kuehl);
  product('Salz', 'Stück', we, weRest, kammer, { is_staple: 1 });
  product('Mehl', 'g', we, weRest, kammer, { is_staple: 1 });
  // genug Produkte, dass die Produktliste scrollt
  for (let i = 1; i <= 30; i++) product(`Vorrat ${String(i).padStart(2, '0')}`, 'Stück', i % 2 ? we : markt, i % 2 ? weRest : muese, kammer);

  const nese = saveDish(db, {
    name: 'Ghetti Nese', servings: 2, status: 'active', ingredients: [
      { productName: 'Ghetti', amount: 125, unit: 'g' },
      { productName: 'Hackleisch', amount: 100, unit: 'g' },
      { productName: 'Maten', amount: 200, unit: 'g' },
      { productName: 'Salz', amount: null, unit: 'Stück' },
    ],
  }).dish;
  saveMeal(db, { date: todayLocal(), slotId: 'dinner', kind: 'dish', dishId: nese.id });

  createPerson(db, 'Roßes');
  const { code } = createPairingCode(db, 'Roßes');
  return pairDevice(db, code, 'Oberflächen-Test').token;
}
