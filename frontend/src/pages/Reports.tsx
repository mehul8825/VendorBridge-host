import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { DownloadSimple, PresentationChart } from '@phosphor-icons/react';
import api from '../lib/api';

export default function Reports() {
  const [stats, setStats] = useState<any>({});

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        setStats(res.data.stats);
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-sm text-neutral-500">Gain insights into your procurement spending and vendor performance.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <PresentationChart size={16} />
            View Presentation
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
            <DownloadSimple size={16} />
            Export Data
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60">
          <CardHeader className="py-4 pb-2">
            <CardTitle className="text-sm font-medium text-neutral-500">Total Spend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">₹{(stats.totalSpend || 0).toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60">
          <CardHeader className="py-4 pb-2">
            <CardTitle className="text-sm font-medium text-neutral-500">Active Vendors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalVendors || 0}</div>
          </CardContent>
        </Card>
        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60">
          <CardHeader className="py-4 pb-2">
            <CardTitle className="text-sm font-medium text-neutral-500">Total RFQs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.activeRFQs || 0}</div>
          </CardContent>
        </Card>
        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60">
          <CardHeader className="py-4 pb-2">
            <CardTitle className="text-sm font-medium text-neutral-500">Purchase Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalPOs || 0}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60 h-[300px] flex flex-col">
          <CardHeader>
            <CardTitle className="text-base font-medium">Monthly Spending Trend</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex items-end pb-8 px-8 gap-2 relative">
            <div className="absolute left-2 top-0 bottom-8 border-r border-neutral-200 dark:border-neutral-800 flex flex-col justify-between text-xs text-neutral-400 py-2">
              <span>₹50k</span>
              <span>₹25k</span>
              <span>₹0</span>
            </div>
            <div className="flex-1 flex items-end justify-between h-full pt-8 pl-6">
              {[30, 45, 25, 60, 40, 75].map((h, i) => (
                <div key={i} className="w-[12%] bg-blue-500 rounded-t-sm group relative transition-all hover:bg-blue-600" style={{ height: `${h}%` }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-neutral-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    ₹{(h * 1000).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
            <div className="absolute bottom-2 left-8 right-8 flex justify-between text-xs text-neutral-500 font-medium">
              <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60 h-[300px] flex flex-col">
          <CardHeader>
            <CardTitle className="text-base font-medium">Procurement Summary</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center gap-4 px-6">
            {[
              { name: 'Total Quotations', value: stats.totalQuotations || 0, max: 100, color: 'bg-blue-500' },
              { name: 'Purchase Orders', value: stats.totalPOs || 0, max: 50, color: 'bg-emerald-500' },
              { name: 'Invoices Generated', value: stats.totalInvoices || 0, max: 50, color: 'bg-amber-500' },
              { name: 'Pending Approvals', value: stats.pendingApprovals || 0, max: 20, color: 'bg-purple-500' },
            ].map((item, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-neutral-700 dark:text-neutral-300">{item.name}</span>
                  <span className="text-neutral-500">{item.value}</span>
                </div>
                <div className="h-2 w-full bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                  <div className={`h-full ${item.color} rounded-full transition-all`} style={{ width: `${Math.min((item.value / item.max) * 100, 100)}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      
      <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60 bg-blue-600 text-white">
        <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-bold mb-2">Procurement Efficiency</h3>
            <p className="text-blue-100 max-w-lg">
              Your procurement system has processed {stats.totalPOs || 0} purchase orders and {stats.totalInvoices || 0} invoices. 
              Monitor trends and optimize your vendor relationships.
            </p>
          </div>
          <Button variant="secondary" className="bg-white text-blue-600 hover:bg-neutral-50 shrink-0">
            Generate Detailed Report
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
