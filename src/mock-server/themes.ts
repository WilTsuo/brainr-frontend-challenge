// Look of the application for each customer.
// The contract is documented in docs/api.md.

interface Theme {
  customerName: string;
  logoUrl: string;
  iconUrl: string;
  cssVariables: Record<string, string>;
}

const themes: Record<string, Theme> = {
  lusiaves: {
    customerName: 'Lusiaves',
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
  },
  campoaves: {
    customerName: 'Campoaves',
    logoUrl: '/campo-aves/campoaves-logo.svg',
    iconUrl: '/campo-aves/campoaves-icon.png',
    cssVariables: {
      '--primary-main': '#d3bd85',
      '--background-layout-base': '#e4dec6',
      '--background-tab-line': '#373a36',
      '--borders-tabs': '#c9bf9d',
      '--shellbar-logo-height': '36px',
    },
  },
};

// Customers without a theme get null and keep the standard look.
export function getThemeForClient(client: string | null): Theme | null {
  return client ? (themes[client] ?? null) : null;
}
