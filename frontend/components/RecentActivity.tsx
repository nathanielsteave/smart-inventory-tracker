"use client";
import React from 'react';
import { ArrowUpRight, ArrowDownLeft, Clock } from 'lucide-react';

interface ActivityItem {
  id: number;
  product: string;
  type: 'IN' | 'OUT';
  qty: number;
  date: string;
  note: string;
}

interface RecentActivityProps {
  activities: ActivityItem[];
}

export default function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full">
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Clock size={20} className="text-slate-400"/> Recent Activity
      </h3>
      
      <div className="space-y-4 overflow-y-auto max-h-75 pr-2">
        {activities.length === 0 ? (
           <p className="text-slate-400 text-sm text-center py-4">No transactions yet.</p>
        ) : (
           activities.map((item) => (
            <div key={item.id} className="flex items-start justify-between pb-3 border-b border-slate-50 last:border-0">
                <div className="flex gap-3">
                    <div className={`mt-1 p-1.5 rounded-full ${item.type === 'IN' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                        {item.type === 'IN' ? <ArrowDownLeft size={16}/> : <ArrowUpRight size={16}/>}
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-slate-700">{item.product}</p>
                        <p className="text-xs text-slate-400">{item.date} • {item.note}</p>
                    </div>
                </div>
                <div className={`text-sm font-bold ${item.type === 'IN' ? 'text-green-600' : 'text-red-600'}`}>
                    {item.type === 'IN' ? '+' : '-'}{item.qty}
                </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}