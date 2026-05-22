from flask import Flask, render_template, request
import pickle
import os

app = Flask(__name__)

# ------------------------
# Load trained model & vectorizer
# ------------------------
MODEL_PATH = "model.pkl"
VECTORIZER_PATH = "vectorizer.pkl"

if not os.path.exists(MODEL_PATH) or not os.path.exists(VECTORIZER_PATH):
    raise FileNotFoundError("Model or vectorizer file not found! Please train and save them first.")

with open(MODEL_PATH, "rb") as f:
    model = pickle.load(f)

with open(VECTORIZER_PATH, "rb") as f:
    vectorizer = pickle.load(f)

# ------------------------
# Flask routes
# ------------------------

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/predict", methods=["POST"])
def predict():
    # Get the email text from form
    email_text = request.form["email_text"]

    # Transform email text to vector
    transformed_text = vectorizer.transform([email_text])

    # Make prediction
    prediction = model.predict(transformed_text)[0]

    # Convert prediction to readable label
    result = "🚫 Spam" if prediction == 1 else "✅ Not Spam"

    return render_template("index.html", prediction_text=f"Result: {result}", input_text=email_text)


# ------------------------
# Run the app
# ------------------------
if __name__ == "__main__":
    app.run(debug=True)
