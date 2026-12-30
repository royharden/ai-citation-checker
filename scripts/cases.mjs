// Independent labels for the North Basin holdout. Columns:
// metric, proposed value, bulletin, field log, expected decision.
export default [
  ['Pump starts', 8, 8, 8, 'supported'],
  ['Night shifts', 4, 4, null, 'supported'],
  ['Truck arrivals', 17, 17, 19, 'conflict'],
  ['Site visits', 3, 2, 3, 'conflict'],
  ['Safety drills', 2, 0, 0, 'contradicted'],
  ['Gate cycles', 21, null, 20, 'contradicted'],
  ['Boat trips', 0, null, null, 'unknown'],
  ['Valve repairs', 5, null, 5, 'supported'],
  ['Samples', 25, 25, 25, 'supported'],
  ['Open tickets', 7, 7, 6, 'conflict'],
  ['Sensor faults', 0, 0, 0, 'supported'],
  ['Lab batches', 6, 5, 6, 'conflict']
];
