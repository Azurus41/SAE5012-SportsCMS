import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import api from '../api/index.js';
import AuthScreen from '../components/AuthScreen.jsx';

// Mot de passe oublié. Sans « token » : demande du lien par e-mail.
// Avec « token » (lien reçu par e-mail, valable une heure) : choix du nouveau mot de passe.
export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token');

  useEffect(() => {
    document.title = `${token ? 'Nouveau mot de passe' : 'Mot de passe oublié'} · Touchline`;
    return () => {
      document.title = 'Touchline';
    };
  }, [token]);

  return <AuthScreen>{token ? <NewPasswordForm key={token} token={token} /> : <RequestLinkForm />}</AuthScreen>;
}

function RequestLinkForm() {
  // L'adresse déjà saisie sur la page Connexion est transmise par l'état de navigation, jamais dans l'URL.
  const { state } = useLocation();
  const [email, setEmail] = useState(state?.email || '');
  const [sent, setSent] = useState(false);
  const { error, busy, run } = useSubmit('Envoi du lien impossible.');
  const emailRef = useRef(null);

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  if (sent) {
    return (
      <div className="login-form">
        <div className="login-title" role="status">
          <h1>Demande envoyée</h1>
          <p className="muted">
            Si un compte existe pour {email.trim()}, un lien vient d’être envoyé. Il est valable une heure et ne sert qu’une
            fois. Pensez à vérifier les courriers indésirables.
          </p>
        </div>
        <Link to="/connexion" className="btn btn-primary btn-block">
          Retour à la connexion
        </Link>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    if (await run(() => api.session.forgotPassword(email.trim()))) setSent(true);
  };

  return (
    <form className="login-form" onSubmit={submit}>
      <div className="login-title">
        <h1>Mot de passe oublié</h1>
        <p className="muted">Indiquez l’adresse de votre compte : vous recevrez un lien pour choisir un nouveau mot de passe.</p>
      </div>
      <FormError message={error} />
      <label className="login-field">
        <span>Adresse e-mail</span>
        <input
          ref={emailRef}
          type="email"
          name="email"
          autoComplete="username"
          placeholder="nom@exemple.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </label>
      <button type="submit" className="btn btn-primary btn-block" disabled={busy || !email.trim()}>
        {busy ? 'Envoi…' : 'Recevoir le lien'}
      </button>
      <p className="muted small">
        <Link to="/connexion">Retour à la connexion</Link>
      </p>
    </form>
  );
}

function NewPasswordForm({ token }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const { error, setError, busy, run } = useSubmit('Changement du mot de passe impossible.');
  const passwordRef = useRef(null);

  useEffect(() => {
    passwordRef.current?.focus();
  }, []);

  if (done) {
    return (
      <div className="login-form">
        <div className="login-title" role="status">
          <h1>Mot de passe modifié</h1>
          <p className="muted">Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.</p>
        </div>
        <Link to="/connexion" replace className="btn btn-primary btn-block">
          Se connecter
        </Link>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < 10) {
      setError('Le mot de passe doit contenir au moins 10 caractères.');
      return;
    }
    if (password !== confirm) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    if (await run(() => api.session.resetPassword(token, password))) setDone(true);
  };

  return (
    <form className="login-form" onSubmit={submit} noValidate>
      <div className="login-title">
        <h1>Nouveau mot de passe</h1>
        <p className="muted">Choisissez le nouveau mot de passe de votre compte.</p>
      </div>
      <FormError message={error} />
      <label className="login-field">
        <span>Nouveau mot de passe</span>
        <input
          ref={passwordRef}
          type="password"
          name="password"
          autoComplete="new-password"
          placeholder="••••••••"
          minLength={10}
          aria-describedby="password-rule"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </label>
      <p id="password-rule" className="muted small">
        10 caractères au moins.
      </p>
      <label className="login-field">
        <span>Confirmer le mot de passe</span>
        <input
          type="password"
          name="confirm"
          autoComplete="new-password"
          placeholder="••••••••"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
        />
      </label>
      <button type="submit" className="btn btn-primary btn-block" disabled={busy || !password || !confirm}>
        {busy ? 'Enregistrement…' : 'Enregistrer le mot de passe'}
      </button>
      <p className="muted small">
        Lien expiré ? <Link to="/reinitialiser-mot-de-passe">Demander un nouveau lien</Link>
      </p>
    </form>
  );
}

function FormError({ message }) {
  return message ? (
    <p className="form-error" role="alert">
      {message}
    </p>
  ) : null;
}

// Envoi d'un formulaire : renvoie true si l'appel a réussi, sinon affiche le message de l'API.
function useSubmit(fallback) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const run = async (action) => {
    setError('');
    setBusy(true);
    try {
      await action();
      return true;
    } catch (err) {
      setError(err.message || fallback);
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { error, setError, busy, run };
}
