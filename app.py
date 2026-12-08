import os
import pickle

from flask import Flask, request, jsonify
from flask_cors import CORS

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, 'models')
MAX_MESSAGE_LENGTH = 100_000  # characters

app = Flask(__name__)
CORS(app)


def load_pickle(filename):
    # pickle can execute arbitrary code on load: only ever load model files
    # produced by this project's notebook, never files from untrusted sources.
    with open(os.path.join(MODELS_DIR, filename), 'rb') as f:
        return pickle.load(f)


model = load_pickle('spam_classifier_model.pkl')
feature_extraction = load_pickle('feature_extractor.pkl')


def get_message():
    """Read the message from a JSON body (POST) or the query string (GET)."""
    if request.method == 'POST':
        data = request.get_json(silent=True)
        message = data.get('message') if isinstance(data, dict) else None
    else:
        message = request.args.get('message')

    if not isinstance(message, str):
        return None
    return message.strip()


@app.route('/health')
def health():
    return jsonify({'status': 'ok'})


@app.route('/predict', methods=['GET', 'POST'])
def predict():
    message = get_message()
    if not message:
        return jsonify({'error': "Missing or empty 'message'. Send it as JSON "
                                 "{\"message\": \"...\"} via POST, or as a "
                                 "'message' query parameter via GET."}), 400
    if len(message) > MAX_MESSAGE_LENGTH:
        return jsonify({'error': f"'message' exceeds {MAX_MESSAGE_LENGTH} characters."}), 413

    features = feature_extraction.transform([message])
    prediction = model.predict(features)[0]
    spam_probability = float(model.predict_proba(features)[0][1])

    return jsonify({
        'message': message,
        'prediction': 'spam' if prediction == 1 else 'not spam',
        'spam_probability': round(spam_probability, 4),
    })


if __name__ == '__main__':
    # Never enable debug in production: the Werkzeug debugger allows remote code execution.
    debug = os.environ.get('FLASK_DEBUG', '0').lower() in ('1', 'true', 'yes')
    app.run(debug=debug)
