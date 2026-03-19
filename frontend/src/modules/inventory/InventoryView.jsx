import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Package, PlusCircle, Search, TrendingUp, AlertCircle, Trash2, Image as ImageIcon, X } from 'lucide-react';
import { inventoryAPI } from '../../services/api';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';

const InventoryView = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const companyId = localStorage.getItem('companyId');
  const gridRef = useRef();

  // New Item State matching Zoho Books design
  const [newItem, setNewItem] = useState({
    name: '', type: 'Goods', unit: 'nos',
    sellingPrice: '', salesAccount: 'Sales', salesDescription: '',
    costPrice: '', purchaseAccount: 'Cost of Goods Sold', purchaseDescription: '',
    preferredVendor: '', imageUrl: '', openingStock: 0,
    hasSalesInfo: true, hasPurchaseInfo: true
  });

  const fetchItems = async () => {
    try {
      const res = await inventoryAPI.getByCompany(companyId);
      setItems(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => {
    if (companyId) fetchItems();
  }, [companyId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await inventoryAPI.createItem({ ...newItem, companyId, standardRate: newItem.sellingPrice });
      setShowAddModal(false);
      fetchItems();
      // Reset form
      setNewItem({
        name: '', type: 'Goods', unit: 'nos',
        sellingPrice: '', salesAccount: 'Sales', salesDescription: '',
        costPrice: '', purchaseAccount: 'Cost of Goods Sold', purchaseDescription: '',
        preferredVendor: '', imageUrl: '', openingStock: 0,
        hasSalesInfo: true, hasPurchaseInfo: true
      });
    } catch (err) { alert(err.message); }
  };

  // AG-Grid Configurations
  const columnDefs = useMemo(() => [
    { 
      field: 'name', 
      headerName: 'NAME',
      flex: 2,
      cellRenderer: (params) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gray-100 rounded-md flex items-center justify-center">
            {params.data.imageUrl ? <img src={params.data.imageUrl} className="w-8 h-8 rounded-md object-cover" /> : <ImageIcon size={14} className="text-gray-400" />}
          </div>
          <span className="font-semibold text-blue-600 cursor-pointer">{params.value}</span>
        </div>
      )
    },
    { field: 'purchaseDescription', headerName: 'PURCHASE DESCRIPTION', flex: 2 },
    { 
      field: 'costPrice', 
      headerName: 'PURCHASE RATE', 
      flex: 1, 
      valueFormatter: params => params.value ? `₹${parseFloat(params.value).toFixed(2)}` : '₹0.00' 
    },
    { field: 'salesDescription', headerName: 'DESCRIPTION', flex: 2 },
    { 
      field: 'sellingPrice', 
      headerName: 'RATE', 
      flex: 1,
      valueFormatter: params => params.value ? `₹${parseFloat(params.value).toFixed(2)}` : '₹0.00' 
    },
    { field: 'unit', headerName: 'USAGE UNIT', flex: 1, cellStyle: { textAlign: 'center' } },
    { 
      field: 'currentStock', 
      headerName: 'STOCK ON HAND', 
      flex: 1, 
      cellStyle: { textAlign: 'right', fontWeight: 'bold' } 
    }
  ], []);

  const defaultColDef = useMemo(() => ({
    sortable: true,
    filter: true,
    resizable: true,
    suppressMovable: true
  }), []);

  return (
    <div className="space-y-6 animate-fade-up">

      {/* Header matching provided image style */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 flex justify-between items-center border-b border-gray-100">
           <div className="flex items-center gap-2">
             <h2 className="text-xl font-bold text-gray-800">All Items</h2>
             <span className="text-blue-500 cursor-pointer mt-1">▼</span>
           </div>
           <div className="flex gap-3">
             <button 
                onClick={() => setShowAddModal(true)}
                className="bg-[#3B82F6] hover:bg-blue-600 text-white px-4 py-2 rounded shadow-sm text-sm font-medium transition-colors flex items-center"
             >
                + New
             </button>
             <button className="bg-gray-100 text-gray-600 px-3 py-2 rounded border border-gray-200 shadow-sm hover:bg-gray-200 font-bold tracking-widest leading-none">
               ...
             </button>
           </div>
        </div>
        
        {/* AG-Grid Table */}
        <div className="ag-theme-alpine" style={{ height: '500px', width: '100%' }}>
          {items.length === 0 && !loading ? (
             <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 text-gray-400 text-sm">
                Goods and Services, if they have a price tag, put them here.
             </div>
          ) : null}
          <AgGridReact
            ref={gridRef}
            rowData={items}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            rowSelection="multiple"
            headerHeight={45}
            rowHeight={55}
            domLayout='normal'
            suppressRowClickSelection={true}
          />
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-[200] flex justify-end bg-gray-900/50 backdrop-blur-sm transition-all duration-300">
          <div className="bg-white w-[850px] h-full shadow-2xl flex flex-col animate-slide-right">
            
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#1E293B] text-white flex justify-between items-center">
              <h3 className="text-lg font-medium tracking-wide">New Item</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-white">
                 <X size={20} />
              </button>
            </div>

            {/* Info Banner */}
            <div className="p-4 bg-blue-50/50 border-b border-blue-100">
                <div className="flex gap-2 text-sm text-gray-700">
                   <AlertCircle size={18} className="text-blue-500 flex-shrink-0 mt-0.5" />
                   <p>
                     <strong>Do you want to keep track of this item?</strong><br/>
                     <span className="text-blue-600 cursor-pointer">Enable Inventory</span> to view its stock based on the sales and purchase transactions you record for it. Go to <strong>Settings {'>'} Preferences {'>'} Items</strong> and enable inventory.
                   </p>
                </div>
            </div>

            {/* Form Content */}
            <div className="flex-1 overflow-y-auto p-8 space-y-10">
              <form id="itemForm" onSubmit={handleCreate} className="space-y-10">
                
                {/* Basic Section */}
                <div className="flex gap-8">
                   <div className="flex-1 space-y-6">
                      <div className="flex items-center">
                         <label className="w-32 text-sm text-red-500 font-medium whitespace-nowrap">Name*</label>
                         <input required value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} className="flex-1 border border-gray-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 px-3 py-1.5 outline-none text-sm" />
                      </div>
                      <div className="flex items-center">
                         <label className="w-32 text-sm text-gray-600 whitespace-nowrap flex items-center gap-1">Type <span className="text-gray-400">@</span></label>
                         <div className="flex items-center gap-6">
                            <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer">
                               <input type="radio" name="type" checked={newItem.type === 'Goods'} onChange={() => setNewItem({...newItem, type: 'Goods'})} className="accent-blue-600" /> Goods
                            </label>
                            <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer">
                               <input type="radio" name="type" checked={newItem.type === 'Service'} onChange={() => setNewItem({...newItem, type: 'Service'})} className="accent-blue-600" /> Service
                            </label>
                         </div>
                      </div>
                      <div className="flex items-center">
                         <label className="w-32 text-sm text-gray-600 whitespace-nowrap flex items-center gap-1">Unit <span className="text-gray-400">@</span></label>
                         <div className="flex-1 flex gap-2">
                             <select value={newItem.unit} onChange={e => setNewItem({...newItem, unit: e.target.value})} className="flex-1 border border-gray-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 px-3 py-1.5 outline-none text-sm bg-white">
                               <option value="">Select or type to add</option>
                               <option value="nos">nos</option><option value="box">box</option><option value="kg">kg</option><option value="pcs">pcs</option>
                             </select>
                         </div>
                      </div>
                   </div>
                   <div className="w-48">
                      <div className="border border-dashed border-gray-300 rounded-lg h-32 flex flex-col items-center justify-center text-center p-4 text-xs text-gray-500 hover:bg-gray-50 cursor-pointer">
                         <ImageIcon size={24} className="text-gray-400 mb-2" />
                         Drag image(s) here or <br/><span className="text-blue-600 pointer-events-none">Browse Images</span>
                      </div>
                   </div>
                </div>

                {/* Sales Information */}
                <div className="space-y-4">
                   <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-800">
                      <input type="checkbox" checked={newItem.hasSalesInfo} onChange={e => setNewItem({...newItem, hasSalesInfo: e.target.checked})} className="accent-blue-600 w-4 h-4 rounded" />
                      Sales Information
                   </label>
                   
                   {newItem.hasSalesInfo && (
                      <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                         <div className="flex items-center">
                            <label className="w-32 text-sm text-red-500 whitespace-nowrap text-left">Selling Price*</label>
                            <div className="flex-1 flex bg-gray-50 border border-gray-300 rounded focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 overflow-hidden">
                               <span className="px-3 py-1.5 border-r border-gray-300 text-gray-500 text-sm">INR</span>
                               <input type="number" required value={newItem.sellingPrice} onChange={e => setNewItem({...newItem, sellingPrice: e.target.value})} className="w-full bg-transparent px-3 py-1.5 outline-none text-sm" />
                            </div>
                         </div>
                         <div className="flex items-center">
                            <label className="w-32 text-sm text-red-500 whitespace-nowrap text-right pr-4">Account*</label>
                            <select value={newItem.salesAccount} onChange={e => setNewItem({...newItem, salesAccount: e.target.value})} className="flex-1 border border-gray-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 px-3 py-1.5 outline-none text-sm bg-white">
                               <option>Sales</option>
                               <option>Discount</option>
                               <option>Other Receipts</option>
                            </select>
                         </div>
                         <div className="flex items-start">
                            <label className="w-32 text-sm text-gray-600 whitespace-nowrap text-left pt-2">Description</label>
                            <textarea value={newItem.salesDescription} onChange={e => setNewItem({...newItem, salesDescription: e.target.value})} className="flex-1 border border-gray-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 px-3 py-2 outline-none text-sm h-16 resize-none" ></textarea>
                         </div>
                      </div>
                   )}
                </div>

                {/* Purchase Information */}
                <div className="space-y-4 border-t border-gray-100 pt-6">
                   <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-800">
                      <input type="checkbox" checked={newItem.hasPurchaseInfo} onChange={e => setNewItem({...newItem, hasPurchaseInfo: e.target.checked})} className="accent-blue-600 w-4 h-4 rounded" />
                      Purchase Information
                   </label>
                   
                   {newItem.hasPurchaseInfo && (
                      <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                         <div className="flex items-center">
                            <label className="w-32 text-sm text-red-500 whitespace-nowrap text-left">Cost Price*</label>
                            <div className="flex-1 flex bg-gray-50 border border-gray-300 rounded focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 overflow-hidden">
                               <span className="px-3 py-1.5 border-r border-gray-300 text-gray-500 text-sm">INR</span>
                               <input type="number" required value={newItem.costPrice} onChange={e => setNewItem({...newItem, costPrice: e.target.value})} className="w-full bg-transparent px-3 py-1.5 outline-none text-sm" />
                            </div>
                         </div>
                         <div className="flex items-center">
                            <label className="w-32 text-sm text-red-500 whitespace-nowrap text-right pr-4">Account*</label>
                            <select value={newItem.purchaseAccount} onChange={e => setNewItem({...newItem, purchaseAccount: e.target.value})} className="flex-1 border border-gray-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 px-3 py-1.5 outline-none text-sm bg-white">
                               <option>Cost of Goods Sold</option>
                               <option>Inventory Asset</option>
                               <option>Purchases</option>
                            </select>
                         </div>
                         <div className="flex items-start">
                            <label className="w-32 text-sm text-gray-600 whitespace-nowrap text-left pt-2">Description</label>
                            <textarea value={newItem.purchaseDescription} onChange={e => setNewItem({...newItem, purchaseDescription: e.target.value})} className="flex-1 border border-gray-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 px-3 py-2 outline-none text-sm h-16 resize-none" ></textarea>
                         </div>
                         <div className="flex items-center">
                            <label className="w-32 text-sm text-gray-600 whitespace-nowrap text-right pr-4">Preferred Vendor</label>
                            <select value={newItem.preferredVendor} onChange={e => setNewItem({...newItem, preferredVendor: e.target.value})} className="flex-1 border border-gray-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-500 px-3 py-1.5 outline-none text-sm bg-white">
                               <option value="">Select a vendor</option>
                               <option value="Vendor X">Vendor X</option>
                               <option value="Supplier Co.">Supplier Co.</option>
                            </select>
                         </div>
                      </div>
                   )}
                </div>
              </form>
            </div>

            {/* Modal Footer */}
            <div className="px-8 py-4 bg-gray-50 border-t border-gray-200 flex gap-3">
               <button type="submit" form="itemForm" className="bg-[#3B82F6] hover:bg-blue-600 text-white px-5 py-2 rounded shadow-sm text-sm font-medium transition-colors">
                  Save
               </button>
               <button onClick={() => setShowAddModal(false)} className="bg-white border border-gray-300 text-gray-700 px-5 py-2 rounded text-sm hover:bg-gray-50 font-medium transition-colors">
                  Cancel
               </button>
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryView;
