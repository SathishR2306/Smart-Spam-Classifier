import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
import joblib
import urllib.request
import zipfile
import os
import nltk
from model import preprocess_text

nltk.download('stopwords')

def download_dataset():
    url = "https://archive.ics.uci.edu/ml/machine-learning-databases/00228/smsspamcollection.zip"
    file_name = "smsspamcollection.zip"
    if not os.path.exists("SMSSpamCollection"):
        print("Downloading dataset...")
        urllib.request.urlretrieve(url, file_name)
        with zipfile.ZipFile(file_name, 'r') as zip_ref:
            zip_ref.extractall(".")
        os.remove(file_name)
    else:
        print("Dataset already exists.")

def train():
    download_dataset()
    print("Loading dataset...")
    df = pd.read_csv('SMSSpamCollection', sep='\t', header=None, names=['label', 'text'])
    
    print("Preprocessing text...")
    df['text'] = df['text'].apply(preprocess_text)
    
    # spam=1, ham=0
    df['label'] = df['label'].map({'spam': 1, 'ham': 0})
    
    print("Vectorizing...")
    vectorizer = TfidfVectorizer(max_features=3000)
    X = vectorizer.fit_transform(df['text'])
    y = df['label']
    
    print("Training Naive Bayes...")
    model = MultinomialNB()
    model.fit(X, y)
    
    print("Saving model files...")
    joblib.dump(model, 'model.pkl')
    joblib.dump(vectorizer, 'vectorizer.pkl')
    
    print("Training complete!")

if __name__ == "__main__":
    train()
