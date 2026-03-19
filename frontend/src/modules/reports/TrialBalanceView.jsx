import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../../services/api';

const TrialBalanceView = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const companyId = localStorage.getItem('companyId');

  useEffect(() => {
    if (companyId) reportsAPI.trialBalance(companyId).then(res => { setData(res.data); setLoading(false); });
  }, [companyId]);

  return (
    <div className="bg-white rounded-4xl shadow-card border border-gray-100 overflow-hidden animate-fade-up">
      <div className="p-8 border-b border-gray-100 flex justify-between items-center">
        <h3 className="text-xl font-black text-ink-900 tracking-tight">Trial Balance</h3>
        <span className="text-xs font-bold text-ink-400">As on {new Date().toLocaleDateString('en-IN')}</span>
      </div>
      <table className="w-full">
        <thead className="bg-surface-50 text-[10px] font-black uppercase text-ink-400">
           <tr>
             <th className="p-6 text-left">Particulars</th>
             <th className="p-6 text-right w-48 border-l border-gray-100">Debit (₹)</th>
             <th className="p-6 text-right w-48 border-l border-gray-100">Credit (₹)</th>
           </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 text-sm font-bold">
           {loading ? <tr><td colSpan="3" className="p-10 text-center animate-pulse">Loading...</td></tr> : 
            data.map((row, i) => (
             <tr key={i} className="hover:bg-surface-50 transition-colors">
               <td className="p-6 text-ink-700">{row.name}</td>
               <td className="p-6 text-right border-l border-gray-100">{row.debit > 0 ? row.debit.toLocaleString('en-IN') : '-'}</td>
               <td className="p-6 text-right border-l border-gray-100">{row.credit > 0 ? row.credit.toLocaleString('en-IN') : '-'}</td>
             </tr>
           ))}
        </tbody>
      </table>
    </div>
  );
};

export default TrialBalanceView;
