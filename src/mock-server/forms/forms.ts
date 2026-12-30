import { MAX_PLANT_CAPACITY } from '../validation';

interface FieldDefinition {
  name: string;
  type: 'text' | 'number' | 'date' | 'checkbox' | 'select' | 'search-select';
  label: string;
  required: boolean;
  // For date fields, "today" is resolved by the frontend when the form opens.
  defaultValue?: string;
  // Limits of a number, so the user is warned before saving. The endpoint checks them again.
  min?: number;
  max?: number;
  // Meaning for the layout. How it looks is decided by the frontend.
  section?: string;
  size?: 'small' | 'full';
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
      min: 1,
      max: MAX_PLANT_CAPACITY,
      size: 'small',
    },
    {
      name: 'productionDate',
      type: 'date',
      label: 'Production date',
      required: true,
      defaultValue: 'today',
      size: 'small',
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
      size: 'small',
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
      size: 'small',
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

// Written in the order, and filled in by the batch in the dispatch.
const customerField: FieldDefinition = { name: 'customerName', type: 'text', label: 'Customer', required: true };

const customerReferenceField: FieldDefinition = {
  name: 'customerReference',
  type: 'text',
  label: 'Customer order reference',
  required: false,
};

// After the order the batch already exists, so it is chosen from the ones that are ready for that step.
function getExistingBatchField(step: 'reception' | 'cutting' | 'inspection' | 'dispatch'): FieldDefinition {
  return {
    ...batchNumberField,
    type: 'search-select',
    optionsSource: { url: `/api/batch-options?step=${step}`, valueKey: 'batchNumber', labelKey: 'label' },
  };
}

// The order and the reception share this list, so a batch keeps the same bird type from the start.
const birdTypeField: FieldDefinition = {
  name: 'birdType',
  type: 'select',
  label: 'Bird type',
  required: true,
  options: [
    { value: 'FREE_RANGE', label: 'Free-range chicken' },
    { value: 'ORGANIC', label: 'Organic chicken' },
    { value: 'YOUNG', label: 'Young chicken' },
    { value: 'HEN', label: 'Hen' },
    { value: 'ROOSTER', label: 'Rooster' },
    { value: 'CAPON', label: 'Capon' },
  ],
};

const birdReceptionForm: FormDefinition = {
  schemaVersion: 1,
  id: 'bird-reception',
  title: 'Live Bird Reception',
  endpoint: '/api/bird-receptions',
  fields: [
    getExistingBatchField('reception'),
    { name: 'truckPlate', type: 'text', label: 'Truck plate', required: true, section: 'Transport', size: 'small' },
    {
      name: 'arrivalDate',
      type: 'date',
      label: 'Arrival date',
      required: true,
      defaultValue: 'today',
      section: 'Transport',
      size: 'small',
    },
    {
      name: 'originFarm',
      type: 'search-select',
      label: 'Origin farm',
      required: true,
      section: 'Transport',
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
      name: 'areDocumentsChecked',
      type: 'checkbox',
      label: 'Transport documents checked',
      required: true,
      section: 'Transport',
    },
    { ...birdTypeField, section: 'Birds' },
    {
      name: 'birdCount',
      type: 'number',
      label: 'Number of birds',
      required: true,
      min: 1,
      section: 'Birds',
      size: 'small',
    },
    {
      name: 'averageWeight',
      type: 'number',
      label: 'Average live weight (kg)',
      required: true,
      min: 0,
      section: 'Birds',
      size: 'small',
    },
    {
      name: 'deadOnArrival',
      type: 'number',
      label: 'Birds dead on arrival',
      required: false,
      min: 0,
      section: 'Birds',
      size: 'small',
    },
  ],
};

function getPartField(name: string, label: string): FieldDefinition {
  return { name, type: 'number', label, required: true, min: 0, section: 'Parts', size: 'small' };
}

const cuttingForm: FormDefinition = {
  schemaVersion: 1,
  id: 'cutting',
  title: 'Cutting and Deboning',
  endpoint: '/api/cuttings',
  fields: [
    { ...getExistingBatchField('cutting'), size: 'small' },
    {
      name: 'shift',
      type: 'select',
      label: 'Shift',
      required: true,
      size: 'small',
      options: [
        { value: 'MORNING', label: 'Morning' },
        { value: 'AFTERNOON', label: 'Afternoon' },
        { value: 'NIGHT', label: 'Night' },
      ],
    },
    { name: 'inputWeight', type: 'number', label: 'Weight that enters the line (kg)', required: true, min: 0 },
    getPartField('breastWeight', 'Breast (kg)'),
    getPartField('thighWeight', 'Thigh (kg)'),
    getPartField('wingWeight', 'Wing (kg)'),
    getPartField('filletWeight', 'Fillet (kg)'),
  ],
};

const dispatchForm: FormDefinition = {
  schemaVersion: 1,
  id: 'dispatch',
  title: 'Dispatch',
  endpoint: '/api/dispatches',
  fields: [
    { ...getExistingBatchField('dispatch'), section: 'Order', size: 'small' },
    { ...customerField, section: 'Order', size: 'small' },
    {
      name: 'palletCount',
      type: 'number',
      label: 'Number of pallets',
      required: true,
      min: 1,
      section: 'Load',
      size: 'small',
    },
    {
      name: 'netWeight',
      type: 'number',
      label: 'Net weight (kg)',
      required: true,
      min: 0,
      section: 'Load',
      size: 'small',
    },
    {
      name: 'dispatchDate',
      type: 'date',
      label: 'Dispatch date',
      required: true,
      defaultValue: 'today',
      section: 'Load',
      size: 'small',
    },
    { name: 'truckPlate', type: 'text', label: 'Truck plate', required: true, section: 'Load', size: 'small' },
    { name: 'sealNumber', type: 'text', label: 'Seal number', required: false, section: 'Load', size: 'small' },
    {
      name: 'transportTemperature',
      type: 'number',
      label: 'Transport temperature (°C)',
      required: false,
      section: 'Load',
      size: 'small',
    },
  ],
};

// In the order of the work, which is also the order of the navigation.
export const forms: FormDefinition[] = [
  productionOrderForm,
  birdReceptionForm,
  cuttingForm,
  qualityInspectionForm,
  dispatchForm,
];

// Forms that only some customers have. The others are for everyone.
const formClients: Record<string, string[]> = {
  'bird-reception': ['lusiaves', 'campoaves'],
  cutting: ['lusiaves'],
  dispatch: ['lusiaves', 'campoaves'],
};

// Fields that only some customers need, by customer and form. They come first, because the work starts from the batch.
const extraFields: Record<string, Record<string, FieldDefinition[]>> = {
  // Illustrative examples: these are not the real requirements of these companies.
  lusiaves: {
    'production-order': [
      { ...batchNumberField, section: 'Traceability', size: 'small' },
      { ...customerField, section: 'Traceability', size: 'small' },
      { ...customerReferenceField, section: 'Traceability' },
    ],
    'quality-inspection': [
      { ...getExistingBatchField('inspection'), section: 'Traceability', size: 'small' },
      {
        name: 'coreTemperature',
        type: 'number',
        label: 'Core temperature (°C)',
        required: true,
        section: 'Traceability',
        size: 'small',
      },
      {
        name: 'isPackagingIntact',
        type: 'checkbox',
        label: 'Packaging is intact',
        required: false,
        section: 'Traceability',
      },
    ],
  },
  campoaves: {
    'production-order': [
      { ...batchNumberField, section: 'Traceability', size: 'small' },
      { ...birdTypeField, section: 'Traceability', size: 'small' },
      { ...customerField, section: 'Traceability', size: 'small' },
      { ...customerReferenceField, section: 'Traceability', size: 'small' },
    ],
    'quality-inspection': [
      { ...getExistingBatchField('inspection'), section: 'Traceability', size: 'small' },
      {
        name: 'daysOutdoors',
        type: 'number',
        label: 'Days outdoors',
        required: false,
        min: 0,
        section: 'Traceability',
        size: 'small',
      },
    ],
  },
};

export function getFormsForClient(client: string | null): FormDefinition[] {
  return forms
    .filter(({ id }) => !formClients[id] || (client !== null && formClients[id].includes(client)))
    .map((form) => ({ ...form, fields: [...((client && extraFields[client]?.[form.id]) || []), ...form.fields] }));
}
