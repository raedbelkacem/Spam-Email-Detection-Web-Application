# MailGuard (frontend)

React app for the spam classifier: paste an email and see whether it is spam, together with the model's spam probability. It talks to the Flask API in the root of this repository.

## Features

- **Email classification** with a colored verdict and a spam-probability bar
- **One-click examples** to try the classifier quickly
- **Keyboard shortcut**: <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to analyze
- **Clear error messages** for invalid input or an unreachable server
- **Dark mode** (follows the system setting), responsive layout, screen-reader friendly
- **Backward compatible**: uses `POST /predict` and falls back to `GET` for older API versions

## Running locally

Requires [Node.js](https://nodejs.org/) 18 or newer, and the Flask API running (see the [main README](../README.md)).

```bash
cd frontend
npm install
cp .env.example .env    # then set REACT_APP_API_URL, e.g. http://127.0.0.1:5000
npm start
```

The app opens at <http://localhost:3000/Spam-Email-Detection-Web-Application/>.

## Deployment

The workflow in `.github/workflows/deploy-frontend.yml` builds the app and publishes it to GitHub Pages. See the [main README](../README.md#deploying-the-frontend) for the one-time setup.

## Credits

Based on [MailGuard](https://github.com/BilalM04/mail-guard) by BilalM04.
