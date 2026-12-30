// Route handlers of the simulated backend.
// The contract is documented in docs/api.md.
//
// Note: the two business endpoints were written by different teams at
// different times, so their error formats differ. This is a known legacy
// inconsistency of the backend and is not expected to change soon.

import { getDb, nextId, todayIso, type InspectionResult } from './db';
import { forms, getFormsForClient } from './forms/forms';
import { listBatches, listBatchOptions } from './batches/batches';
import { clients } from './session/clients';
import { endSession, getSessionClient, startSession } from './session/session';
import { getTranslate, translateForm } from './forms/translations';
import { asRecord, ISO_DATE } from './validation';
import { isBatchOrdered, isBatchReceived, workflowRoutes } from './batches/workflow';

export interface MockResponse {
  status: number;
  body?: unknown;
}

export interface MockRequest {
  method: string;
  path: string;
  query: URLSearchParams;
  body: unknown;
}

export interface Route {
  method: string;
  path: string;
  handle: (request: MockRequest) => MockResponse;
}

// Keeps the fields this endpoint does not know, such as the ones only some customers have.
function getCustomFields(input: Record<string, unknown>, knownFields: string[]): Record<string, unknown> {
  return Object.fromEntries(Object.entries(input).filter(([name]) => !knownFields.includes(name)));
}

function productExists(code: unknown): boolean {
  return typeof code === 'string' && getDb().products.some((p) => p.code === code);
}

// ---------------------------------------------------------------------------
// GET /api/products
// ---------------------------------------------------------------------------
const listProducts: Route = {
  method: 'GET',
  path: '/api/products',
  handle: () => ({ status: 200, body: getDb().products }),
};

// ---------------------------------------------------------------------------
// GET /api/forms
// GET /api/forms/<id>
// ---------------------------------------------------------------------------

const listForms: Route = {
  method: 'GET',
  path: '/api/forms',
  handle: ({ query }) => {
    const translate = getTranslate(query.get('lang'));
    return { status: 200, body: getFormsForClient(getSessionClient()).map(({ id, title }) => ({ id, title: translate(title) })) };
  },
};

const formRoutes: Route[] = forms.map(({ id }) => ({
  method: 'GET',
  path: `/api/forms/${id}`,
  handle: ({ query }) => {
    const form = getFormsForClient(getSessionClient()).find((candidate) => candidate.id === id);
    if (!form) return { status: 404, body: { message: 'This customer does not have this form.' } };
    return { status: 200, body: translateForm(form, getTranslate(query.get('lang'))) };
  },
}));

// ---------------------------------------------------------------------------
// GET /api/clients
// GET, POST and DELETE /api/session
// ---------------------------------------------------------------------------
const listClients: Route = {
  method: 'GET',
  path: '/api/clients',
  handle: ({ query }) => {
    const translate = getTranslate(query.get('lang'));
    return { status: 200, body: clients.map((client) => ({ ...client, description: translate(client.description) })) };
  },
};

const NOT_SIGNED_IN: MockResponse = { status: 401, body: { message: 'Sign in first.' } };

const getSession: Route = {
  method: 'GET',
  path: '/api/session',
  handle: () => {
    const client = clients.find(({ id }) => id === getSessionClient());
    return client ? { status: 200, body: client } : NOT_SIGNED_IN;
  },
};

const signIn: Route = {
  method: 'POST',
  path: '/api/session',
  handle: ({ body }) => {
    const client = clients.find(({ id }) => id === asRecord(body).clientId);
    if (!client) return { status: 404, body: { message: 'This customer does not exist.' } };
    startSession(client.id);
    return { status: 201, body: client };
  },
};

const signOut: Route = {
  method: 'DELETE',
  path: '/api/session',
  handle: () => {
    endSession();
    return { status: 204 };
  },
};

// ---------------------------------------------------------------------------
// POST /api/production-orders
// Errors: 422 / 409 with { errors: [{ field, code, message }] }
// ---------------------------------------------------------------------------
const MAX_PLANT_CAPACITY = 5000;

const createProductionOrder: Route = {
  method: 'POST',
  path: '/api/production-orders',
  handle: ({ body, query }) => {
    const translate = getTranslate(query.get('lang'));
    const input = asRecord(body);
    const errors: { field: string | null; code: string; message: string }[] = [];

    if (!productExists(input.productCode)) {
      errors.push({ field: 'productCode', code: 'UNKNOWN_PRODUCT', message: translate('Unknown product.') });
    }

    const quantity = input.quantity;
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity <= 0) {
      errors.push({
        field: 'quantity',
        code: 'INVALID_QUANTITY',
        message: translate('Quantity must be a positive whole number.'),
      });
    } else if (quantity > MAX_PLANT_CAPACITY) {
      errors.push({
        field: 'quantity',
        code: 'MAX_CAPACITY',
        message: translate('Quantity exceeds the plant capacity ({max}).', { max: MAX_PLANT_CAPACITY }),
      });
    }

    const productionDate = input.productionDate;
    if (typeof productionDate !== 'string' || !ISO_DATE.test(productionDate)) {
      errors.push({ field: 'productionDate', code: 'INVALID_DATE', message: translate('Production date is required.') });
    } else if (productionDate < todayIso()) {
      errors.push({ field: 'productionDate', code: 'DATE_IN_PAST', message: translate('Production date cannot be in the past.') });
    }

    if (input.batchNumber !== undefined && isBatchOrdered(input.batchNumber)) {
      errors.push({ field: 'batchNumber', code: 'DUPLICATE_BATCH', message: translate('This batch already exists.') });
    }

    if (errors.length > 0) {
      return { status: 422, body: { errors } };
    }

    const duplicate = getDb().productionOrders.find(
      (o) => o.productCode === input.productCode && o.productionDate === productionDate,
    );
    if (duplicate) {
      return {
        status: 409,
        body: {
          errors: [
            {
              field: null,
              code: 'DUPLICATE_ORDER',
              message: translate('Production order {id} already exists for this product on {date}.', {
                id: duplicate.id,
                date: productionDate as string,
              }),
            },
          ],
        },
      };
    }

    const record = {
      id: nextId('PO'),
      productCode: input.productCode as string,
      quantity: quantity as number,
      productionDate: productionDate as string,
      createdAt: new Date().toISOString(),
      customFields: getCustomFields(input, ['productCode', 'quantity', 'productionDate']),
    };
    getDb().productionOrders.push(record);
    return { status: 201, body: record };
  },
};

// ---------------------------------------------------------------------------
// POST /api/quality-inspections
// Errors: 400 with { message, fieldErrors: { [field]: message } }
//         409 with { message }
// ---------------------------------------------------------------------------
const RESULTS: InspectionResult[] = ['APPROVED', 'REJECTED'];

const createQualityInspection: Route = {
  method: 'POST',
  path: '/api/quality-inspections',
  handle: ({ body, query }) => {
    const translate = getTranslate(query.get('lang'));
    const input = asRecord(body);
    const fieldErrors: Record<string, string> = {};

    if (!productExists(input.productCode)) {
      fieldErrors.productCode = translate('Unknown product.');
    }
    if (!RESULTS.includes(input.result as InspectionResult)) {
      fieldErrors.result = translate('Result must be APPROVED or REJECTED.');
    }
    const inspectionDate = input.inspectionDate;
    if (typeof inspectionDate !== 'string' || !ISO_DATE.test(inspectionDate)) {
      fieldErrors.inspectionDate = translate('Inspection date is required.');
    } else if (inspectionDate > todayIso()) {
      fieldErrors.inspectionDate = translate('Inspection date cannot be in the future.');
    }

    if (input.batchNumber !== undefined && !isBatchReceived(input.batchNumber)) {
      fieldErrors.batchNumber = translate('This batch has not been received yet.');
    }

    if (Object.keys(fieldErrors).length > 0) {
      return { status: 400, body: { message: 'Validation failed', fieldErrors } };
    }

    const duplicate = getDb().qualityInspections.find(
      (i) => i.productCode === input.productCode && i.inspectionDate === inspectionDate,
    );
    if (duplicate) {
      return {
        status: 409,
        body: {
          message: translate('Product {product} already has an inspection ({result}) registered on {date}.', {
            product: input.productCode as string,
            result: duplicate.result,
            date: inspectionDate as string,
          }),
        },
      };
    }

    const record = {
      id: nextId('QI'),
      productCode: input.productCode as string,
      result: input.result as InspectionResult,
      inspectionDate: inspectionDate as string,
      createdAt: new Date().toISOString(),
      customFields: getCustomFields(input, ['productCode', 'result', 'inspectionDate']),
    };
    getDb().qualityInspections.push(record);
    return { status: 201, body: record };
  },
};

// The customer always comes from the session, never from what the page sends.
function protect(route: Route): Route {
  return {
    ...route,
    handle: (request) => {
      const client = getSessionClient();
      if (!client) return NOT_SIGNED_IN;

      const canSave = getFormsForClient(client).some(({ endpoint }) => endpoint === route.path);
      if (route.method === 'POST' && !canSave) {
        return { status: 403, body: { message: 'This customer does not have this form.' } };
      }
      return route.handle(request);
    },
  };
}

const protectedRoutes: Route[] = [
  listProducts,
  listForms,
  ...formRoutes,
  listBatches,
  listBatchOptions,
  createProductionOrder,
  createQualityInspection,
  ...workflowRoutes,
];

export const routes: Route[] = [listClients, getSession, signIn, signOut, ...protectedRoutes.map(protect)];
