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

// Fields that only some customers need, by customer and form.
const extraFields: Record<string, Record<string, FieldDefinition[]>> = {
  // Illustrative examples: these are not the real requirements of these companies.
  lusiaves: {
    'production-order': [
      { name: 'batchNumber', type: 'text', label: 'Batch number', required: true },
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
    ],
    'quality-inspection': [
      { name: 'coreTemperature', type: 'number', label: 'Core temperature (°C)', required: true },
      { name: 'isPackagingIntact', type: 'checkbox', label: 'Packaging is intact', required: false },
    ],
  },
  campoaves: {
    'production-order': [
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
    'quality-inspection': [{ name: 'daysOutdoors', type: 'number', label: 'Days outdoors', required: false }],
  },
};

export const forms: FormDefinition[] = [productionOrderForm, qualityInspectionForm];

export function getFormForClient(form: FormDefinition, client: string | null): FormDefinition {
  const extra = client ? (extraFields[client]?.[form.id] ?? []) : [];
  return { ...form, fields: [...form.fields, ...extra] };
}
