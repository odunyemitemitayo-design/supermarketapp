
import React, { useState } from 'react';
import { Supplier } from '../types';
import { Search, Truck, Phone, Mail, MapPin, Plus, User, Building2 } from 'lucide-react';

interface SupplierManagementProps {
  suppliers: Supplier[];
  onAddSupplier: (supplier: Supplier) => void;
  onBack: () => void;
}

export const SupplierManagement: React.FC<SupplierManagementProps> = ({ suppliers, onAddSupplier, onBack }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    address: '',
    category: ''
  });

  const filteredSuppliers = suppliers.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newSupplier: Supplier = {
      id: 'sup_' + Date.now().toString(),
      ...formData
    };
    onAddSupplier(newSupplier);
    setIsAdding(false);
    setFormData({ name: '', contactPerson: '', email: '', phone: '', address: '', category: '' });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (isAdding) {
    return (
      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col h-full max-w-4xl mx-auto m-6 animate-in slide-in-from-right-4">
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Building2 className="text-primary-600" />
            Add New Supplier
          </h2>
          <button onClick={() => setIsAdding(false)} className="text-slate-500 hover:text-slate-700 font-medium">Cancel</button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Company Name</label>
              <input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none" placeholder="e.g. Apex Roasters Inc." />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Contact Person</label>
              <input required type="text" name="contactPerson" value={formData.contactPerson} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none" placeholder="e.g. John Doe" />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Category</label>
              <input required type="text" name="category" value={formData.category} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none" placeholder="e.g. Coffee, Packaging" />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
              <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none" placeholder="email@company.com" />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Phone</label>
              <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none" placeholder="(555) 123-4567" />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Address</label>
              <input required type="text" name="address" value={formData.address} onChange={handleChange} className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:border-primary-500 outline-none" placeholder="Full business address" />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
             <button type="submit" className="px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold shadow-lg shadow-primary-500/20">
               Save Supplier
             </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
       {/* Header */}
       <div className="flex items-center justify-between mb-8">
          <div>
             <h2 className="text-3xl font-bold text-slate-800">Supplier Directory</h2>
             <p className="text-slate-500 mt-1">Manage vendor contacts and relationships.</p>
          </div>
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-primary-500/20 flex items-center gap-2 transition-all hover:-translate-y-0.5"
          >
            <Plus size={20} />
            Add Supplier
          </button>
       </div>

       {/* Search */}
       <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search suppliers by name, contact, or category..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-4 rounded-xl border border-slate-200 focus:ring-4 focus:ring-primary-500/10 outline-none shadow-sm text-lg"
          />
       </div>

       {/* Grid */}
       <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 overflow-y-auto pb-10">
          {filteredSuppliers.map(supplier => (
            <div key={supplier.id} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow group">
               <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-100 transition-colors">
                     <Truck size={24} />
                  </div>
                  <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                    {supplier.category}
                  </span>
               </div>
               
               <h3 className="font-bold text-xl text-slate-800 mb-1">{supplier.name}</h3>
               
               <div className="space-y-3 mt-4 text-sm text-slate-600">
                  <div className="flex items-center gap-3">
                     <User size={16} className="text-slate-400" />
                     <span className="font-medium">{supplier.contactPerson}</span>
                  </div>
                  <div className="flex items-center gap-3">
                     <Mail size={16} className="text-slate-400" />
                     <a href={`mailto:${supplier.email}`} className="hover:text-primary-600 transition-colors">{supplier.email}</a>
                  </div>
                  <div className="flex items-center gap-3">
                     <Phone size={16} className="text-slate-400" />
                     <a href={`tel:${supplier.phone}`} className="hover:text-primary-600 transition-colors">{supplier.phone}</a>
                  </div>
                   <div className="flex items-start gap-3">
                     <MapPin size={16} className="text-slate-400 mt-0.5" />
                     <span className="text-slate-500">{supplier.address}</span>
                  </div>
               </div>
            </div>
          ))}
          
          {filteredSuppliers.length === 0 && (
             <div className="col-span-full text-center py-20 opacity-50">
                <Truck size={48} className="mx-auto mb-4" />
                <p className="text-lg font-medium">No suppliers found.</p>
             </div>
          )}
       </div>
    </div>
  );
};
