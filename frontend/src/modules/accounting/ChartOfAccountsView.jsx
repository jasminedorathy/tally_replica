import React, { useState, useEffect } from 'react';
import { PlusCircle } from 'lucide-react';
import { groupAPI, ledgerAPI } from '../../services/api';

const ChartOfAccountsView = ({ onCreateLedger }) => {
  const [groups, setGroups] = useState([]);
  const [ledgers, setLedgers] = useState([]);
  const [loading, setLoading] = useState(true);
  const companyId = localStorage.getItem('companyId');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [gRes, lRes] = await Promise.all([
          groupAPI.getByCompany(companyId),
          ledgerAPI.getByCompany(companyId)
        ]);
        setGroups(gRes.data);
        setLedgers(lRes.data);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    if (companyId) fetchData();
  }, [companyId]);

  const groupedData = groups
    .filter(g => g.category === 'Primary')
    .map(g => ({
      name: g.name,
      nature: g.nature,
      items: ledgers.filter(l => {
        if (l.GroupId === g.id) return true;
        const subGroupIds = groups.filter(sg => sg.parent_id === g.id).map(sg => sg.id);
        return subGroupIds.includes(l.GroupId);
      })
    }))
    .filter(g => g.items.length > 0);

  return (
    <div className="space-y-8 animate-fade-up">
       <div className="bg-white p-10 rounded-4xl border border-gray-100 shadow-card">
          <div className="flex justify-between items-center mb-10 pb-6 border-b border-gray-50">
             <div>
                <h3 className="text-2xl font-black text-ink-900 tracking-tight">Chart of Accounts</h3>
                <p className="text-sm text-ink-400 font-medium">{ledgers.length} ledgers across {groups.length} groups</p>
             </div>
             <button onClick={onCreateLedger} className="bg-ink-900 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg flex items-center gap-2">
                <PlusCircle size={14} /> Create Ledger
             </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
             {groupedData.map((group, idx) => (
                <div key={idx}>
                   <div className="flex items-center gap-3 mb-4">
                      <div className={`w-2 h-6 rounded-full ${group.nature === 'Assets' ? 'bg-emerald-500' : 'bg-red-400'}`} />
                      <h4 className="font-black text-ink-800 uppercase tracking-tight text-sm">{group.name}</h4>
                   </div>
                   <div className="space-y-3 pl-5 border-l border-gray-100 italic text-xs font-bold text-ink-400">
                      {group.items.map((item, i) => (
                         <div key={i} className="flex justify-between">
                            <span>{item.name}</span>
                            <span className="text-ink-300">₹{parseFloat(item.currentBalance || 0).toLocaleString('en-IN')}</span>
                         </div>
                      ))}
                   </div>
                </div>
             ))}
          </div>
       </div>
    </div>
  );
};

export default ChartOfAccountsView;
