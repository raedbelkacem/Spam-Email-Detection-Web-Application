# Email Spam Classifier

This project involves building a machine learning model to classify emails as spam or not spam. The model is trained using a dataset from Kaggle and is implemented in a Jupyter Notebook using Logistic Regression. Additionally, a Flask API is provided for interfacing with the trained model to classify emails. The API can be accessed locally by running the Flask server or through the hosted version [here](https://bilalm14.pythonanywhere.com/predict?message=). 

You can explore the frontend application and test its functionality by visiting the hosted site [here](https://bilalm04.github.io/mail-guard/). The source code for the frontend is available in a separate repository, which can be found [here](https://github.com/BilalM04/mail-guard).

## Dataset 

The dataset used for training the model is sourced from [Kaggle](https://www.kaggle.com/datasets/jackksoncsie/spam-email-dataset?resource=download) and can be found in `datasets/emails.csv`. After removing duplicate emails, the model achieves the following on a stratified 20% test split:

| Metric | Not Spam | Spam |
|---|---|---|
| Precision | 98.7% | 99.6% |
| Recall | 99.9% | 96.0% |
| F1 | 99.3% | 97.8% |

Overall test accuracy is **98.9%** (5-fold cross-validation: 97.8% ± 0.4%).

**Limitation:** the training data is mostly Enron-era email. On `datasets/mail_data.csv` (SMS messages, not used for training) spam F1 drops to ~39%, so expect weaker results on text that looks very different from the training emails.

<div align="center">

![image](https://github.com/user-attachments/assets/1351fe99-8061-42b8-8ee8-87d4cc907ae5)

</div>

## Technologies Used

- **Python:** The core programming language used to develop the machine learning model and the Flask API.
- **Jupyter Notebook:** Used for implementing and testing the machine learning model.
- **Flask:** A lightweight WSGI web application framework used to create the API.
- **scikit-learn:** The machine learning library used to build and train the logistic regression model.
- **seaborn**: A plotting library built on matplotlib, used for the label-distribution charts.
- **matplotlib**: A plotting library used for visualizing data and model performance.
- **pandas**: A data manipulation and analysis library used for handling datasets, including loading, cleaning, and preprocessing data.
- **numpy**: A library for numerical computations, used for handling arrays and performing mathematical operations.

## Project Structure

- `EmailSpamClassifier.ipynb`: Jupyter Notebook containing the implementation of the spam classifier model.
- `models/`: Directory where the trained model and feature extractor are saved.
- `datasets/`: Directory where the datasets are stored.
- `app.py`: Flask API for interfacing with the trained model.
- `requirements.txt`: Python package dependencies.

## API Interface

1. Access the API at [https://bilalm14.pythonanywhere.com/](https://bilalm14.pythonanywhere.com/).
2. **API Endpoints:**
   - **POST /predict** (recommended): Classify an email as spam or not spam.
     - **Request Body** (`Content-Type: application/json`):
       ```json
       {
         "message": "Your email content here."
       }
       ```
   - **GET /predict?message=...**: Same, with the message in the query string. Kept for backward compatibility; prefer POST for long emails.
     - **Response** (both methods):
       ```json
       {
         "message": "Your email content here.",
         "prediction": "spam or not spam",
         "spam_probability": 0.1234
       }
       ```
     - **Errors:** `400` if `message` is missing, empty or not a string; `413` if it is longer than 100,000 characters.
3. Example Request:
   - **Request:** [https://bilalm14.pythonanywhere.com/predict?message=click%20here%20to%20win%20free%20prize](https://bilalm14.pythonanywhere.com/predict?message=click%20here%20to%20win%20free%20prize)
      ```json
      {
        "message": "click here to win free prize"
      }
      ```
   - **Response:**
     ```json
     {
       "message": "click here to win free prize",
       "prediction": "spam",
       "spam_probability": 0.8372
     }
     ```
   - **POST example:**
     ```
     curl -X POST http://127.0.0.1:5000/predict -H "Content-Type: application/json" -d "{\"message\": \"click here to win free prize\"}"
     ```

## Running Locally

### Dependencies

1. Clone the repository.
   ```
   git clone https://github.com/BilalM04/email-spam-classifier.git
   ```
2. Naviagte to the project directory.
   ```
   cd email-spam-classifier
   ```
3. Ensure you have Python and Jupyter Notebook installed.
4. Install project dependencies.
   ```
   pip install -r requirements.txt
   ```

### Jupyter Notebook

1. Launch the Jupyter Notebook server by running the following command.
   ```
   jupyter notebook
   ```
2. Open `EmailSpamClassifier.ipynb` in the Jupyter Notebook server.
3. Edit `input_mail` to test your own input.
   ```python
   input_mail = [""]
   ```
4. Execute the code to see the result.

### Flask API

1. Start the Flask server.
   ```
   python app.py
   ```
   Debug mode is off by default. For local development only, enable it with the `FLASK_DEBUG=1` environment variable; never enable it in production.
2. Use the same endpoints as described in the API Interface section, but for local use, the URL root will be `http://127.0.0.1:####/`, where `####` is the port number.

## Frontend

The frontend for this project is a web application built using React.js and styled with CSS. It allows users to input email messages and receive a classification of whether the email is spam or not. The frontend communicates with this backend API to utilize the machine learning model for classification. You can explore the frontend application and test its functionality by visiting the hosted site [here](https://bilalm04.github.io/mail-guard/). The source code for the frontend is available in a separate repository, which can be found [here](https://github.com/BilalM04/mail-guard).





