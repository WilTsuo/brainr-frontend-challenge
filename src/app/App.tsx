import { useEffect, useState } from 'react';
import { getSession, signOut, type Client } from './session';
import { StartPage } from './StartPage';
import { Workspace } from './Workspace';
import './App.scss';

export function App() {
  // undefined while it loads, null when nobody is signed in.
  const [client, setClient] = useState<Client | null | undefined>(undefined);

  useEffect(() => {
    getSession()
      .then(setClient)
      .catch(() => setClient(null));
  }, []);

  function handleSignOut() {
    void signOut().finally(() => setClient(null));
  }

  if (client === undefined) return null;
  if (client === null) return <StartPage onSignIn={setClient} />;
  return <Workspace client={client} onSignOut={handleSignOut} />;
}
