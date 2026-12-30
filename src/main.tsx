import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// First, so the styles of each component can override the shared ones.
import './styles.css';
import { App } from './app/App';
import { installMockServer } from './mock-server/install';

installMockServer();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
