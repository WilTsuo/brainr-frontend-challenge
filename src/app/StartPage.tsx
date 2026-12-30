import type { CSSProperties } from 'react';
import { getText } from '../lib/texts';
import type { Client } from './session';
import './StartPage.scss';

interface StartPageProps {
  clients: Client[];
  hasFailed: boolean;
  onSignIn: (clientId: string) => void;
}

export function StartPage({ clients, hasFailed, onSignIn }: StartPageProps) {
  return (
    <main className="start-page">
      <title>BRAINR</title>
      <link rel="icon" href="/favicon.png" />

      <h1>{getText('chooseSystem')}</h1>
      {hasFailed && <p role="alert">{getText('serverNotReached')}</p>}

      <div className="start-page-clients">
        {clients.map((client) => (
          <button
            key={client.id}
            type="button"
            className="client-card"
            style={client.cssVariables as CSSProperties}
            onClick={() => onSignIn(client.id)}
          >
            {/* The same bar that the customer sees after signing in. */}
            <span className="shellbar">
              <img className="shellbar-logo" src={client.logoUrl} alt="" />
            </span>
            <strong>{client.customerName}</strong>
            <span>{client.description}</span>
          </button>
        ))}
      </div>

      <nav className="start-page-languages">
        <a href="?lang=en">English</a>
        <a href="?lang=pt">Português</a>
      </nav>
    </main>
  );
}
