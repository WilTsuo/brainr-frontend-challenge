interface FieldDefinition {
  name: string;
  type: 'text' | 'number' | 'date' | 'select';
  label: string;
  required: boolean;
  // For date fields, "today" is resolved by the frontend when the form opens.
  defaultValue?: string;
  options?: { value: string; label: string }[];
  optionsSource?: { url: string; valueKey: string; labelKey: string };
}

interface FormDefinition {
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

export const forms: FormDefinition[] = [productionOrderForm, qualityInspectionForm];
