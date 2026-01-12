"use client";

import React, { useState, useEffect } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { 
  AlertTriangle, TrendingUp, Package, Activity, Loader2, Download, Plus, Archive 
} from 'lucide-react';

// --- IMPORT KOMPONEN PENDUKUNG ---
import NewOrderModal from './NewOrderModal';
import AddProductModal from './AddProductModal';
import RecentActivity from './RecentActivity';
import { formatRupiah } from '../lib/utils'; // Pastikan file ini ada

// --- TYPE DEFINITIONS ---
interface MetricData {
  forecast_demand: number;
  stock_value: string;
  accuracy: string;
}

interface ChartData {
  date: string;
  sales: number | null;
  forecast: number | null;
}

interface InventoryItem {
  id: number;
  name: string;
  stock: number;
  reorderPoint: number;
  status: string;
  forecast: string;
}

interface CardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend: string;
  trendColor: string;
  alert?: boolean;
}

export default function SmartDashboard() {
  // --- STATE MANAGEMENT ---
  const [data, setData] = useState<ChartData[]>([]);
  const [metrics, setMetrics] = useState<MetricData>({ 
    forecast_demand: 0, 
    stock_value: "-", 
    accuracy: "-" 
  });
  
  const [inventoryList, setInventoryList] = useState<InventoryItem[]>([]); 
  const [history, setHistory] = useState([]); // State untuk Log History
  
  const [loading, setLoading] = useState(true);
  
  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false); // Transaksi
  const [isAddProductOpen, setIsAddProductOpen] = useState(false); // Produk Baru

  // --- DATA FETCHING ---
  const fetchData = async () => {
    try {
      // 1. Dashboard Metrics & Chart
      const resDashboard = await fetch('http://localhost:8000/api/dashboard');
      const jsonDashboard = await resDashboard.json();
      setData(jsonDashboard.chart_data);
      setMetrics(jsonDashboard.metrics);

      // 2. Inventory List
      const resInventory = await fetch('http://localhost:8000/api/inventory');
      const jsonInventory = await resInventory.json();
      setInventoryList(jsonInventory);

      // 3. History Log (Audit Trail)
      const resHistory = await fetch('http://localhost:8000/api/history');
      const jsonHistory = await resHistory.json();
      setHistory(jsonHistory);

      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch backend:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
        <div className="h-screen flex flex-col items-center justify-center bg-slate-50 text-slate-400">
            <Loader2 className="animate-spin mb-4 text-indigo-600" size={48} /> 
            <p className="font-medium">Syncing with Warehouse AI...</p>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8 text-slate-900 font-sans">
      
      {/* HEADER */}
      <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Inventory Command Center</h1>
          <p className="text-slate-500 mt-1">AI-Driven Stock Prediction & Analytics</p>
        </div>
        <div className="flex gap-3">
            <button 
                onClick={() => setIsAddProductOpen(true)}
                className="px-4 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700 text-sm font-medium transition-all flex items-center gap-2"
            >
                <Plus size={16} /> Product
            </button>
            <button className="px-4 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700 text-sm font-medium transition-all flex items-center gap-2">
                <Download size={16} /> Export
            </button>
            <button 
                onClick={() => setIsModalOpen(true)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-lg shadow-indigo-200 text-sm font-medium transition-all flex items-center gap-2"
            >
                <Archive size={16} /> Transaction
            </button>
        </div>
      </header>

      {/* METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card 
            title="Total Stock Value" 
            value={metrics.stock_value} // Backend sekarang kirim unit, nanti bisa diganti value rupiah
            icon={<Package className="text-blue-600" />} 
            trend="Real-time Inventory" 
            trendColor="text-blue-600"
        />
        <Card 
            title="Forecasted Demand" 
            value={`${metrics.forecast_demand} Units`} 
            icon={<TrendingUp className="text-purple-600" />} 
            trend="Next 7 Days Prediction" 
            trendColor="text-indigo-600 font-bold"
        />
        <Card 
            title="Model Accuracy" 
            value={metrics.accuracy} 
            icon={<Activity className="text-emerald-600" />} 
            trend="Linear Regression" 
            trendColor="text-slate-500"
        />
        <Card 
            title="Critical Actions" 
            value={`${inventoryList.filter(i => i.status === 'CRITICAL').length} Items`} 
            icon={<AlertTriangle className="text-red-600" />} 
            trend="Requires immediate order" 
            trendColor="text-red-600"
            alert={inventoryList.some(i => i.status === 'CRITICAL')}
        />
      </div>

      {/* DASHBOARD LAYOUT: CHART + ACTIVITY -> TABLE */}
      <div className="space-y-8">
        
        {/* ROW 1: CHART (2/3) & RECENT ACTIVITY (1/3) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* CHART SECTION */}
            <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h3 className="text-lg font-bold text-slate-800">Sales Analytics</h3>
                        <p className="text-xs text-slate-400">Historical sales vs AI Prediction</p>
                    </div>
                    <div className="flex gap-3 text-sm">
                        <span className="flex items-center gap-1.5"><div className="w-2 h-2 bg-indigo-500 rounded-full"></div> Actual</span>
                        <span className="flex items-center gap-1.5"><div className="w-2 h-2 bg-emerald-400 rounded-full"></div> Forecast</span>
                    </div>
                </div>
                <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                        <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                        <Area type="monotone" dataKey="sales" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" animationDuration={1500} />
                        <Area type="monotone" dataKey="forecast" stroke="#34d399" strokeWidth={2} strokeDasharray="5 5" fill="none" animationDuration={1500} />
                      </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* RECENT ACTIVITY SECTION */}
            <div className="lg:col-span-1 h-full">
                <RecentActivity activities={history} />
            </div>
        </div>

        {/* ROW 2: INVENTORY TABLE (FULL WIDTH) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Inventory Status Overview</h3>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="text-slate-400 text-xs uppercase tracking-wider border-b border-slate-100">
                            <th className="pb-3 font-semibold pl-2">Product Name</th>
                            <th className="pb-3 font-semibold text-center">Stock Level</th>
                            <th className="pb-3 font-semibold text-center">Reorder Point</th>
                            <th className="pb-3 font-semibold text-center">Daily Usage (Est)</th>
                            <th className="pb-3 font-semibold text-right pr-2">Status</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm text-slate-600">
                        {inventoryList.length === 0 ? (
                             <tr><td colSpan={5} className="text-center py-8 text-slate-400">No inventory data found.</td></tr>
                        ) : (
                            inventoryList.map((item) => (
                                <tr key={item.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors group">
                                    <td className="py-4 font-medium text-slate-800 pl-2">{item.name}</td>
                                    <td className="py-4 text-center">
                                        <span className="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded">{item.stock}</span>
                                    </td>
                                    <td className="py-4 text-center text-slate-400">{item.reorderPoint}</td>
                                    <td className="py-4 text-center text-indigo-500 font-medium">{item.forecast}</td>
                                    <td className="py-4 text-right pr-2">
                                        {item.status === 'CRITICAL' ? (
                                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">CRITICAL</span>
                                        ) : item.status === 'Warning' ? (
                                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-700 border border-yellow-200">LOW STOCK</span>
                                        ) : (
                                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">HEALTHY</span>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>

      </div>

      {/* MODALS */}
      <NewOrderModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchData} 
      />
      <AddProductModal 
        isOpen={isAddProductOpen} 
        onClose={() => setIsAddProductOpen(false)}
        onSuccess={fetchData} 
      />

    </div>
  );
}

// --- METRIC CARD COMPONENT ---
function Card({ title, value, icon, trend, trendColor, alert = false }: CardProps) {
    return (
        <div className={`bg-white p-6 rounded-xl shadow-sm border transition-all hover:shadow-md ${alert ? 'border-red-200 bg-red-50/10' : 'border-slate-200'}`}>
            <div className="flex justify-between items-start mb-4">
                <div className={`p-2 rounded-lg ${alert ? 'bg-red-100' : 'bg-slate-100'}`}>
                    {icon}
                </div>
                {alert && <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>}
            </div>
            <h3 className="text-slate-500 text-sm font-medium">{title}</h3>
            <div className="flex items-end gap-2 mt-1">
                <h2 className="text-2xl font-bold text-slate-900">{value}</h2>
            </div>
            <p className={`text-xs mt-2 ${trendColor} font-medium flex items-center gap-1`}>
                {trend}
            </p>
        </div>
    );
}