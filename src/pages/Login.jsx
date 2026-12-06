import { useEffect, useState } from 'react';
import { login, wakeUpServer } from '../api';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    wakeUpServer();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username.trim(), password);
      onLogin();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <img src="/logo.png" alt="" className="login-logo" />
        <h1 className="login-title">Sistema de Nutrición</h1>
        <p className="login-subtitle">Ingresá con tu usuario y contraseña</p>

        <div className="form-group">
          <label className="form-label login-label" htmlFor="username">Usuario</label>
          <input
            id="username"
            className="form-input login-input"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            autoFocus
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label login-label" htmlFor="password">Contraseña</label>
          <input
            id="password"
            className="form-input login-input"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <label className="login-show">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
            />
            Mostrar contraseña
          </label>
        </div>

        {error && <div className="login-error" role="alert">{error}</div>}

        <button type="submit" className="btn btn-primary login-button" disabled={loading}>
          {loading ? 'Ingresando…' : 'Ingresar'}
        </button>

        {loading && (
          <p className="login-hint">
            Si el sistema estuvo un rato sin usarse, puede tardar hasta un minuto en responder.
          </p>
        )}
      </form>
    </div>
  );
}
