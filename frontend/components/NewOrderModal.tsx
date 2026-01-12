"use client";
import React, { useState, useEffect } from 'react';
import { X, Loader2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

interface NewOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function NewOrderModal({ isOpen, onClose, onSuccess }: NewOrderModalProps) {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  
  // Form State
  const [type, setType] = useState<'OUT' | 'IN'>('OUT'); // OUT = Jual, IN = Restock
  const [productId, setProductId] = useState('');
  const [qty, setQty] = useState('');

  // Fetch Products saat modal dibuka
  useEffect(() => {
    if (isOpen) {
        fetch('http://localhost:8000/api/inventory')
            .then(res => res.json())
            .then(data => {
                setProducts(data);
                if (data.length > 0) setProductId(data[0].id); // Default select first
            });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      // Endpoint baru: /api/transactions
      const res = await fetch('http://localhost:8000/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: parseInt(productId),
          quantity: parseInt(qty),
          type: type, // Kirim tipe transaksi
          note: type === 'IN' ? "Manual Restock" : "Manual Sales"
        }),
      });

      if (res.ok) {
        setQty('');
        onSuccess();
        onClose();
      } else {
        const err = await res.json();
        alert(err.detail || "Transaksi Gagal");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md border border-slate-200">
        <div className="flex justify-between items-center mb-6">
            {/* Toggle Type Switcher */}
            <div className="flex bg-slate-100 p-1 rounded-lg">
                <button 
                    onClick={() => setType('OUT')}
                    className={`px-4 py-1.5 rounded-md text-sm font-bold flex items-center gap-2 transition-all ${type === 'OUT' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-400'}`}
                >
                    <ArrowUpCircle size={16}/> SELL (Keluar)
                </button>
                <button 
                    onClick={() => setType('IN')}
                    className={`px-4 py-1.5 rounded-md text-sm font-bold flex items-center gap-2 transition-all ${type === 'IN' ? 'bg-white text-green-600 shadow-sm' : 'text-slate-400'}`}
                >
                    <ArrowDownCircle size={16}/> RESTOCK (Masuk)
                </button>
            </div>
          <button onClick={onClose} className="text-slate-400 hover:text-red-500">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Select Product</label>
            <select 
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-lg bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500"
            >
                {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Stok: {p.stock})</option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Quantity</label>
            <input 
              type="number" 
              required
              min="1"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900"
              placeholder="0"
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`w-full py-2 text-white rounded-lg font-medium transition-all flex justify-center items-center gap-2 ${type === 'OUT' ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
          >
            {loading ? <Loader2 className="animate-spin" size={18}/> : (type === 'OUT' ? "Confirm Sale" : "Confirm Restock")}
          </button>
        </form>
      </div>
    </div>
  );
}