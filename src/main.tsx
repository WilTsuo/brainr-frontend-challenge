import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// First, so the styles of each component can override the shared ones.
import './styles.css';
import { App } from './app/App';
import { getLanguage } from './lib/language';
import { installMockServer } from './mock-server/install';

installMockServer();

// Tells browsers and screen readers which language the page is in.
document.documentElement.lang = getLanguage();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
