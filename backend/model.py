import joblib
import os
import re
import string
import nltk
from nltk.corpus import stopwords
from fastapi import HTTPException

def preprocess_text(text: str) -> str:
    text = text.lower()
    text = re.sub(f"[{re.escape(string.punctuation)}]", "", text)
    
    try:
        stop_words = set(stopwords.words('english'))
    except OSError:
        nltk.download('stopwords', quiet=True)
        stop_words = set(stopwords.words('english'))
        
    words = text.split()
    words = [w for w in words if w not in stop_words]
    return " ".join(words)

class SpamModel:
    def __init__(self):
        self.model = None
        self.vectorizer = None
        self.load_model()

    def load_model(self):
        model_path = os.path.join(os.path.dirname(__file__), 'model.pkl')
        vec_path = os.path.join(os.path.dirname(__file__), 'vectorizer.pkl')
        
        if os.path.exists(model_path) and os.path.exists(vec_path):
            self.model = joblib.load(model_path)
            self.vectorizer = joblib.load(vec_path)
        else:
            print("Model and vectorizer not found. Please train the model.")

    def predict(self, text: str):
        if not self.model or not self.vectorizer:
            # For development before training is done, return dummy prediction
            return {"label": "HAM", "confidence": 0.5, "trigger_words": []}
            
        cleaned_text = preprocess_text(text)
        features = self.vectorizer.transform([cleaned_text])
        prediction = self.model.predict(features)[0]
        prob = self.model.predict_proba(features)[0]
        
        return {
            "label": "SPAM" if prediction == 1 else "HAM",
            "confidence": round(float(max(prob)) * 100, 2),
            "trigger_words": self._get_trigger_words(cleaned_text) if prediction == 1 else []
        }
        
    def _get_trigger_words(self, cleaned_text: str):
        words = cleaned_text.split()
        trigger_words = []
        vocab = self.vectorizer.vocabulary_
        
        for word in words:
            if word in vocab:
                idx = vocab[word]
                spam_class_log_prob = self.model.feature_log_prob_[1][idx]
                ham_class_log_prob = self.model.feature_log_prob_[0][idx]
                if spam_class_log_prob > ham_class_log_prob:
                    trigger_words.append(word)
        return list(set(trigger_words[:10]))

spam_model = SpamModel()
