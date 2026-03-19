import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../../services/api';

const ProfitLossView = () => {
  const [data, setData] = useState(null);
  const companyId = localStorage.getItem('companyId');

  useEffect(() => {
    if (companyId) reportsAPI.profitLoss(companyId).then(res => setData(res.data));
  }, [companyId]);

  if (!data) return <div className="p-20 text-center font-black animate-pulse">Computing Profit & Loss...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-up">
       <div className="bg-white rounded-4xl shadow-card border border-gray-100 overflow-hidden">
          <div className="p-6 bg-red-50/50 border-b border-red-100 font-black text-red-900 flex justify-between">
             <span>Expenses</span>
             <span>Amount</span>
          </div>
          <div className="p-6 space-y-4 min-h-[400px]">
             {data.expenses.map((e, i) => (
               <div key={i} className="flex justify-between text-sm font-bold text-ink-700">
                  <span>{e.Group ? e.Group.name : 'General'} : {e.name}</span>
                  <span>₹{parseFloat(e.balance).toLocaleString('en-IN')}</span>
               </div>
             ))}
             {data.netProfit > 0 && (
                <div className="pt-10 border-t border-gray-100 flex justify-between font-black text-emerald-600">
                   <span>Nett Profit</span>
                   <span>₹{data.netProfit.toLocaleString('en-IN')}</span>
                </div>
             )}
          </div>
       </div>

       <div className="bg-white rounded-4xl shadow-card border border-gray-100 overflow-hidden">
          <div className="p-6 bg-emerald-50/50 border-b border-emerald-100 font-black text-emerald-900 flex justify-between">
             <span>Incomes</span>
             <span>Amount</span>
          </div>
          <div className="p-6 space-y-4 min-h-[400px]">
             {data.incomes.map((e, i) => (
               <div key={i} className="flex justify-between text-sm font-bold text-ink-700">
                  <span>{e.Group ? e.Group.name : 'General'} : {e.name}</span>
                  <span>₹{Math.abs(parseFloat(e.balance)).toLocaleString('en-IN')}</span>
               </div>
             ))}
             {data.netProfit < 0 && (
                <div className="pt-10 border-t border-gray-100 flex justify-between font-black text-red-600">
                   <span>Nett Loss</span>
                   <span>₹{Math.abs(data.netProfit).toLocaleString('en-IN')}</span>
                </div>
             )}
          </div>
       </div>
    </div>
  );
};

export default ProfitLossView;
