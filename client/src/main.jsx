import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import Auth from './Auth.jsx';
import Dashboard from './Dashboard.jsx';
import './styles.css';

function App() {
  const [session, setSession] = useState(() => JSON.parse(localStorage.getItem('sweety')));

  function update(next) {
    if (next) localStorage.setItem('sweety', JSON.stringify(next));
    else localStorage.removeItem('sweety');
    setSession(next);
  }

  if (!session) return <Auth onLogin={update} />;
  return <Dashboard session={session} onLogout={() => update(null)} />;

 
}

createRoot(document.getElementById('root')).render(<App />);