interface FieldDefinition {
  name: string;
  type: 'text' | 'number' | 'date' | 'checkbox' | 'select' | 'search-select';
  label: string;
  required: boolean;
  // For date fields, "today" is resolved by the frontend when the form opens.
  defaultValue?: string;
  options?: { value: string; label: string }[];
  optionsSource?: { url: string; valueKey: string; labelKey: string };
}

export interface FormDefinition {
  schemaVersion: number;
  id: string;
  title: string;
  endpoint: string;
  fields: FieldDefinition[];
}

const productionOrderForm: FormDefinition = {
  schemaVersion: 1,
  id: 'production-order',
  title: 'Production Order',
  endpoint: '/api/production-orders',
  fields: [
    {
      name: 'productCode',
      type: 'select',
      label: 'Product',
      required: true,
      defaultValue: 'PRD-A',
      optionsSource: {
        url: '/api/products',
        valueKey: 'code',
        labelKey: 'name',
      },
    },
    {
      name: 'quantity',
      type: 'number',
      label: 'Quantity',
      required: true,
      defaultValue: '100',
    },
    {
      name: 'productionDate',
      type: 'date',
      label: 'Production date',
      required: true,
      defaultValue: 'today',
    },
  ],
};

const qualityInspectionForm: FormDefinition = {
  schemaVersion: 1,
  id: 'quality-inspection',
  title: 'Quality Inspection',
  endpoint: '/api/quality-inspections',
  fields: [
    {
      name: 'productCode',
      type: 'select',
      label: 'Product',
      required: true,
      defaultValue: 'PRD-B',
      optionsSource: {
        url: '/api/products',
        valueKey: 'code',
        labelKey: 'name',
      },
    },
    {
      name: 'result',
      type: 'select',
      label: 'Result',
      required: true,
      defaultValue: 'APPROVED',
      options: [
        { value: 'APPROVED', label: 'Approved' },
        { value: 'REJECTED', label: 'Rejected' },
      ],
    },
    {
      name: 'inspectionDate',
      type: 'date',
      label: 'Inspection date',
      required: true,
      defaultValue: 'today',
    },
  ],
};

// Links the four steps of a batch: order, reception, inspection and dispatch.
const batchNumberField: FieldDefinition = {
  name: 'batchNumber',
  type: 'text',
  label: 'Batch number',
  required: true,
};

const birdReceptionForm: FormDefinition = {
  schemaVersion: 1,
  id: 'bird-reception',
  title: 'Live Bird Reception',
  endpoint: '/api/bird-receptions',
  fields: [
    batchNumberField,
    { name: 'truckPlate', type: 'text', label: 'Truck plate', required: true },
    {
      name: 'originFarm',
      type: 'search-select',
      label: 'Origin farm',
      required: true,
      options: [
        { value: 'FARM-01', label: 'North farm' },
        { value: 'FARM-02', label: 'South farm' },
        { value: 'FARM-03', label: 'East farm' },
        { value: 'FARM-04', label: 'West farm' },
        { value: 'FARM-05', label: 'Northeast farm' },
        { value: 'FARM-06', label: 'Southwest farm' },
      ],
    },
    {
      name: 'birdType',
      type: 'select',
      label: 'Bird type',
      required: true,
      options: [
        { value: 'FREE_RANGE', label: 'Free-range chicken' },
        { value: 'ORGANIC', label: 'Organic chicken' },
        { value: 'HEN', label: 'Hen' },
        { value: 'ROOSTER', label: 'Rooster' },
        { value: 'CAPON', label: 'Capon' },
      ],
    },
    { name: 'birdCount', type: 'number', label: 'Number of birds', required: true },
    { name: 'averageWeight', type: 'number', label: 'Average live weight (kg)', required: true },
    { name: 'arrivalDate', type: 'date', label: 'Arrival date', required: true, defaultValue: 'today' },
    { name: 'areDocumentsChecked', type: 'checkbox', label: 'Transport documents checked', required: false },
  ],
};

const dispatchForm: FormDefinition = {
  schemaVersion: 1,
  id: 'dispatch',
  title: 'Dispatch',
  endpoint: '/api/dispatches',
  fields: [
    batchNumberField,
    { name: 'customerOrder', type: 'text', label: 'Customer order', required: true },
    { name: 'truckPlate', type: 'text', label: 'Truck plate', required: true },
    { name: 'palletCount', type: 'number', label: 'Number of pallets', required: true },
    { name: 'dispatchDate', type: 'date', label: 'Dispatch date', required: true, defaultValue: 'today' },
  ],
};

// In the order of the work, which is also the order of the navigation.
export const forms: FormDefinition[] = [productionOrderForm, birdReceptionForm, qualityInspectionForm, dispatchForm];

// Forms that only some customers have. The others are for everyone.
const formClients: Record<string, string[]> = {
  'bird-reception': ['lusiaves', 'campoaves'],
  dispatch: ['lusiaves', 'campoaves'],
};

// Fields that only some customers need, by customer and form.
const extraFields: Record<string, Record<string, FieldDefinition[]>> = {
  // Illustrative examples: these are not the real requirements of these companies.
  lusiaves: {
    'production-order': [batchNumberField],
    'quality-inspection': [
      batchNumberField,
      { name: 'coreTemperature', type: 'number', label: 'Core temperature (°C)', required: true },
      { name: 'isPackagingIntact', type: 'checkbox', label: 'Packaging is intact', required: false },
    ],
  },
  campoaves: {
    'production-order': [
      batchNumberField,
      {
        name: 'productLine',
        type: 'select',
        label: 'Product line',
        required: true,
        options: [
          { value: 'FREE_RANGE', label: 'Free-range chicken' },
          { value: 'ORGANIC', label: 'Organic chicken' },
        ],
      },
    ],
    'quality-inspection': [
      batchNumberField,
      { name: 'daysOutdoors', type: 'number', label: 'Days outdoors', required: false },
    ],
  },
};

export function getFormsForClient(client: string | null): FormDefinition[] {
  return forms
    .filter(({ id }) => !formClients[id] || (client !== null && formClients[id].includes(client)))
    .map((form) => ({ ...form, fields: [...form.fields, ...((client && extraFields[client]?.[form.id]) || [])] }));
}
