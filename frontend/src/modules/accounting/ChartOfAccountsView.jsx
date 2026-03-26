import React, { useState, useEffect } from 'react';
import { 
    ChevronRight, ChevronDown, Plus, 
    RefreshCcw, Search, MoreHorizontal, 
    Wallet, Shield, ArrowUpRight, ArrowDownRight, Activity, BarChart4,
    Folder, FileText, CornerDownRight
} from 'lucide-react';
import { groupAPI, ledgerAPI } from '../../services/api';

const ChartOfAccountsView = () => {
    const [groups, setGroups] = useState([]);
    const [expandedGroups, setExpandedGroups] = useState(new Set());
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [showDrawer, setShowDrawer] = useState(false);
    
    // Flattened list for the Parent select dropdown
    const [flatGroupList, setFlatGroupList] = useState([]);
    
    const [formData, setFormData] = useState({ name: '', nature: 'Assets', type: 'Ledger', parent_id: '' });
    const companyId = localStorage.getItem('companyId');

    const buildHierarchy = (flatGroups) => {
        const map = {};
        flatGroups.forEach(g => map[g.id] = { ...g, children: [] });
        const roots = [];
        flatGroups.forEach(g => {
            if (g.parent_id && map[g.parent_id]) {
                map[g.parent_id].children.push(map[g.id]);
            } else {
                roots.push(map[g.id]);
            }
        });
        return roots;
    };

    const fetchData = async () => {
        if (!companyId) return;
        setLoading(true);
        try {
            const res = await groupAPI.getByCompany(companyId);
            const flat = res.data || [];
            
            // Auto-sort alphabetically for absolute professionalism
            const sortedFlat = flat.sort((a,b) => a.name.localeCompare(b.name));
            
            setFlatGroupList(sortedFlat);
            setGroups(buildHierarchy(sortedFlat));
        } catch (err) { console.error(err); }
        setLoading(false);
    };

    useEffect(() => { Object.keys(companyId || {}).length > 0 && fetchData(); }, [companyId]);

    const toggleGroup = (e, id) => {
        e.stopPropagation();
        const newSet = new Set(expandedGroups);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setExpandedGroups(newSet);
    };

    const matchesSearch = (item) => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        const selfMatch = item.name.toLowerCase().includes(q);
        const childMatch = item.children?.some(c => matchesSearch(c));
        const ledgerMatch = item.Ledgers?.some(l => l.name.toLowerCase().includes(q));
        return selfMatch || childMatch || ledgerMatch;
    };

    const highlightText = (text, query) => {
        if (!query) return text;
        const parts = text.split(new RegExp(`(${query})`, 'gi'));
        return (
            <span>
                {parts.map((part, i) => 
                    part.toLowerCase() === query.toLowerCase() 
                    ? <span key={i} className="bg-blue-100 text-blue-900 px-0.5 rounded font-bold">{part}</span> 
                    : part
                )}
            </span>
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = { ...formData, CompanyId: companyId };
            // Standardize empty parent_id to null
            if (!payload.parent_id) payload.parent_id = null;

            if (formData.type === 'Group') {
                await groupAPI.create(payload);
            } else {
                await ledgerAPI.create(payload);
            }
            setShowDrawer(false);
            setFormData({ name: '', nature: 'Assets', type: 'Ledger', parent_id: '' });
            fetchData();
        } catch (err) { console.error(err); }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount || 0);
    };

    // --- RECURSIVE RENDERER (TABLE ROW STYLE) ---
    const renderNode = (node, type = 'group', depth = 0) => {
        if (depth > 12) return null; // Safe guard

        const isGroup = type === 'group';
        const isExpanded = expandedGroups.has(node.id) || (searchQuery && matchesSearch(node));
        const hasChildren = isGroup && ((node.Ledgers && node.Ledgers.length > 0) || (node.children && node.children.length > 0));

        const filteredChildren = isGroup ? (node.children?.filter(child => matchesSearch(child)) || []) : [];
        const filteredLedgers = isGroup ? (node.Ledgers?.filter(ledger => ledger.name.toLowerCase().includes(searchQuery.toLowerCase())) || []) : [];

        // Hide node if it doesn't match search
        if (searchQuery && isGroup && !matchesSearch(node) && filteredChildren.length === 0 && filteredLedgers.length === 0) return null;

        // Base structural styling
        const paddingLeft = depth * 32 + 20;

        return (
            <div key={`${type}-${node.id}`} className="select-none animate-fade-in text-sm border-b border-slate-100/50">
                <div 
                    onClick={(e) => isGroup && toggleGroup(e, node.id)}
                    className={`flex items-center group py-2.5 transition-colors cursor-pointer
                        ${isGroup ? 'hover:bg-slate-50' : 'hover:bg-blue-50/30'}`}
                >
                    {/* COL 1: NAME & HIERARCHY */}
                    <div className="flex-1 flex items-center gap-2" style={{ paddingLeft: `${paddingLeft}px` }}>
                        <div className="w-5 h-5 flex items-center justify-center shrink-0">
                            {isGroup ? (
                                hasChildren ? (
                                    <button onClick={(e) => toggleGroup(e, node.id)} className="text-slate-400 hover:text-blue-600 transition-colors">
                                        {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                    </button>
                                ) : (
                                    <div className="w-1.5 h-1.5 rounded-full bg-slate-200"></div>
                                )
                            ) : (
                                <CornerDownRight size={12} className="text-slate-300" />
                            )}
                        </div>
                        
                        {isGroup ? <Folder size={14} className="text-blue-500 shrink-0" /> : <FileText size={14} className="text-slate-400 shrink-0" />}
                        
                        <span className={`truncate w-full pr-4 ${isGroup ? 'font-semibold text-slate-800' : 'text-slate-600'}`}>
                            {highlightText(node.name, searchQuery)}
                        </span>
                    </div>

                    {/* COL 2: TYPE */}
                    <div className="w-40 shrink-0 flex items-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border
                            ${isGroup ? 'bg-slate-100 text-slate-500 border-slate-200' : 'bg-transparent text-slate-400 border-transparent group-hover:border-slate-200'}`}>
                            {isGroup ? 'Group' : 'Ledger'}
                        </span>
                    </div>

                    {/* COL 3: NATURE */}
                    <div className="w-40 shrink-0 flex items-center">
                        {isGroup && (
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border
                                ${node.nature === 'Assets' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                  node.nature === 'Liabilities' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                  node.nature === 'Income' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 
                                  'bg-amber-50 text-amber-600 border-amber-100'}`}>
                                {node.nature || 'PRIMARY'}
                            </span>
                        )}
                        {!isGroup && <span className="text-[10px] text-slate-300 uppercase tracking-wide font-medium">—</span>}
                    </div>

                    {/* COL 4: BALANCE */}
                    <div className="w-48 shrink-0 pr-6 flex items-center justify-end gap-4">
                        <span className={`${isGroup ? 'font-semibold text-slate-800' : 'font-medium text-slate-700'}`}>
                            {!isGroup ? formatCurrency(node.openingBalance) : '—'}
                        </span>
                        
                        {/* Quick actions that appear on hover */}
                        <div className="w-6 opacity-0 group-hover:opacity-100 transition-opacity flex justify-end">
                            <button className="text-slate-400 hover:text-blue-600">
                                <MoreHorizontal size={14} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* RENDER CHILDREN IF EXPANDED */}
                {isGroup && isExpanded && (
                    <div className="flex flex-col">
                        {filteredChildren.map(child => renderNode(child, 'group', depth + 1))}
                        {filteredLedgers.map(ledger => renderNode(ledger, 'ledger', depth + 1))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="flex flex-col h-[calc(100vh-2rem)] bg-slate-50 p-6 font-sans">
            
            {/* ══ HEADER & METRICS (ZOHO STYLE) ═════════════════════════ */}
            <div className="flex justify-between items-center mb-6">
                <div>
                   <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
                       Chart of Accounts
                   </h1>
                   <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
                       <Activity size={14}/> Professional hierarchy and ledger management
                   </p>
                </div>
                <div className="flex gap-3">
                   <button onClick={fetchData} className="px-4 py-2 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-slate-600 text-sm font-semibold shadow-sm transition-all flex items-center gap-2">
                       <RefreshCcw size={14}/> Sync
                   </button>
                   <button 
                      onClick={() => setShowDrawer(true)}
                      className="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold text-sm shadow-sm hover:bg-blue-700 transition-all flex items-center gap-2"
                   >
                      <Plus size={16}/> New Account
                   </button>
                </div>
            </div>

            <div className="grid grid-cols-4 gap-4 mb-6">
                {[
                    { label: 'Total Assets', value: groups.filter(g => g.nature === 'Assets').length, title: 'Asset Groups' },
                    { label: 'Total Liabilities', value: groups.filter(g => g.nature === 'Liabilities').length, title: 'Liability Groups' },
                    { label: 'Income & Expense', value: groups.filter(g => ['Income','Expenditure'].includes(g.nature)).length, title: 'Revenue Groups' },
                    { label: 'Active Ledgers', value: flatGroupList.reduce((acc, g) => acc + (g.Ledgers?.length || 0), 0), title: 'Total Ledgers' }
                ].map((stat, i) => (
                    <div key={i} className="bg-white p-4 border border-slate-200 rounded-xl shadow-sm">
                        <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">{stat.label}</div>
                        <div className="text-2xl font-bold text-slate-800">{stat.value}</div>
                        <div className="text-[10px] text-slate-400 mt-1 font-medium select-none">{stat.title}</div>
                    </div>
                ))}
            </div>

            {/* ══ DATA GRID (ZOHO/TALLY STYLE) ═════════════════════════ */}
            <div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col overflow-hidden">
                {/* TOOLBAR */}
                <div className="h-14 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-4 w-96">
                       <div className="relative w-full">
                          <Search size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 ${searchQuery ? 'text-blue-500' : 'text-slate-400'}`} />
                          <input 
                            type="text" 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Filter accounts..." 
                            className="w-full pl-9 pr-3 border border-slate-200 bg-white rounded-lg h-9 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all shadow-sm placeholder:text-slate-400"
                          />
                       </div>
                    </div>
                   <div className="flex items-center gap-3">
                      <button className="h-9 px-3 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 text-slate-500 text-sm font-medium flex items-center gap-2 shadow-sm">
                          <Folder size={14}/> Collapse All
                      </button>
                   </div>
                </div>

                {/* TABLE HEADER */}
                <div className="flex bg-slate-100/50 border-b border-slate-200 py-3 text-xs font-bold uppercase tracking-wider text-slate-500 shrink-0">
                    <div className="flex-1 pl-[4.5rem]">Account Name</div>
                    <div className="w-40">Record Type</div>
                    <div className="w-40">Nature</div>
                    <div className="w-48 pr-10 text-right">Balance</div>
                </div>
                
                {/* TABLE BODY */}
                <div className="flex-1 overflow-y-auto">
                   {loading ? (
                       <div className="flex flex-col items-center justify-center h-40 gap-3 text-slate-400">
                           <RefreshCcw size={24} className="animate-spin text-blue-500"/>
                           <span className="text-sm font-medium uppercase tracking-widest">Loading Hierarchy...</span>
                       </div>
                   ) : groups.length === 0 ? (
                       <div className="flex flex-col items-center justify-center h-40 gap-3 text-slate-400">
                           <BarChart4 size={32} className="text-slate-300"/>
                           <span className="text-sm font-medium uppercase tracking-widest">No Accounts Found</span>
                       </div>
                   ) : (
                       // Render roots
                       groups.filter(g => !g.parent_id).map(group => renderNode(group, 'group', 0))
                   )}
                </div>
            </div>

            {/* ══ CREATION MODAL ══════════════════════════════════════ */}
            {showDrawer && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowDrawer(false)}></div>
                    <div className="relative w-full max-w-[480px] max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-200 animate-fade-in flex flex-col overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                           <div>
                              <h2 className="text-lg font-bold text-slate-900">Create Account Node</h2>
                              <span className="text-xs text-slate-500 font-medium mt-1">Add a new ledger or hierarchical group</span>
                           </div>
                           <button onClick={() => setShowDrawer(false)} className="p-2 rounded-lg hover:bg-slate-200 text-slate-500 transition-colors">✕</button>
                        </div>

                        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-6">

                           
                           {/* TYPE TOGGLE (ZOHO STYLE RADIO PILLS) */}
                           <div className="space-y-3">
                              <label className="text-[11px] font-bold uppercase text-slate-500 tracking-wider">Classification</label>
                              <div className="flex bg-slate-100 p-1 rounded-lg">
                                 {['Ledger', 'Group'].map(type => (
                                    <button 
                                       key={type}
                                       type="button"
                                       onClick={() => setFormData({...formData, type})}
                                       className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all shadow-sm
                                          ${formData.type === type ? 'bg-white text-blue-700 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700'}`}
                                    >
                                       {type}
                                    </button>
                                 ))}
                              </div>
                           </div>

                           <div className="space-y-3">
                              <label className="text-[11px] font-bold uppercase text-slate-500 tracking-wider">Account Name</label>
                              <input 
                                 type="text" 
                                 required
                                 value={formData.name}
                                 onChange={(e) => setFormData({...formData, name: e.target.value})}
                                 placeholder={formData.type === 'Group' ? "e.g. Current Liabilities" : "e.g. HDFC Bank Account"}
                                 className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all outline-none shadow-sm"
                              />
                           </div>

                           {/* PARENT SELECTION */}
                           <div className="space-y-3">
                              <label className="text-[11px] font-bold uppercase text-slate-500 tracking-wider">Under (Parent Group)</label>
                              <select 
                                 value={formData.parent_id || ''}
                                 onChange={(e) => setFormData({...formData, parent_id: e.target.value})}
                                 className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all outline-none shadow-sm"
                              >
                                 <option value="">-- Primary (Root Group) --</option>
                                 {flatGroupList.map(g => (
                                     <option key={g.id} value={g.id}>{g.name}</option>
                                 ))}
                              </select>
                           </div>

                           {/* NATURE OPTION - ONLY RELEVANT IF IT'S A ROOT GROUP */}
                           {(!formData.parent_id || formData.parent_id === '') && formData.type === 'Group' && (
                               <div className="space-y-3 animate-fade-in">
                                  <label className="text-[11px] font-bold uppercase text-slate-500 tracking-wider">Nature of Group</label>
                                  <select 
                                     value={formData.nature}
                                     onChange={(e) => setFormData({...formData, nature: e.target.value})}
                                     className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all outline-none shadow-sm"
                                  >
                                     <option value="Assets">Assets</option>
                                     <option value="Liabilities">Liabilities</option>
                                     <option value="Income">Income</option>
                                     <option value="Expenditure">Expenditure</option>
                                  </select>
                               </div>
                           )}

                        </form>

                        <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 shrink-0">
                            <button 
                                type="button" 
                                onClick={() => setShowDrawer(false)}
                                className="px-5 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleSubmit}
                                className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold shadow-sm hover:bg-blue-700 transition-colors"
                            >
                                Save {formData.type}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
        </div>
    );
};

export default ChartOfAccountsView;
