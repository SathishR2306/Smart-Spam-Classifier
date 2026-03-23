import React, { useState } from 'react';
import { Mail, ShieldAlert, Activity } from 'lucide-react';
import EmailList from './components/EmailList';
import Classifier from './components/Classifier';
import Stats from './components/Stats';

function App() {
  const [activeTab, setActiveTab] = useState('inbox');
  const [classifiedEmails, setClassifiedEmails] = useState([]);

  return (
    <div className="min-h-screen bg-background text-white p-4 md:p-8 font-sans">
      <header className="max-w-6xl mx-auto mb-8 flex flex-col md:flex-row items-center justify-between">
        <div className="flex items-center space-x-3 mb-4 md:mb-0">
          <ShieldAlert className="w-10 h-10 text-spam" />
          <h1 className="text-3xl font-bold tracking-tight">Spam<span className="text-spam">Guard</span></h1>
        </div>
        
        <nav className="flex space-x-2 bg-card p-1 rounded-xl border border-surface">
          <button 
            onClick={() => setActiveTab('inbox')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
              activeTab === 'inbox' ? 'bg-surface text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>Inbox Scan</span>
          </button>
          <button 
            onClick={() => setActiveTab('classify')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
              activeTab === 'classify' ? 'bg-surface text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Manual Classify</span>
          </button>
          <button 
            onClick={() => setActiveTab('stats')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all ${
              activeTab === 'stats' ? 'bg-surface text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Stats</span>
          </button>
        </nav>
      </header>

      <main className="max-w-6xl mx-auto">
        {activeTab === 'inbox' && <EmailList onEmailsLoaded={setClassifiedEmails} />}
        {activeTab === 'classify' && <Classifier />}
        {activeTab === 'stats' && <Stats emails={classifiedEmails} />}
      </main>
    </div>
  );
}

export default App;
