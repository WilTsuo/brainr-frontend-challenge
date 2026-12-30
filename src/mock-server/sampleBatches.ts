import type { Db } from './db';

// Batches in different stages, so the overview of a poultry customer does not start empty.
const samples = [
  { batchNumber: 'L-101', birdCount: 4000, averageWeight: 2.5, result: 'APPROVED', netWeight: 7200 },
  { batchNumber: 'L-102', birdCount: 3000, averageWeight: 2.2, result: 'APPROVED' },
  { batchNumber: 'L-103', birdCount: 1500, averageWeight: 2.8, result: 'REJECTED' },
  { batchNumber: 'L-104', birdCount: 5200, averageWeight: 2.4 },
  { batchNumber: 'L-105' },
] as const;

const createdAt = '2026-01-05T08:00:00.000Z';
const date = '2026-01-05';

export function addSampleBatches(db: Db): void {
  samples.forEach((sample, index) => {
    const { batchNumber } = sample;
    const id = `SAMPLE-${index + 1}`;
    const customFields = { batchNumber };

    db.productionOrders.push({ id, productCode: 'PRD-A', quantity: 100, productionDate: date, createdAt, customFields });
    if ('birdCount' in sample) {
      const { birdCount, averageWeight } = sample;
      db.birdReceptions.push({ id, batchNumber, data: { birdCount, averageWeight }, createdAt });
    }
    if ('result' in sample) {
      const { result } = sample;
      db.qualityInspections.push({ id, productCode: 'PRD-A', result, inspectionDate: date, createdAt, customFields });
    }
    if ('netWeight' in sample) {
      db.dispatches.push({ id, batchNumber, data: { netWeight: sample.netWeight }, createdAt });
    }
  });
}
