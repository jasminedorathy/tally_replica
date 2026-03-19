import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { groupAPI, ledgerAPI } from '../../services/api';

const CreateLedgerModal = ({ isOpen, onClose }) => {
  const [groups, setGroups] = useState([]);
  const [name, setName] = useState('');
  const [groupId, setGroupId] = useState('');
  const [openingBalance, setOpeningBalance] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const companyId = localStorage.getItem('companyId');

  useEffect(() => {
    if (isOpen && companyId) {
      groupAPI.getByCompany(companyId).then(res => {
        setGroups(res.data);
        if (res.data.length > 0) setGroupId(res.data[0].id);
      }).catch(err => console.error(err));
    }
  }, [isOpen, companyId]);

  if (!isOpen) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) { setError('Ledger name is required.'); return; }
    setSaving(true);
    try {
      await ledgerAPI.create({
        companyId,
        groupId,
        name: name.trim(),
        openingBalance: parseFloat(openingBalance) || 0
      });
      setName('');
      setOpeningBalance('');
      onClose();
    } catch (err) { setError(err.response?.data?.error || 'Failed to map ledger'); }
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 backdrop-blur-sm bg-[#0f172a]/40">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-float p-8 animate-fade-scale border border-gray-100">
        <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
            <h3 className="text-lg font-black text-[#1e3a8a] uppercase tracking-widest">Ledger Creation</h3>
            <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
               <X size={20} />
            </button>
        </div>
        
        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-xs font-bold rounded-lg border border-red-100">{error}</div>}
        
        <form onSubmit={handleSave} className="space-y-5">
           <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Ledger Name</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Sales Account" className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm font-semibold outline-none focus:border-[#1e3a8a] transition-all focus:ring-1 focus:ring-[#1e3a8a]" />
           </div>
           
           <div className="grid grid-cols-2 gap-5">
              <div>
                 <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Under Group</label>
                 <select value={groupId} onChange={e => setGroupId(e.target.value)} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm font-semibold outline-none focus:border-[#1e3a8a] transition-all focus:ring-1 focus:ring-[#1e3a8a] appearance-none bg-white">
                    {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                 </select>
              </div>
              <div>
                 <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Opening Balance (₹)</label>
                 <input type="number" value={openingBalance} onChange={e => setOpeningBalance(e.target.value)} placeholder="0.00" className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm font-semibold outline-none focus:border-[#1e3a8a] transition-all focus:ring-1 focus:ring-[#1e3a8a]" />
              </div>
           </div>
           
           <div className="pt-6 flex justify-end gap-3 mt-4">
               <button type="button" onClick={onClose} className="px-5 py-2.5 text-gray-500 text-xs font-bold tracking-widest uppercase hover:bg-gray-50 rounded-lg transition-colors border border-gray-200">Cancel</button>
               <button type="submit" disabled={saving} className="px-5 py-2.5 bg-[#1e3a8a] text-white rounded-lg text-xs font-black tracking-widest uppercase shadow hover:bg-blue-900 transition-colors disabled:opacity-50">{saving ? 'Saving...' : 'Create Ledger'}</button>
           </div>
        </form>
      </div>
    </div>
  );
};

export default CreateLedgerModal;
