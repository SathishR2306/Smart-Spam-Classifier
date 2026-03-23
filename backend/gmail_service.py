import os
import base64
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
import time

SCOPES = ['https://www.googleapis.com/auth/gmail.readonly']

def get_gmail_service():
    creds = None
    creds_path = os.path.join(os.path.dirname(__file__), 'credentials.json.json')
    token_path = os.path.join(os.path.dirname(__file__), 'token.json')
    
    if os.path.exists(token_path):
        creds = Credentials.from_authorized_user_file(token_path, SCOPES)
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not os.path.exists(creds_path):
                return None
            try:
                flow = InstalledAppFlow.from_client_secrets_file(creds_path, SCOPES)
                creds = flow.run_local_server(port=0)
            except Exception as e:
                print("Error initializing OAuth Flow:", e)
                return None
        with open(token_path, 'w') as token:
            token.write(creds.to_json())
            
    try:
        service = build('gmail', 'v1', credentials=creds)
        return service
    except Exception as e:
        print("Error building service:", e)
        return None

def fetch_latest_emails(max_results=20):
    service = get_gmail_service()
    if not service:
        # Fallback to dummy data for ease of demonstration without Google OAuth setup
        time.sleep(1) # simulate network request
        return get_dummy_emails()
        
    try:
        results = service.users().messages().list(userId='me', maxResults=max_results).execute()
        messages = results.get('messages', [])
        
        email_list = []
        for msg in messages:
            try:
                msg_data = service.users().messages().get(userId='me', id=msg['id'], format='full').execute()
                
                payload = msg_data.get('payload', {})
                headers = payload.get('headers', [])
                
                subject = next((h['value'] for h in headers if h['name'] == 'Subject'), 'No Subject')
                sender = next((h['value'] for h in headers if h['name'] == 'From'), 'Unknown Sender')
                date = next((h['value'] for h in headers if h['name'] == 'Date'), 'Unknown Date')
                
                snippet = msg_data.get('snippet', '')
                body = ''
                parts = [payload]
                
                while parts:
                    part = parts.pop(0)
                    if part.get('parts'):
                        parts.extend(part['parts'])
                    elif part.get('body') and part['body'].get('data'):
                        if part.get('mimeType') == 'text/plain':
                            data = part['body']['data']
                            body = base64.urlsafe_b64decode(data).decode('utf-8', errors='ignore')
                            break
                            
                if not body:
                    body = snippet
                    
                email_list.append({
                    "id": msg['id'],
                    "sender": sender,
                    "subject": subject,
                    "snippet": snippet,
                    "body": body,
                    "date": date
                })
            except Exception as e:
                print(f"Error reading msg: {e}")
                
        return email_list
    except Exception as e:
        print(f"Error fetching emails list: {e}")
        return get_dummy_emails()

def get_dummy_emails():
    return [
        {
            "id": "1",
            "sender": "Nigerian Prince <prince@nigeria.com>",
            "subject": "URGENT INVESTMENT OPPORTUNITY",
            "snippet": "I need your help to transfer $10,000,000...",
            "body": "I am a prince and I need your help to transfer $10,000,000 to your account. Please send me your bank details immediately to receive your share of 50%.",
            "date": "2023-10-25T10:00:00Z"
        },
        {
            "id": "2",
            "sender": "GitHub <noreply@github.com>",
            "subject": "[GitHub] Please review pull request #123",
            "snippet": "You have been requested to review a PR...",
            "body": "You have been requested to review a pull request in the spam-detector repo. Click here to view the PR and leave your comments.",
            "date": "2023-10-25T11:30:00Z"
        },
        {
            "id": "3",
            "sender": "Amazon Deals <deals@amazon-special.promo.com>",
            "subject": "You won a $1000 Amazon Gift Card!!!",
            "snippet": "Congratulations! You are the lucky winner...",
            "body": "Congratulations! You are the lucky winner of our daily giveaway. Click the link below to claim your $1000 Amazon Gift card now before it expires in 2 hours!!!",
            "date": "2023-10-26T08:15:00Z"
        },
        {
            "id": "4",
            "sender": "HR Dept <hr@company.com>",
            "subject": "Important Meeting Update",
            "snippet": "The all-hands meeting has been moved to 3 PM tomorrow.",
            "body": "Hi team, please note that the all-hands meeting has been moved to 3 PM tomorrow. The Zoom link remains the same. Regards, HR.",
            "date": "2023-10-26T09:00:00Z"
        }
    ]
