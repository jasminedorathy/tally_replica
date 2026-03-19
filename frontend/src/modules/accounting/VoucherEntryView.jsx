import React, { useState, useEffect } from 'react';
import { Plus, Trash2, ArrowRight, CheckCircle2, AlertCircle, FileText, Calendar } from 'lucide-react';
import { ledgerAPI, voucherAPI } from '../../services/api';

const VoucherEntryView = ({ onSaveSuccess }) => {
  const [ledgers, setLedgers] = useState([]);
  const [entries, setEntries] = useState([
     { id: Date.now(), ledgerId: '', debit: '', credit: '' },
     { id: Date.now() + 1, ledgerId: '', debit: '', credit: '' }
  ]);
  const [narration, setNarration] = useState('');
  const [voucherType, setVoucherType] = useState('Journal');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const companyId = localStorage.getItem('companyId');

  useEffect(() => {
    if (companyId) {
      ledgerAPI.getByCompany(companyId).then(res => setLedgers(res.data)).catch(console.error);
    }
  }, [companyId]);

  const totalDebit = entries.reduce((sum, e) => sum + parseFloat(e.debit || 0), 0);
  const totalCredit = entries.reduce((sum, e) => sum + parseFloat(e.credit || 0), 0);
  const diff = Math.abs(totalDebit - totalCredit);
  const isBalanced = diff < 0.01 && totalDebit > 0 && totalCredit > 0;

  const updateEntry = (id, field, value) => {
    setEntries(entries.map(e => {
      if (e.id === id) {
         if (field === 'debit' && value !== '') return { ...e, [field]: value, credit: '' };
         if (field === 'credit' && value !== '') return { ...e, [field]: value, debit: '' };
         return { ...e, [field]: value };
      }
      return e;
    }));
  };

  const addLine = () => setEntries([...entries, { id: Date.now(), ledgerId: '', debit: '', credit: '' }]);
  const removeLine = (id) => entries.length > 2 && setEntries(entries.filter(e => e.id !== id));

  const handleSave = async () => {
    if (!isBalanced) return setError('Ensure debits equal credits before posting.');
    const missingLedgers = entries.some(e => (!e.debit && !e.credit) || (parseFloat(e.debit || 0) > 0 && !e.ledgerId) || (parseFloat(e.credit || 0) > 0 && !e.ledgerId));
    if (missingLedgers) return setError('Please select a ledger for all entered amounts.');

    setSaving(true);
    setError('');
    try {
      await voucherAPI.create({
        companyId,
        voucherType,
        date: new Date(date).toISOString(),
        narration,
        entries: entries.filter(e => parseFloat(e.debit || 0) > 0 || parseFloat(e.credit || 0) > 0).map(e => ({
          ledgerId: e.ledgerId,
          debit: parseFloat(e.debit || 0),
          credit: parseFloat(e.credit || 0)
        }))
      });
      setEntries([{ id: Date.now(), ledgerId: '', debit: '', credit: '' }, { id: Date.now()+1, ledgerId: '', debit: '', credit: '' }]);
      setNarration('');
      if (onSaveSuccess) onSaveSuccess();
    } catch (err) { setError(err.response?.data?.error || 'Save failed'); }
    setSaving(false);
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-up font-sans text-gray-900 pb-20">
       
       {/* Top Header Card */}
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 border-b border-gray-200 pb-6">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-[#0f172a]">New Journal Entry</h1>
            <p className="text-sm font-medium text-gray-500 mt-1">Record manual accounting transactions into the general ledger.</p>
          </div>
          <div className="flex items-center gap-3">
             <div className="flex items-center border border-gray-200 bg-white rounded-xl shadow-sm px-4 py-2 hover:border-blue-500 transition-colors focus-within:ring-2 focus-within:ring-blue-100">
                <FileText size={16} className="text-gray-400 mr-2" />
                <select value={voucherType} onChange={e => setVoucherType(e.target.value)} className="bg-transparent text-sm font-bold text-[#0f172a] outline-none cursor-pointer">
                   {['Journal', 'Payment', 'Receipt', 'Sales', 'Purchase', 'Contra'].map(t => <option key={t} value={t}>{t} Voucher</option>)}
                </select>
             </div>
             <div className="flex items-center border border-gray-200 bg-white rounded-xl shadow-sm px-4 py-2 hover:border-blue-500 transition-colors focus-within:ring-2 focus-within:ring-blue-100">
                <Calendar size={16} className="text-gray-400 mr-2" />
                <input type="date" value={date} onChange={e => setDate(e.target.value)} className="bg-transparent text-sm font-bold text-[#0f172a] outline-none" />
             </div>
          </div>
       </div>

       {error && (
         <div className="mb-6 bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl flex items-center gap-3 shadow-sm animate-fade-scale">
            <AlertCircle size={18} />
            <p className="text-sm font-bold">{error}</p>
         </div>
       )}

       {/* Editor Workspace Card */}
       <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden flex flex-col">
          
          <div className="overflow-x-auto">
             <table className="w-full text-left border-collapse">
                <thead>
                   <tr className="bg-gray-50/80 text-[10px] font-black uppercase tracking-widest text-gray-500 border-b border-gray-100">
                      <th className="px-6 py-4 w-12 text-center">#</th>
                      <th className="px-6 py-4">Account (Ledger)</th>
                      <th className="px-6 py-4 w-48 text-right">Debit (₹)</th>
                      <th className="px-6 py-4 w-48 text-right">Credit (₹)</th>
                      <th className="px-6 py-4 w-16 text-center"></th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                   {entries.map((entry, idx) => (
                      <tr key={entry.id} className="group hover:bg-gray-50/50 transition-colors">
                         <td className="px-6 py-3 text-xs font-bold text-gray-400 text-center">{idx + 1}</td>
                         <td className="px-6 py-3">
                            <select 
                               value={entry.ledgerId} 
                               onChange={e => updateEntry(entry.id, 'ledgerId', e.target.value)}
                               className="w-full bg-transparent text-sm font-semibold text-[#0f172a] outline-none cursor-pointer py-1.5 px-2 rounded hover:bg-gray-100 focus:bg-white focus:ring-2 focus:ring-[#1e3a8a] transition-all"
                            >
                               <option value="" disabled>Select an account...</option>
                               {ledgers.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                            </select>
                         </td>
                         <td className="px-6 py-3">
                            <input 
                               type="number" 
                               value={entry.debit} 
                               onChange={e => updateEntry(entry.id, 'debit', e.target.value)}
                               placeholder="0.00"
                               className="w-full text-right bg-transparent text-sm font-bold text-[#0f172a] placeholder-gray-300 outline-none py-1.5 px-2 rounded hover:bg-gray-100 focus:bg-white focus:ring-2 focus:ring-[#1e3a8a] transition-all"
                            />
                         </td>
                         <td className="px-6 py-3">
                            <input 
                               type="number" 
                               value={entry.credit} 
                               onChange={e => updateEntry(entry.id, 'credit', e.target.value)}
                               placeholder="0.00"
                               className="w-full text-right bg-transparent text-sm font-bold text-[#0f172a] placeholder-gray-300 outline-none py-1.5 px-2 rounded hover:bg-gray-100 focus:bg-white focus:ring-2 focus:ring-[#1e3a8a] transition-all"
                            />
                         </td>
                         <td className="px-6 py-3 text-center">
                            <button 
                               onClick={() => removeLine(entry.id)}
                               disabled={entries.length <= 2}
                               className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-300"
                            >
                               <Trash2 size={16} />
                            </button>
                         </td>
                      </tr>
                   ))}
                </tbody>
             </table>
          </div>

          <div className="p-4 border-t border-gray-100 bg-gray-50/30">
             <button onClick={addLine} className="text-xs font-bold text-[#1e3a8a] hover:text-blue-800 flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors">
                <Plus size={14} /> Add new line
             </button>
          </div>

          {/* Aggregation & Action Footer */}
          <div className="bg-gray-50 p-6 md:p-8 border-t border-gray-200">
             <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8">
                
                <div className="w-full lg:w-1/2">
                   <label className="block text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">Internal Narration / Notes</label>
                   <textarea 
                      value={narration} 
                      onChange={e => setNarration(e.target.value)}
                      placeholder="Add memo here..."
                      rows={2}
                      className="w-full resize-none bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-[#0f172a] outline-none focus:border-[#1e3a8a] focus:ring-1 focus:ring-[#1e3a8a] transition-all shadow-sm"
                   />
                </div>

                <div className="w-full lg:w-[45%] bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                   <div className="flex justify-between items-center mb-3">
                      <span className="text-xs font-bold text-gray-500">Total Debit</span>
                      <span className="text-sm font-black text-[#0f172a]">₹{totalDebit.toLocaleString('en-IN', {minimumFractionDigits:2})}</span>
                   </div>
                   <div className="flex justify-between items-center mb-4">
                      <span className="text-xs font-bold text-gray-500">Total Credit</span>
                      <span className="text-sm font-black text-[#0f172a]">₹{totalCredit.toLocaleString('en-IN', {minimumFractionDigits:2})}</span>
                   </div>
                   
                   <div className={`flex justify-between items-center p-3 rounded-lg border ${isBalanced ? 'bg-green-50 border-green-100 text-green-700' : 'bg-red-50 border-red-100 text-red-600'} transition-colors`}>
                      <div className="flex items-center gap-2">
                         {isBalanced ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                         <span className="text-xs font-black uppercase tracking-widest">{isBalanced ? 'Balanced' : 'Imbalance'}</span>
                      </div>
                      <span className="text-sm font-black">₹{diff.toLocaleString('en-IN', {minimumFractionDigits:2})}</span>
                   </div>

                   <button 
                      onClick={handleSave} 
                      disabled={saving || !isBalanced} 
                      className="w-full mt-4 flex items-center justify-center gap-2 py-3.5 bg-[#0f172a] hover:bg-[#1e3a8a] text-white rounded-xl font-bold text-sm tracking-wide shadow-lg shadow-blue-900/20 transition-all focus:ring-4 focus:ring-blue-100 disabled:opacity-50 disabled:cursor-not-allowed group"
                   >
                      {saving ? 'Processing...' : 'Post Journal Entry'}
                      {!saving && <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />}
                   </button>
                </div>

             </div>
          </div>

       </div>
    </div>
  );
};

export default VoucherEntryView;
