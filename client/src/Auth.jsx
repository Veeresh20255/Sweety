import { useState } from 'react';
import { api } from './api.js';

export default function Auth({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    try {
      onLogin(await api(`/auth/${isNew ? 'register' : 'login'}`, { method: 'POST', body }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className='narrow'>
      <h1>Sweety</h1>
      <form onSubmit={submit} noValidate>
        {isNew && <p><label>Name <input name="name" /></label></p>}
        <p><label>Email <input name="email" type="email" /></label></p>
        <p><label>Password <input name="password" type="password" /></label></p>
        {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}
        <button>{isNew ? 'Create account' : 'Log in'}</button>
      </form>
      <button onClick={() => { setIsNew(!isNew); setError(''); }}>
        {isNew ? 'I already have an account' : 'Create a new account'}
      </button>
    </main>
  );
}