'use client';

import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  X
} from 'lucide-react';
import { useStore, Product } from '@/store/useStore';
import { formatCurrency, cn } from '@/lib/utils';

export default function ProductsPage() {
  const { products, addProduct, deleteProduct } = useStore();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(products[0] || null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isAdding, setIsAdding] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', description: '', weight: '', price: 0, quantity: 0 });

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || newProduct.price <= 0) return;
    addProduct(newProduct);
    setIsAdding(false);
    setNewProduct({ name: '', description: '', weight: '', price: 0, quantity: 0 });
  };

  return (
    <div className="flex flex-1 h-screen overflow-hidden animate-in bg-white text-black">
      {/* Left Panel: List Section */}
      <div className="w-[360px] border-r border-black bg-white flex flex-col relative z-20">
        <div className="p-8 pb-4 border-b border-black">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-[40px] font-bold tracking-tighter leading-none uppercase">Products</h2>
            <button onClick={() => setIsAdding(true)} className="w-10 h-10 bg-black text-white flex items-center justify-center hover:scale-110 transition-transform">
              <Plus className="w-6 h-6" strokeWidth={3} />
            </button>
          </div>
          <div className="relative group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-black" strokeWidth={2.5} />
            <input 
              type="text" 
              placeholder="SEARCH SKU/NAME..." 
              className="w-full bg-white border-2 border-black py-3 pl-10 pr-4 text-[13px] font-bold uppercase focus:outline-none focus:bg-black focus:text-white transition-all placeholder:text-black/50"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredProducts.map((product) => (
            <button
              key={product.id}
              onClick={() => setSelectedProduct(product)}
              className={cn(
                "w-full px-8 py-6 text-left border-b border-black transition-all uppercase",
                selectedProduct?.id === product.id ? "bg-black text-white" : "hover:bg-black/5"
              )}
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-[18px] tracking-tighter truncate pr-4">{product.name}</h4>
                <span className="font-mono text-[11px] mt-1">{product.id}</span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <p className="text-[15px] font-bold">{formatCurrency(product.price)}</p>
                <span className={cn(
                  "text-[10px] font-bold px-2 py-1 border border-current uppercase",
                  product.quantity < 100 ? "bg-white text-black" : ""
                )}>
                  STOCK: {product.quantity}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right Panel: Detail Section */}
      <div className="flex-1 flex flex-col relative z-10 bg-white">
        {selectedProduct ? (
          <div className="p-14 max-w-5xl max-h-screen overflow-y-auto w-full">
             <div className="mb-14 border-b-4 border-black pb-10">
                <p className="font-mono text-[16px] font-bold text-black mb-4 uppercase">{selectedProduct.id}</p>
                <h1 className="text-[72px] font-bold text-black tracking-tighter leading-none mb-10 uppercase">
                  {selectedProduct.name}
                </h1>
                
                <div className="flex gap-4">
                  <button onClick={() => {
                      deleteProduct(selectedProduct.id);
                      setSelectedProduct(null);
                  }} className="px-8 py-3 bg-white border-2 border-black text-black font-bold text-[14px] uppercase hover:bg-black hover:text-white transition-all">
                    Delete Product
                  </button>
                </div>
             </div>

             <div className="grid grid-cols-3 gap-0 mb-14 border-l border-t border-black">
                <div className="p-8 border-r border-b border-black">
                   <p className="text-[12px] font-bold text-black uppercase tracking-widest mb-6">Price</p>
                   <p className="text-[36px] font-bold tracking-tighter uppercase">{formatCurrency(selectedProduct.price)}</p>
                </div>
                <div className="p-8 border-r border-b border-black">
                   <p className="text-[12px] font-bold text-black uppercase tracking-widest mb-6">Quantity</p>
                   <p className="text-[36px] font-bold tracking-tighter uppercase">{selectedProduct.quantity} <span className="text-[16px]">UNITS</span></p>
                </div>
                <div className="p-8 border-r border-b border-black">
                   <p className="text-[12px] font-bold text-black uppercase tracking-widest mb-6">Weight</p>
                   <p className="text-[36px] font-bold tracking-tighter uppercase">{selectedProduct.weight}</p>
                </div>
             </div>

             <div className="max-w-2xl">
                <h3 className="text-[20px] font-bold mb-6 tracking-widest uppercase border-b-2 border-black pb-4">Specifications</h3>
                <p className="text-[18px] leading-relaxed font-medium uppercase">
                  {selectedProduct.description}
                </p>
                <p className="text-[12px] font-bold uppercase mt-12 border-t border-black pt-4 tracking-widest">Last modified: {selectedProduct.lastUpdated}</p>
             </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8 uppercase font-bold tracking-widest">
             SELECT A PRODUCT
          </div>
        )}

        {/* Add Modal */}
        {isAdding && (
          <div className="absolute inset-0 bg-white/95 flex items-center justify-center z-50 animate-in">
             <div className="border-4 border-black w-full max-w-lg p-10 bg-white relative animate-in">
                <button onClick={() => setIsAdding(false)} className="absolute top-6 right-6 p-2 bg-black text-white hover:scale-110 transition-transform">
                  <X className="w-6 h-6" strokeWidth={3} />
                </button>
                <h3 className="text-[32px] font-bold tracking-tighter mb-10 uppercase">Product Entry</h3>
                <form onSubmit={handleAdd} className="space-y-8 uppercase">
                   <div>
                     <label className="block text-[12px] font-bold tracking-widest mb-2">Name</label>
                     <input required value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} type="text" className="w-full border-b-2 border-black bg-transparent py-2 text-[20px] font-bold focus:outline-none focus:bg-black focus:text-white px-2 transition-all" />
                   </div>
                   <div>
                     <label className="block text-[12px] font-bold tracking-widest mb-2">Description</label>
                     <input required value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} type="text" className="w-full border-b-2 border-black bg-transparent py-2 text-[16px] font-bold focus:outline-none focus:bg-black focus:text-white px-2 transition-all" />
                   </div>
                   <div className="grid grid-cols-3 gap-6">
                     <div>
                       <label className="block text-[11px] font-bold tracking-widest mb-2 text-wrap">Price (₹)</label>
                       <input required value={newProduct.price || ''} onChange={e => setNewProduct({...newProduct, price: Number(e.target.value)})} type="number" className="w-full border-b-2 border-black bg-transparent py-2 text-[18px] font-bold focus:outline-none focus:bg-black focus:text-white px-2 transition-all" />
                     </div>
                     <div>
                       <label className="block text-[11px] font-bold tracking-widest mb-2">Stock</label>
                       <input required value={newProduct.quantity || ''} onChange={e => setNewProduct({...newProduct, quantity: Number(e.target.value)})} type="number" className="w-full border-b-2 border-black bg-transparent py-2 text-[18px] font-bold focus:outline-none focus:bg-black focus:text-white px-2 transition-all" />
                     </div>
                     <div>
                       <label className="block text-[11px] font-bold tracking-widest mb-2">Weight</label>
                       <input required value={newProduct.weight} onChange={e => setNewProduct({...newProduct, weight: e.target.value})} type="text" className="w-full border-b-2 border-black bg-transparent py-2 text-[18px] font-bold focus:outline-none focus:bg-black focus:text-white px-2 transition-all" />
                     </div>
                   </div>
                   <div className="pt-6">
                     <button type="submit" className="w-full py-4 bg-black text-white font-bold text-[18px] tracking-widest uppercase hover:invert transition-all">
                       Register Item
                     </button>
                   </div>
                </form>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
