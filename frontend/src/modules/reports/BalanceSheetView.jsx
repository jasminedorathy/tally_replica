import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../../services/api';

const BalanceSheetView = () => {
  const [data, setData] = useState(null);
  const companyId = localStorage.getItem('companyId');

  useEffect(() => {
    if (companyId) reportsAPI.balanceSheet(companyId).then(res => setData(res.data));
  }, [companyId]);

  if (!data) return <div className="p-20 text-center font-black animate-pulse">Structuring Balance Sheet...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-up">
       <div className="bg-white rounded-4xl shadow-card border border-gray-100 overflow-hidden">
          <div className="p-6 bg-ink-900 text-white font-black flex justify-between rounded-t-4xl">
             <span>Liabilities</span>
             <span>Amount</span>
          </div>
          <div className="p-6 space-y-4 min-h-[400px]">
             {data.liabilities.map((l, i) => (
               <div key={i} className="flex justify-between text-sm font-extrabold text-ink-800">
                  <span>{l.name}</span>
                  <span>₹{Math.abs(parseFloat(l.totalBalance)).toLocaleString('en-IN')}</span>
               </div>
             ))}
          </div>
          <div className="p-6 bg-surface-50 border-t border-gray-100 flex justify-between font-black text-lg">
             <span>Total</span>
             <span>₹{Math.abs(data.totalLiabilities).toLocaleString('en-IN')}</span>
          </div>
       </div>

       <div className="bg-white rounded-4xl shadow-card border border-gray-100 overflow-hidden">
          <div className="p-6 bg-primary-600 text-white font-black flex justify-between rounded-t-4xl">
             <span>Assets</span>
             <span>Amount</span>
          </div>
          <div className="p-6 space-y-4 min-h-[400px]">
             {data.assets.map((a, i) => (
               <div key={i} className="flex justify-between text-sm font-extrabold text-ink-800">
                  <span>{a.name}</span>
                  <span>₹{parseFloat(a.totalBalance).toLocaleString('en-IN')}</span>
               </div>
             ))}
          </div>
          <div className="p-6 bg-surface-50 border-t border-gray-100 flex justify-between font-black text-lg">
             <span>Total</span>
             <span>₹{data.totalAssets.toLocaleString('en-IN')}</span>
          </div>
       </div>
    </div>
  );
};

export default BalanceSheetView;
