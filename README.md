# Email Spam Classifier

A machine learning project that classifies emails as **spam** or **not spam**. It has three parts:

- **Model:** TF-IDF features with Logistic Regression, trained in a Jupyter Notebook
- **API:** a Flask server that loads the trained model and answers `/predict` requests
- **Frontend:** **MailGuard**, a React web app (in [`frontend/`](frontend/)) where you paste an email and get the verdict with a spam probability

## Results

The model is trained on a [Kaggle spam email dataset](https://www.kaggle.com/datasets/jackksoncsie/spam-email-dataset?resource=download) (`datasets/emails.csv`). After removing duplicate emails, it scores the following on a stratified 20% test split:

| Metric | Not Spam | Spam |
|---|---|---|
| Precision | 98.7% | 99.6% |
| Recall | 99.9% | 96.0% |
| F1 | 99.3% | 97.8% |

Overall test accuracy is **98.9%** (5-fold cross-validation: 97.8% ± 0.4%).

**Limitation:** the training data is mostly Enron-era email. On `datasets/mail_data.csv` (SMS messages, not used for training) spam F1 drops to about 39%, so expect weaker results on text that looks very different from the training emails.

## Technologies Used

- **Python, scikit-learn, pandas, numpy:** data processing and the Logistic Regression model
- **matplotlib, seaborn:** charts for data and model performance
- **Jupyter Notebook:** training and evaluation
- **Flask, flask-cors:** the prediction API
- **React, CSS:** the MailGuard frontend

## Project Structure

```
├── EmailSpamClassifier.ipynb   # Training and evaluation notebook
├── app.py                      # Flask API
├── requirements.txt            # Python dependencies (pinned)
├── models/                     # Trained model and TF-IDF vectorizer (.pkl)
├── datasets/                   # Training data (emails.csv) and SMS test set (mail_data.csv)
├── frontend/                   # MailGuard React app
└── .github/workflows/          # GitHub Pages deployment for the frontend
```

## Running Locally

### 1. Install

```bash
git clone https://github.com/raedbelkacem/Spam-Email-Detection-Web-Application.git
cd Spam-Email-Detection-Web-Application
pip install -r requirements.txt
```

### 2. Start the API

```bash
python app.py
```

The API runs at `http://127.0.0.1:5000`. Debug mode is off by default. For local development only, you can enable it with the `FLASK_DEBUG=1` environment variable. Never enable it in production.

### 3. Start the frontend

In a second terminal (requires [Node.js](https://nodejs.org/) 18 or newer):

```bash
cd frontend
npm install
cp .env.example .env    # set REACT_APP_API_URL=http://127.0.0.1:5000
npm start
```

Open <http://localhost:3000/Spam-Email-Detection-Web-Application/>.

### Retraining the model (optional)

```bash
jupyter notebook
```

Open `EmailSpamClassifier.ipynb` and run all cells. This retrains the model and overwrites the files in `models/`. To test your own text, edit `input_mail` in the last cell.

## API

### `POST /predict` (recommended)

Request body (`Content-Type: application/json`):

```json
{ "message": "Your email content here." }
```

### `GET /predict?message=...`

Same as POST, with the message in the query string. Kept for backward compatibility; prefer POST for long emails.

### Response (both methods)

```json
{
  "message": "click here to win free prize",
  "prediction": "spam",
  "spam_probability": 0.8372
}
```

`prediction` is either `"spam"` or `"not spam"`.

### Errors

- `400` if `message` is missing, empty or not a string
- `413` if `message` is longer than 100,000 characters

### Example

```bash
curl -X POST http://127.0.0.1:5000/predict \
  -H "Content-Type: application/json" \
  -d '{"message": "click here to win free prize"}'
```

## Deploying the Frontend

The workflow `.github/workflows/deploy-frontend.yml` builds the frontend and publishes it to GitHub Pages on every push that changes `frontend/`. One-time setup:

1. Host the Flask API somewhere public (for example [PythonAnywhere](https://www.pythonanywhere.com/) or [Render](https://render.com/)).
2. In the repository, go to **Settings → Secrets and variables → Actions → Variables** and add `REACT_APP_API_URL` with your API's URL.
3. Go to **Settings → Pages** and set **Source** to **GitHub Actions**.
4. Run the workflow from the **Actions** tab, or push a change to `frontend/`.

The site will be at <https://raedbelkacem.github.io/Spam-Email-Detection-Web-Application/>.

## Credits

Based on [email-spam-classifier](https://github.com/BilalM04/email-spam-classifier) and [mail-guard](https://github.com/BilalM04/mail-guard) by BilalM04.
