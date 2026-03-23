import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ShieldCheck, ShieldAlert } from 'lucide-react';

const EmailCard = ({ email }) => {
  const [expanded, setExpanded] = useState(false);

  const { classification } = email;
  const isSpam = classification && classification.label === 'SPAM';
  const confidence = classification ? classification.confidence : 0;
  
  const formatDate = (dateStr) => {
    try {
      return new Date(dateStr).toLocaleString();
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="glass-card overflow-hidden transition-all duration-300">
      <div 
        className="p-4 md:p-6 cursor-pointer hover:bg-white/5 transition-colors flex flex-col md:flex-row gap-4 items-start md:items-center justify-between"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex-1 min-w-0 pr-4">
          <div className="flex items-center space-x-3 mb-1">
            <span className="font-semibold truncate max-w-xs">{email.sender}</span>
            <span className="text-xs text-gray-500 font-mono">{formatDate(email.date)}</span>
          </div>
          <h3 className="font-medium text-lg mb-1 truncate">{email.subject}</h3>
          {!expanded && (
            <p className="text-gray-400 text-sm truncate">{email.snippet}</p>
          )}
        </div>

        <div className="flex items-center space-x-4 shrink-0">
          {classification && (
            <div className={`flex flex-col items-end ${isSpam ? 'text-spam' : 'text-ham'}`}>
              <div className="flex items-center space-x-2 font-bold mb-1">
                {isSpam ? <ShieldAlert className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                <span>{classification.label}</span>
              </div>
              <div className="text-xs font-mono bg-black/40 px-2 py-1 rounded">
                conf: {confidence}%
              </div>
            </div>
          )}
          
          <button className="text-gray-400 hover:text-white p-2 flex items-center justify-center shrink-0">
            {expanded ? <ChevronUp /> : <ChevronDown />}
          </button>
        </div>
      </div>

      <div 
        className={`bg-black/30 px-4 md:px-6 transition-all duration-500 ease-in-out overflow-hidden ${
          expanded ? 'max-h-[1000px] py-6 opacity-100' : 'max-h-0 py-0 opacity-0'
        }`}
      >
        <div className="font-mono text-sm text-gray-300 whitespace-pre-wrap">
          {email.body}
        </div>
        
        {isSpam && classification.trigger_words?.length > 0 && (
          <div className="mt-6 p-4 bg-spam/10 border border-spam/30 rounded-lg">
            <h4 className="text-spam text-sm font-semibold mb-2">Suspicious Triggers</h4>
            <div className="flex flex-wrap gap-2">
              {classification.trigger_words.map((word, i) => (
                <span key={i} className="bg-spam/20 text-spam text-xs px-2 py-1 rounded font-mono">
                  {word}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      
      <div className={`h-1 w-full ${isSpam ? 'bg-spam' : 'bg-ham'}`} />
    </div>
  );
};

export default EmailCard;
