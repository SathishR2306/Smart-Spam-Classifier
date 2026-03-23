from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import os

from model import spam_model
from gmail_service import fetch_latest_emails

app = FastAPI(title="Spam Detector API")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class EmailInput(BaseModel):
    text: str

class EmailBatchInput(BaseModel):
    emails: List[str]

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.post("/classify")
def classify_email(email: EmailInput):
    if not email.text.strip():
        raise HTTPException(status_code=400, detail="Empty text provided")
    result = spam_model.predict(email.text)
    return result

@app.post("/classify-bulk")
def classify_bulk(batch: EmailBatchInput):
    results = []
    for text in batch.emails:
        if text.strip():
            res = spam_model.predict(text)
            results.append(res)
        else:
            results.append({"label": "HAM", "confidence": 0, "trigger_words": []})
    return {"results": results}

@app.get("/emails")
def get_emails():
    # Will use dummy list if OAuth is not set up
    emails_list = fetch_latest_emails(max_results=20)
    for em in emails_list:
        combined_text = em['subject'] + " " + em['body']
        classification = spam_model.predict(combined_text)
        em['classification'] = classification
    return {"emails": emails_list}
