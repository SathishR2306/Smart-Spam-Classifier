import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ShieldAlert, ShieldCheck, Mail } from 'lucide-react';

const Stats = ({ emails }) => {
  if (!emails || emails.length === 0) {
    return (
      <div className="glass-card p-12 text-center text-gray-400">
        <p>No data available. Scan inbox first to generate stats.</p>
      </div>
    );
  }

  const validEmails = emails.filter(e => e.classification);
  const total = validEmails.length;
  
  let spamCount = 0;
  let hamCount = 0;
  let totalConf = 0;

  validEmails.forEach(e => {
    if (e.classification.label === 'SPAM') {
      spamCount++;
    } else {
      hamCount++;
    }
    totalConf += e.classification.confidence;
  });

  const avgConf = total > 0 ? (totalConf / total).toFixed(1) : 0;

  const data = [
    { name: 'Safe (HAM)', value: hamCount, color: '#00e5a0' },
    { name: 'Threat (SPAM)', value: spamCount, color: '#ff4d6d' }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 flex items-center space-x-4">
          <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl">
            <Mail className="w-8 h-8" />
          </div>
          <div>
            <p className="text-gray-400 text-sm">Total Analyzed</p>
            <p className="text-3xl font-bold font-mono">{total}</p>
          </div>
        </div>
        
        <div className="glass-card p-6 flex items-center space-x-4">
          <div className="p-3 bg-ham/20 text-ham rounded-xl">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <p className="text-gray-400 text-sm">Safe Emails</p>
            <p className="text-3xl font-bold font-mono text-ham">{hamCount}</p>
          </div>
        </div>

        <div className="glass-card p-6 flex items-center space-x-4">
          <div className="p-3 bg-spam/20 text-spam rounded-xl">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <p className="text-gray-400 text-sm">Spam Detected</p>
            <p className="text-3xl font-bold font-mono text-spam">{spamCount}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6 h-96 flex flex-col">
          <h3 className="text-xl font-bold mb-6">Distribution Map</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#15151e', borderColor: '#1f1f2e', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff', border: 'none' }}
                />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-6 flex flex-col justify-center items-center text-center">
          <h3 className="text-xl font-bold mb-2">Model Confidence</h3>
          <p className="text-gray-400 mb-8 max-w-sm">
            Average confidence score across all classified emails in the current batch.
          </p>
          <div className="relative">
            <svg className="w-48 h-48 transform -rotate-90">
              <circle
                cx="96"
                cy="96"
                r="88"
                stroke="#1f1f2e"
                strokeWidth="12"
                fill="none"
              />
              <circle
                cx="96"
                cy="96"
                r="88"
                stroke="#3b82f6"
                strokeWidth="12"
                fill="none"
                strokeDasharray="553"
                strokeDashoffset={553 - (553 * avgConf) / 100}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              <span className="text-4xl font-bold font-mono">{avgConf}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stats;
