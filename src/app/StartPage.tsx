import { useEffect, useState, type CSSProperties } from 'react';
import { getText } from '../lib/texts';
import { getClients, signIn, type Client } from './session';
import './StartPage.scss';

interface StartPageProps {
  onSignIn: (client: Client) => void;
}

export function StartPage({ onSignIn }: StartPageProps) {
  const [clients, setClients] = useState<Client[]>([]);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    getClients()
      .then(setClients)
      .catch(() => setHasFailed(true));
  }, []);

  function handleSignIn(clientId: string) {
    signIn(clientId)
      .then(onSignIn)
      .catch(() => setHasFailed(true));
  }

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
            onClick={() => handleSignIn(client.id)}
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
