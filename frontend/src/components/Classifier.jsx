import React, { useState } from 'react';
import axios from 'axios';
import { Send, ScanSearch, ShieldAlert, ShieldCheck } from 'lucide-react';

const Classifier = () => {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleClassify = async () => {
    if (!text.trim()) return;
    
    setLoading(true);
    setResult(null);
    try {
      const res = await axios.post('http://localhost:8000/classify', { text });
      setResult(res.data);
    } catch (err) {
      console.error(err);
      alert('Failed to classify text. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const isSpam = result?.label === 'SPAM';

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="glass-card p-6">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <ScanSearch className="w-6 h-6 text-blue-400" />
          Text Scanner
        </h2>
        <p className="text-gray-400 mb-4 font-mono text-sm">
          Paste any raw email text below to run it through the Naive Bayes model.
        </p>
        
        <textarea
          className="w-full h-64 bg-black/50 border border-surface rounded-xl p-4 text-gray-200 font-mono text-sm focus:outline-none focus:border-blue-500 transition-colors resize-none mb-4"
          placeholder="Enter email content here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        
        <div className="flex justify-end">
          <button
            onClick={handleClassify}
            disabled={loading || !text.trim()}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-semibold flex items-center space-x-2 transition-transform active:scale-95"
          >
            {loading ? (
              <ScanSearch className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
            <span>{loading ? 'Analyzing...' : 'Analyze Text'}</span>
          </button>
        </div>
      </div>

      {result && (
        <div className={`glass-card p-6 animate-in slide-in-from-bottom-4 duration-500 border-l-4 ${isSpam ? 'border-l-spam' : 'border-l-ham'}`}>
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center space-x-4">
              <div className={`p-4 rounded-full ${isSpam ? 'bg-spam/20 text-spam' : 'bg-ham/20 text-ham'}`}>
                {isSpam ? <ShieldAlert className="w-8 h-8" /> : <ShieldCheck className="w-8 h-8" />}
              </div>
              <div>
                <h3 className={`text-2xl font-bold ${isSpam ? 'text-spam' : 'text-ham'}`}>
                  {result.label} DETECTED
                </h3>
                <p className="text-gray-400">Confidence Score: <span className="font-mono text-white">{result.confidence}%</span></p>
              </div>
            </div>

            <div className="flex-1 w-full max-w-xs">
              <div className="h-4 w-full bg-surface rounded-full overflow-hidden flex">
                <div 
                  className={`h-full ${isSpam ? 'bg-spam' : 'bg-ham'} transition-all duration-1000 ease-out`}
                  style={{ width: `${result.confidence}%` }}
                />
              </div>
            </div>
          </div>

          {isSpam && result.trigger_words?.length > 0 && (
            <div className="mt-6 pt-6 border-t border-surface">
              <h4 className="text-spam text-sm font-semibold mb-3">Model Triggers</h4>
              <div className="flex flex-wrap gap-2">
                {result.trigger_words.map((word, i) => (
                  <span key={i} className="bg-spam/20 border border-spam/30 text-spam px-3 py-1 rounded-full text-sm font-mono">
                    {word}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Classifier;
