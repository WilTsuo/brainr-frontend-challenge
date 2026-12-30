import type { Db } from '../db';

// Batches in different stages, so the overview of a poultry customer does not start empty.
const samples = [
  { batchNumber: 'L-101', birdCount: 4000, averageWeight: 2.5, result: 'APPROVED', netWeight: 7200 },
  { batchNumber: 'L-102', birdCount: 3000, averageWeight: 2.2, result: 'APPROVED' },
  { batchNumber: 'L-103', birdCount: 1500, averageWeight: 2.8, result: 'REJECTED' },
  { batchNumber: 'L-104', birdCount: 5200, averageWeight: 2.4 },
  { batchNumber: 'L-105' },
] as const;

const date = '2026-01-05';
const getTime = (hour: string) => `${date}T${hour}:00:00.000Z`;

export function addSampleBatches(db: Db): void {
  samples.forEach((sample, index) => {
    const { batchNumber } = sample;
    const getId = (prefix: string) => `${prefix}-SAMPLE-${index + 1}`;
    const customFields = { batchNumber, customerName: 'Example Market', birdType: 'FREE_RANGE' };

    db.productionOrders.push({
      id: getId('PO'),
      productCode: 'PRD-A',
      quantity: 100,
      productionDate: date,
      createdAt: getTime('07'),
      customFields,
    });
    if ('birdCount' in sample) {
      const { birdCount, averageWeight } = sample;
      const data = { birdCount, averageWeight };
      db.birdReceptions.push({ id: getId('BR'), batchNumber, data, createdAt: getTime('09') });
    }
    if ('result' in sample) {
      const { result } = sample;
      db.qualityInspections.push({
        id: getId('QI'),
        productCode: 'PRD-A',
        result,
        inspectionDate: date,
        createdAt: getTime('14'),
        customFields,
      });
    }
    if ('netWeight' in sample) {
      const data = { netWeight: sample.netWeight };
      db.dispatches.push({ id: getId('DP'), batchNumber, data, createdAt: getTime('17') });
    }
  });
}
