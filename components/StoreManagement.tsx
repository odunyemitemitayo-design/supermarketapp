
import React, { useState } from 'react';
import { Product, Supplier, PurchaseOrder } from '../types';
import { ItemCreationForm } from './ItemCreationForm';
import { StockEntryForm } from './StockEntryForm';
import { SupplierManagement } from './SupplierManagement';
import { PurchaseOrderList } from './PurchaseOrderList';
import { Plus, Package, BarChart3, TrendingUp, TrendingDown, History, Search, Truck, Users, Calendar, AlertTriangle, DollarSign, PieChart, ArrowUpRight, ArrowDownRight, Target, ClipboardList } from 'lucide-react';
import { CATEGORIES } from '../constants';

interface StoreManagementProps {
  products: Product[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (productId: string, updates: Partial<Product>) => void;
  onAddSupplier: (supplier: Supplier) => void;
  onCreatePO: (order: PurchaseOrder) => void;
  onReceivePO: (orderId: string) => void;
}

export const StoreManagement: React.FC<StoreManagementProps> = ({ 
  products, 
  suppliers,
  purchaseOrders,
  onAddProduct, 
  onUpdateProduct,
  onAddSupplier,
  onCreatePO,
  onReceivePO
}) => {
  const [view, setView] = useState<'dashboard' | 'add-item' | 'stock-in' | 'suppliers' | 'purchases'>('dashboard');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [filterQuery, setFilterQuery] = useState('');

  const handleSaveProduct = (product: Product) => {
    onAddProduct(product);
    setView('dashboard');
  };

  const handleSavePO = (order: PurchaseOrder) => {
    onCreatePO(order);
    setView('purchases');
    setSelectedProductId(null);
  };

  const handleRestockClick = (id: string) => {
    setSelectedProductId(id);
    setView('stock-in');
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(filterQuery.toLowerCase()) || 
    p.barcode?.includes(filterQuery)
  );

  // --- Helper Logic for Dates & Financials ---
  const getDaysUntilExpiry = (dateStr?: string) => {
    if (!dateStr) return Infinity;
    const today = new Date();
    const expiry = new Date(dateStr);
    const diffTime = expiry.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const expiringSoonCount = products.filter(p => {
    const days = getDaysUntilExpiry(p.expiryDate);
    return days <= 7; 
  }).length;

  // Financial Calculations
  const totalInventoryCost = products.reduce((acc, p) => acc + ((p.stock || 0) * (p.costPrice || 0)), 0);
  const totalPotentialRevenue = products.reduce((acc, p) => acc + ((p.stock || 0) * (p.price || 0)), 0);
  const potentialProfit = totalPotentialRevenue - totalInventoryCost;
  const averageMargin = products.length > 0 
    ? products.reduce((acc, p) => acc + (p.margin || 0), 0) / products.length 
    : 0;

  // --- Margin Analysis Logic ---
  // 1. Margin by Category
  const marginByCategory = CATEGORIES.map(cat => {
    const itemsInCat = products.filter(p => p.category === cat);
    if (itemsInCat.length === 0) return { category: cat, avgMargin: 0, count: 0 };
    const avg = itemsInCat.reduce((acc, p) => acc + (p.margin || 0), 0) / itemsInCat.length;
    return { category: cat, avgMargin: avg, count: itemsInCat.length };
  }).sort((a, b) => b.avgMargin - a.avgMargin);

  // 2. Top & Bottom Performers
  const sortedByMargin = [...products].sort((a, b) => (b.margin || 0) - (a.margin || 0));
  const topHighMargin = sortedByMargin.slice(0, 4);
  const bottomLowMargin = sortedByMargin.slice(-4).reverse();

  // --- View Rendering ---

  if (view === 'add-item') {
    return (
      <div className="p-6 h-full bg-slate-50 overflow-hidden">
        <ItemCreationForm 
          suppliers={suppliers}
          onSave={handleSaveProduct} 
          onCancel={() => setView('dashboard')} 
        />
      </div>
    );
  }

  if (view === 'stock-in') {
    return (
       <div className="p-6 h-full bg-slate-50 overflow-hidden">
        <StockEntryForm
          products={products}
          suppliers={suppliers}
          initialProductId={selectedProductId || undefined}
          onSave={handleSavePO}
          onCancel={() => {
            setView('dashboard');
            setSelectedProductId(null);
          }}
        />
      </div>
    );
  }

  if (view === 'suppliers') {
    return (
      <div className="p-8 h-full bg-slate-50 overflow-hidden">
        <SupplierManagement 
          suppliers={suppliers}
          onAddSupplier={onAddSupplier}
          onBack={() => setView('dashboard')}
        />
      </div>
    );
  }

  if (view === 'purchases') {
    return (
      <div className="p-8 h-full bg-slate-50 overflow-hidden">
         <div className="flex justify-between items-center mb-6">
            <button 
                onClick={() => setView('dashboard')} 
                className="text-slate-500 hover:text-slate-800 font-medium flex items-center gap-2"
            >
                ← Back to Dashboard
            </button>
            <button 
                onClick={() => setView('stock-in')}
                className="bg-primary-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2"
            >
                <Plus size={18} /> New Order
            </button>
         </div>
         <PurchaseOrderList orders={purchaseOrders} onReceiveOrder={onReceivePO} />
      </div>
    )
  }

  // --- Dashboard View ---
  return (
    <div className="flex-1 p-8 overflow-y-auto bg-slate-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
             <h2 className="text-3xl font-bold text-slate-800">Store Dashboard</h2>
             <p className="text-slate-500 mt-1">Manage inventory, analyze costs, and track expiry.</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setView('suppliers')}
              className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 px-5 py-3 rounded-xl font-bold flex items-center gap-2 transition-all hover:-translate-y-0.5 shadow-sm"
            >
              <Users size={20} className="text-indigo-600" />
              Suppliers
            </button>
            <button 
              onClick={() => setView('purchases')}
              className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 px-5 py-3 rounded-xl font-bold flex items-center gap-2 transition-all hover:-translate-y-0.5 shadow-sm"
            >
              <ClipboardList size={20} className="text-blue-600" />
              Purchases
            </button>
             <button 
              onClick={() => setView('stock-in')}
              className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 px-5 py-3 rounded-xl font-bold flex items-center gap-2 transition-all hover:-translate-y-0.5 shadow-sm"
            >
              <Package size={20} className="text-emerald-600" />
              Stock In
            </button>
            <button 
              onClick={() => setView('add-item')}
              className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary-500/20 flex items-center gap-2 transition-all hover:-translate-y-0.5"
            >
              <Plus size={20} />
              Add New Item
            </button>
          </div>
        </div>

        {/* Financial Snapshot Section */}
        <div className="mb-8">
           <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <DollarSign size={20} className="text-emerald-600" />
              Financial Health
           </h3>
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Cost Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                 <div className="absolute right-0 top-0 p-4 opacity-5">
                    <DollarSign size={100} />
                 </div>
                 <p className="text-sm font-medium text-slate-500 mb-1">Total Inventory Cost</p>
                 <h3 className="text-3xl font-bold text-slate-800 mb-2">
                    ${totalInventoryCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                 </h3>
                 <div className="flex items-center gap-1 text-xs text-slate-400">
                    <Package size={12} />
                    <span>Asset value currently in stock</span>
                 </div>
              </div>

              {/* Profit Card */}
              <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-6 rounded-2xl border border-emerald-400 shadow-lg text-white relative overflow-hidden">
                 <div className="absolute right-0 top-0 p-4 opacity-10">
                    <TrendingUp size={100} className="text-white" />
                 </div>
                 <p className="text-sm font-medium text-emerald-100 mb-1">Projected Net Profit</p>
                 <h3 className="text-3xl font-bold text-white mb-2">
                    +${potentialProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                 </h3>
                 <div className="flex items-center gap-2 text-xs text-emerald-100 bg-emerald-700/30 w-fit px-2 py-1 rounded-full">
                    <ArrowUpRight size={12} />
                    <span>If all stock is sold</span>
                 </div>
              </div>

              {/* Margin Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                 <div>
                    <p className="text-sm font-medium text-slate-500 mb-1">Average Profit Margin</p>
                    <div className="flex items-end gap-2">
                       <h3 className="text-3xl font-bold text-slate-800">
                          {averageMargin.toFixed(1)}%
                       </h3>
                    </div>
                 </div>
                 <div className="w-full bg-slate-100 rounded-full h-2 mt-4 overflow-hidden">
                    <div 
                      className="bg-primary-500 h-2 rounded-full transition-all duration-1000" 
                      style={{ width: `${Math.min(averageMargin, 100)}%` }}
                    />
                 </div>
                 <p className="text-xs text-slate-400 mt-2">Target  40%</p>
              </div>
           </div>
        </div>

        {/* Profitability Insights Section (New) */}
        <div className="mb-8">
           <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <PieChart size={20} className="text-purple-600" />
              Profitability Analysis
           </h3>
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Category Breakdown */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-1">
                 <h4 className="font-bold text-slate-700 text-sm uppercase tracking-wide mb-4">Avg. Margin by Category</h4>
                 <div className="space-y-4">
                    {marginByCategory.map((item, idx) => (
                       <div key={item.category} className="group">
                          <div className="flex justify-between text-sm mb-1">
                             <span className="font-medium text-slate-600">{item.category}</span>
                             <span className="font-bold text-slate-800">{item.avgMargin.toFixed(0)}%</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                             <div 
                               className={`h-2 rounded-full transition-all duration-500 ${idx === 0 ? 'bg-purple-500' : 'bg-slate-400'}`}
                               style={{ width: `${Math.min(item.avgMargin, 150) / 1.5}%` }} // Scale roughly
                             />
                          </div>
                       </div>
                    ))}
                 </div>
              </div>

              {/* High Margin Stars */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                 <div className="flex items-center gap-2 mb-4 text-emerald-600">
                    <TrendingUp size={20} />
                    <h4 className="font-bold text-sm uppercase tracking-wide">Top Profitable Items</h4>
                 </div>
                 <div className="space-y-3">
                    {topHighMargin.map(p => (
                       <div key={p.id} className="flex items-center justify-between p-2 hover:bg-emerald-50 rounded-lg transition-colors cursor-default">
                          <div className="flex items-center gap-3">
                             <img src={p.image} className="w-8 h-8 rounded bg-slate-100 object-cover" alt=""/>
                             <div className="flex flex-col">
                                <span className="text-sm font-bold text-slate-700 line-clamp-1">{p.name}</span>
                                <span className="text-[10px] text-slate-400">Cost: ${p.costPrice?.toFixed(2)}</span>
                             </div>
                          </div>
                          <div className="text-right">
                             <span className="block font-bold text-emerald-600">{p.margin}%</span>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>

              {/* Low Margin Alerts */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                 <div className="flex items-center gap-2 mb-4 text-amber-600">
                    <AlertTriangle size={20} />
                    <h4 className="font-bold text-sm uppercase tracking-wide">Low Margin Alerts</h4>
                 </div>
                 <div className="space-y-3">
                    {bottomLowMargin.map(p => (
                       <div key={p.id} className="flex items-center justify-between p-2 hover:bg-amber-50 rounded-lg transition-colors cursor-default">
                          <div className="flex items-center gap-3">
                             <img src={p.image} className="w-8 h-8 rounded bg-slate-100 object-cover" alt=""/>
                             <div className="flex flex-col">
                                <span className="text-sm font-bold text-slate-700 line-clamp-1">{p.name}</span>
                                <span className="text-[10px] text-slate-400">Price: ${p.price.toFixed(2)}</span>
                             </div>
                          </div>
                          <div className="text-right">
                             <span className="block font-bold text-amber-600">{p.margin}%</span>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>

           </div>
        </div>

        {/* Operational Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
             <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
               <Package size={20} />
             </div>
             <div>
               <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Total Items</p>
               <h3 className="text-xl font-bold text-slate-800">{products.length}</h3>
             </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
             <div className="p-3 bg-rose-50 text-rose-600 rounded-lg">
               <Calendar size={20} />
             </div>
             <div>
               <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Expiring Soon</p>
               <h3 className="text-xl font-bold text-slate-800">
                  {expiringSoonCount}
               </h3>
             </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
             <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
               <AlertTriangle size={20} />
             </div>
             <div>
               <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Low Stock</p>
               <h3 className="text-xl font-bold text-slate-800">
                  {products.filter(p => (p.stock || 0) < 10).length}
               </h3>
             </div>
          </div>
        </div>

        {/* Recent Products Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 className="font-bold text-slate-800">Inventory & Cost Analysis</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input 
                type="text" 
                placeholder="Filter by name or SKU..." 
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                className="pl-9 pr-4 py-1.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-500 font-medium uppercase text-xs">
                <tr>
                  <th className="px-6 py-3">Product Name</th>
                  <th className="px-6 py-3">SKU</th>
                  <th className="px-6 py-3">Cost / Price</th>
                  <th className="px-6 py-3">Margin</th>
                  <th className="px-6 py-3">Expiry</th>
                  <th className="px-6 py-3">Stock</th>
                  <th className="px-6 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((product) => {
                  const daysToExpiry = getDaysUntilExpiry(product.expiryDate);
                  const margin = product.margin || 0;
                  const isLowMargin = margin < 30; // Alert if margin is under 30%

                  let expiryBadge = null;
                  if (daysToExpiry <= 0) {
                     expiryBadge = <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Expired</span>;
                  } else if (daysToExpiry <= 7) {
                     expiryBadge = <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Expiring</span>;
                  }

                  return (
                  <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-800 flex items-center gap-3">
                       <img src={product.image} alt="" className="w-8 h-8 rounded object-cover bg-slate-100" />
                       <div className="flex flex-col">
                         <span>{product.name}</span>
                         <span className="text-[10px] text-slate-400">{product.supplier || 'No Supplier'}</span>
                       </div>
                    </td>
                     <td className="px-6 py-4 font-mono text-xs text-slate-400">{product.barcode || '-'}</td>
                    <td className="px-6 py-4">
                       <div className="flex flex-col">
                         <span className="text-slate-800 font-semibold">${product.price.toFixed(2)}</span>
                         <span className="text-slate-400 text-xs flex items-center gap-1">
                            Cost: ${product.costPrice?.toFixed(2) || '0.00'}
                         </span>
                       </div>
                    </td>
                    <td className="px-6 py-4">
                       <div className="flex items-center gap-2">
                          <span className={`font-bold ${isLowMargin ? 'text-rose-600' : 'text-emerald-600'}`}>
                             {margin.toFixed(0)}%
                          </span>
                          {isLowMargin && <ArrowDownRight size={14} className="text-rose-500" />}
                       </div>
                    </td>
                    <td className="px-6 py-4">
                       {product.expiryDate ? (
                         <div className="flex flex-col items-start gap-1">
                            <span className={`text-xs ${daysToExpiry <= 7 ? 'text-red-600 font-bold' : 'text-slate-500'}`}>
                                {product.expiryDate}
                            </span>
                            {expiryBadge}
                         </div>
                       ) : (
                         <span className="text-slate-300">-</span>
                       )}
                    </td>
                    <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          (product.stock || 0) < 10 
                          ? 'bg-red-50 text-red-700 border-red-100' 
                          : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                        }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${(product.stock || 0) < 10 ? 'bg-red-500' : 'bg-emerald-500'}`}></span>
                            {product.stock || 0}
                        </span>
                    </td>
                     <td className="px-6 py-4">
                        <button 
                          onClick={() => handleRestockClick(product.id)}
                          className="text-primary-600 hover:text-primary-700 font-medium text-xs border border-primary-200 hover:bg-primary-50 px-3 py-1.5 rounded transition-colors"
                        >
                          Restock
                        </button>
                    </td>
                  </tr>
                );
                })}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-slate-400">
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
