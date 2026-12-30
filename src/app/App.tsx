import { useEffect, useState } from 'react';
import { getClients, getSession, signIn, signOut, type Client } from './session';
import { StartPage } from './StartPage';
import { Workspace } from './Workspace';
import './App.scss';

export function App() {
  // undefined while it loads, null when nobody is signed in.
  const [client, setClient] = useState<Client | null | undefined>(undefined);
  const [clients, setClients] = useState<Client[]>([]);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    // Both at the same time, so the start page appears complete and does not wait twice.
    Promise.all([getSession(), getClients()])
      .then(([sessionClient, allClients]) => {
        setClients(allClients);
        setClient(sessionClient);
      })
      .catch(() => {
        setHasFailed(true);
        setClient(null);
      });
  }, []);

  function handleSignIn(clientId: string) {
    signIn(clientId)
      .then(setClient)
      .catch(() => setHasFailed(true));
  }

  function handleSignOut() {
    void signOut().finally(() => setClient(null));
  }

  if (client === undefined) return null;
  if (client === null) return <StartPage clients={clients} hasFailed={hasFailed} onSignIn={handleSignIn} />;
  // The key starts again for each customer, so nothing from the previous one stays.
  return <Workspace key={client.id} client={client} onSignOut={handleSignOut} />;
}
