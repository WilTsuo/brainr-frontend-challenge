// The customers of the system and how the application looks for each one.
// The contract is documented in docs/api.md.

export interface Client {
  id: string;
  customerName: string;
  description: string;
  logoUrl: string;
  iconUrl: string;
  cssVariables: Record<string, string>;
  // Whether this customer follows batches, from the order to the dispatch.
  hasBatches: boolean;
}

export const clients: Client[] = [
  {
    id: 'brainr',
    customerName: 'BRAINR',
    description: 'The two original screens.',
    logoUrl: '/brainr-logo.svg',
    iconUrl: '/favicon.png',
    cssVariables: {},
    hasBatches: false,
  },
  {
    id: 'lusiaves',
    customerName: 'Lusiaves',
    description: 'Own fields and theme, and a batch followed from order to dispatch.',
    logoUrl: '/lusiaves/lusiaves-logo.svg',
    iconUrl: '/lusiaves/lusiaves-icon.svg',
    // Buttons keep their color, because red already means error in the forms.
    cssVariables: {
      '--primary-main': '#c8140c',
      '--background-tab-line': '#c8140c',
      // The logo is red too, so it needs a white background to be readable on the bar.
      '--shellbar-logo-background': '#fff',
      '--shellbar-logo-radius': '8px',
      '--shellbar-logo-height': '36px',
    },
    hasBatches: true,
  },
  {
    id: 'campoaves',
    customerName: 'Campoaves',
    description: 'The same steps with other fields: the bird type is chosen in the order.',
    logoUrl: '/campo-aves/campoaves-logo.svg',
    iconUrl: '/campo-aves/campoaves-icon.png',
    cssVariables: {
      '--primary-main': '#d3bd85',
      '--background-layout-base': '#e4dec6',
      '--background-tab-line': '#373a36',
      '--borders-tabs': '#c9bf9d',
      '--shellbar-logo-height': '36px',
    },
    hasBatches: true,
  },
];
