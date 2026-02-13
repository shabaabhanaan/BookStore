"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function SellerDashboard() {
  const [stats, setStats] = useState<{ totalRevenue: number; orderCount: number } | null>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await fetch("/api/seller/dashboard");
        const data = await res.json();

        setStats(data.stats);
        setRecentOrders(data.orders);
        setProducts(data.products);
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-20 animate-fade-in space-y-12">
      <div className="space-y-4">
        <div className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.5em] mb-2">Merchant Terminal</div>
        <h1 className="text-5xl md:text-8xl font-black text-white tracking-tighter leading-none">
          Seller <span className="gradient-text">Command</span>
        </h1>
        <p className="text-gray-400 text-xl font-medium">Manage your operations within the Zeoraz network.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { label: "Total Revenue", value: `$${stats?.totalRevenue?.toLocaleString() || "0.00"}`, icon: "💰" },
          { label: "Active Orders", value: stats?.orderCount || 0, icon: "📦" },
          { label: "Product Listing", value: products?.length || 0, icon: "🏪" },
        ].map((item, i) => (
          <div key={i} className="glass-panel p-8 rounded-[32px] border border-white/5 group hover:border-indigo-500/30 transition-all">
            <div className="text-3xl mb-4">{item.icon}</div>
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">{item.label}</p>
            <p className="text-4xl font-black text-white tracking-tighter">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="glass-panel p-10 rounded-[40px] border border-white/5">
          <h2 className="text-2xl font-black text-white mb-8">Recent Activity</h2>
          <div className="space-y-4 text-gray-400 overflow-x-auto">
            {recentOrders.length > 0 ? (
              <pre className="text-xs bg-black/20 p-4 rounded-2xl">{JSON.stringify(recentOrders, null, 2)}</pre>
            ) : (
              <p className="italic">No recent orders detected.</p>
            )}
          </div>
        </div>

        <div className="glass-panel p-10 rounded-[40px] border border-white/5">
          <h2 className="text-2xl font-black text-white mb-8">Inventory</h2>
          <div className="space-y-4 text-gray-400">
            {products.length > 0 ? (
              <pre className="text-xs bg-black/20 p-4 rounded-2xl">{JSON.stringify(products, null, 2)}</pre>
            ) : (
              <p className="italic">No products in inventory.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
