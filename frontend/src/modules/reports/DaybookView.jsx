import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../../services/api';

const DaybookView = () => {
  const [vouchers, setVouchers] = useState([]);
  const companyId = localStorage.getItem('companyId');

  useEffect(() => {
    if (companyId) reportsAPI.daybook(companyId).then(res => setVouchers(res.data));
  }, [companyId]);

  return (
    <div className="bg-white rounded-4xl shadow-card border border-gray-100 overflow-hidden animate-fade-up">
       <div className="p-8 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-xl font-black text-ink-900">Daybook</h3>
       </div>
       <table className="w-full">
          <thead className="bg-surface-50 text-[10px] font-black uppercase text-ink-400">
             <tr>
                <th className="p-6 text-left">Date</th>
                <th className="p-6 text-left">Type</th>
                <th className="p-6 text-left">No.</th>
                <th className="p-6 text-left">Narration</th>
                <th className="p-6 text-right">Debit</th>
                <th className="p-6 text-right">Credit</th>
             </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm font-bold">
             {vouchers.map((v, i) => (
                <tr key={i} className="hover:bg-surface-50">
                   <td className="p-6">{new Date(v.date).toLocaleDateString('en-IN')}</td>
                   <td className="p-6 font-black text-primary-600">{v.voucherType}</td>
                   <td className="p-6">#{v.voucherNumber}</td>
                   <td className="p-6"><span className="text-xs italic opacity-60 truncate block max-w-xs">{v.narration}</span></td>
                   <td className="p-6 text-right">₹{v.Transactions.reduce((s,t) => s+t.debit, 0).toLocaleString('en-IN')}</td>
                   <td className="p-6 text-right">₹{v.Transactions.reduce((s,t) => s+t.credit, 0).toLocaleString('en-IN')}</td>
                </tr>
             ))}
          </tbody>
       </table>
    </div>
  );
};

export default DaybookView;
