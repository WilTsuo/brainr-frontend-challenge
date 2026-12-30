// In-memory "database" for the simulated backend.
// Each customer has its own, so one can never read or change the data of another.
// Data is lost on page reload.

import { clients } from './session/clients';
import { addSampleBatches } from './batches/sampleBatches';
import { getSessionClient } from './session/session';

export interface Product {
  code: string;
  name: string;
}

export interface ProductionOrderRecord {
  id: string;
  productCode: string;
  quantity: number;
  productionDate: string; // YYYY-MM-DD
  createdAt: string; // ISO timestamp
  customFields: Record<string, unknown>;
}

export type InspectionResult = 'APPROVED' | 'REJECTED';

export interface QualityInspectionRecord {
  id: string;
  productCode: string;
  result: InspectionResult;
  inspectionDate: string; // YYYY-MM-DD
  createdAt: string; // ISO timestamp
  customFields: Record<string, unknown>;
}

export interface BatchStepRecord {
  id: string;
  batchNumber: string;
  data: Record<string, unknown>;
  createdAt: string; // ISO timestamp
}

export interface Db {
  products: Product[];
  productionOrders: ProductionOrderRecord[];
  qualityInspections: QualityInspectionRecord[];
  birdReceptions: BatchStepRecord[];
  cuttings: BatchStepRecord[];
  dispatches: BatchStepRecord[];
}

function seed(): Db {
  return {
    products: [
      { code: 'PRD-A', name: 'Product A' },
      { code: 'PRD-B', name: 'Product B' },
      { code: 'PRD-C', name: 'Product C' },
    ],
    productionOrders: [],
    qualityInspections: [],
    birdReceptions: [],
    cuttings: [],
    dispatches: [],
  };
}

let databases: Record<string, Db> = {};

// The database of the customer that is signed in.
export function getDb(): Db {
  const client = getSessionClient() ?? '';
  if (!databases[client]) {
    databases[client] = seed();
    if (clients.find(({ id }) => id === client)?.hasBatches) addSampleBatches(databases[client]);
  }
  return databases[client];
}

export function resetDb(): void {
  databases = {};
}

let sequence = 0;
export function nextId(prefix: string): string {
  sequence += 1;
  return `${prefix}-${String(sequence).padStart(5, '0')}`;
}

/** Today's date in the browser's local time zone, as YYYY-MM-DD. */
export function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}
