import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import EmailCard from './EmailCard';

const EmailList = ({ onEmailsLoaded }) => {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEmails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get('http://localhost:8000/emails');
      if (response.data.error && !response.data.emails.length) {
        setError(response.data.error);
      } else {
        setEmails(response.data.emails);
        if (onEmailsLoaded) onEmailsLoaded(response.data.emails);
      }
    } catch (err) {
      setError('Failed to fetch emails. Ensure backend is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmails();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-4">
        <RefreshCw className="w-10 h-10 animate-spin text-spam" />
        <p className="text-gray-400 animate-pulse font-mono">Scanning inbox...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Recent Emails</h2>
        <button 
          onClick={fetchEmails}
          className="flex items-center space-x-2 bg-surface hover:bg-gray-700 px-4 py-2 rounded-lg transition-colors border border-gray-700"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-900/20 border border-spam/50 text-spam p-4 rounded-xl flex items-center space-x-3">
          <AlertTriangle className="w-5 h-5" />
          <p>{error}</p>
        </div>
      )}

      {emails.length === 0 && !error && (
        <p className="text-gray-400 italic">No emails found.</p>
      )}

      <div className="grid gap-4">
        {emails.map((email) => (
          <EmailCard key={email.id} email={email} />
        ))}
      </div>
    </div>
  );
};

export default EmailList;
