import React, { useRef, useState } from 'react';
import './App.css';

const API_URL = (process.env.REACT_APP_API_URL || '').replace(/\/+$/, '');
const MAX_LENGTH = 100000;

const EXAMPLES = [
  {
    label: 'Prize scam',
    text: 'Congratulations! You have been selected to win a FREE iPhone. Click here now to claim your prize before the offer expires!',
  },
  {
    label: 'Work email',
    text: "Hi team, attached are the notes from today's meeting. Please review the action items and send me your updates by Friday.",
  },
  {
    label: 'Promo offer',
    text: 'Limited time offer: get 80% off on all software. No prescription needed, order online today and save money!',
  },
];

async function classify(message) {
  let response = await fetch(`${API_URL}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });

  // Older API versions only accept GET: fall back so the app keeps working.
  if (response.status === 405) {
    response = await fetch(`${API_URL}/predict?message=${encodeURIComponent(message)}`);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `The server responded with status ${response.status}.`);
  }
  return data;
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="logo-icon">
      <path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Z" fill="currentColor" opacity="0.18" />
      <path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Result({ result }) {
  const isSpam = result.prediction === 'spam';
  const hasProbability = typeof result.spam_probability === 'number';
  const percent = hasProbability ? Math.round(result.spam_probability * 100) : null;

  return (
    <section className={`result ${isSpam ? 'result--spam' : 'result--safe'}`} aria-live="polite">
      <div className="result__header">
        <span className="result__badge">{isSpam ? 'Spam' : 'Not spam'}</span>
        <span className="result__summary">
          {isSpam
            ? 'This message looks like spam. Be careful with links and attachments.'
            : 'This message looks legitimate.'}
        </span>
      </div>

      {hasProbability && (
        <div className="meter">
          <div className="meter__labels">
            <span>Spam probability</span>
            <strong>{percent}%</strong>
          </div>
          <div
            className="meter__track"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Spam probability"
          >
            <div className="meter__fill" style={{ width: `${percent}%` }} />
          </div>
        </div>
      )}
    </section>
  );
}

function App() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const textareaRef = useRef(null);

  const reset = () => {
    setResult(null);
    setError('');
  };

  const handleInputChange = (e) => {
    setEmail(e.target.value);
    reset();
  };

  const handleClear = () => {
    setEmail('');
    reset();
    textareaRef.current?.focus();
  };

  const handleExample = (text) => {
    setEmail(text);
    reset();
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    const message = email.trim();
    if (!message) {
      setError('Please paste an email to analyze.');
      textareaRef.current?.focus();
      return;
    }

    setLoading(true);
    reset();
    try {
      setResult(await classify(message));
    } catch (err) {
      console.error(err);
      setError(
        err instanceof TypeError
          ? 'Could not reach the server. Check your connection and try again.'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSubmit(e);
    }
  };

  return (
    <div className="page">
      <main className="card">
        <header className="brand">
          <ShieldIcon />
          <div>
            <h1>MailGuard</h1>
            <p className="tagline">Paste an email and find out if it's spam.</p>
          </div>
        </header>

        <form onSubmit={handleSubmit}>
          <label htmlFor="emailInput" className="label">
            Email content
          </label>
          <textarea
            id="emailInput"
            ref={textareaRef}
            value={email}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Paste the subject and body of an email here…"
            maxLength={MAX_LENGTH}
            disabled={loading}
            aria-invalid={Boolean(error)}
            aria-describedby="emailHint"
          />
          <div className="hint" id="emailHint">
            <span>
              <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to analyze
            </span>
            <span>{email.length.toLocaleString()} characters</span>
          </div>

          <div className="examples">
            <span className="examples__label">Try an example:</span>
            {EXAMPLES.map((example) => (
              <button
                type="button"
                key={example.label}
                className="chip"
                onClick={() => handleExample(example.text)}
                disabled={loading}
              >
                {example.label}
              </button>
            ))}
          </div>

          <div className="actions">
            <button type="button" className="btn btn--ghost" onClick={handleClear} disabled={loading || !email}>
              Clear
            </button>
            <button type="submit" className="btn btn--primary" disabled={loading}>
              {loading && <span className="spinner" aria-hidden="true" />}
              {loading ? 'Analyzing…' : 'Analyze email'}
            </button>
          </div>
        </form>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {result && !loading && <Result result={result} />}
      </main>

      <footer className="footer">
        Predictions come from a logistic regression model trained on email data. It can make mistakes,
        so always use your own judgement.
      </footer>
    </div>
  );
}

export default App;
