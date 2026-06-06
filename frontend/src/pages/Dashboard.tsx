import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Users, FileText, CheckSquareOffset, Receipt } from '@phosphor-icons/react';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

export default function Dashboard() {
  const { user } = useAuth();
  const [statsData, setStatsData] = useState<any>({
    totalVendors: 0, activeRFQs: 0, pendingApprovals: 0, totalPOs: 0, totalInvoices: 0, totalQuotations: 0, totalSpend: 0
  });
  const [recentRFQs, setRecentRFQs] = useState<any[]>([]);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        setStatsData(res.data.stats);
        setRecentRFQs(res.data.recentRFQs);
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      }
    };
    fetchDashboard();
  }, []);
  
  const stats = [
    { title: 'Total Vendors', value: statsData.totalVendors, icon: <Users size={24} className="text-blue-500" />, trend: 'System recorded', roles: ['Admin'] },
    { title: 'Active RFQs', value: statsData.activeRFQs, icon: <FileText size={24} className="text-amber-500" />, trend: 'Currently open', roles: ['Admin', 'Procurement Officer', 'Vendor'] },
    { title: 'Pending Approvals', value: statsData.pendingApprovals, icon: <CheckSquareOffset size={24} className="text-rose-500" />, trend: 'Needs attention', roles: ['Admin', 'Manager'] },
    { title: 'Purchase Orders', value: statsData.totalPOs, icon: <Receipt size={24} className="text-emerald-500" />, trend: 'Total issued', roles: ['Admin', 'Procurement Officer', 'Vendor'] },
  ];

  const visibleStats = stats.filter(stat => stat.roles.includes(user?.role || ''));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back, {user?.name}
        </h1>
        <p className="text-sm text-neutral-500 mt-1">
          {user?.role} — Today's Overview
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {visibleStats.map((stat, i) => (
          <Card key={i} className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60 overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-white/0 dark:from-white/5 dark:to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                {stat.title}
              </CardTitle>
              <div className="w-10 h-10 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
                {stat.icon}
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tracking-tight">{stat.value}</div>
              <p className="text-xs text-neutral-500 mt-1">{stat.trend}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {['Admin', 'Procurement Officer', 'Vendor'].includes(user?.role || '') && (
          <Card className={`${['Admin'].includes(user?.role || '') ? 'lg:col-span-2' : 'lg:col-span-3'} border-neutral-200/60 shadow-sm dark:border-neutral-800/60`}>
            <CardHeader>
              <CardTitle>Recent RFQs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentRFQs.length === 0 ? (
                  <p className="text-sm text-neutral-500">No active RFQs available.</p>
                ) : recentRFQs.map((rfq) => (
                  <div key={rfq.id} className="flex items-center justify-between p-4 rounded-lg border border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
                    <div>
                      <h4 className="font-medium text-sm">{rfq.title}</h4>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {rfq.category && `${rfq.category} • `}
                        Qty: {rfq.quantity || 1} • Deadline: {new Date(rfq.deadline).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant={rfq.status === 'Open' ? 'default' : rfq.status === 'Awarded' ? 'outline' : 'secondary'}
                      className={rfq.status === 'Open' ? 'bg-blue-100 text-blue-700 hover:bg-blue-100' : rfq.status === 'Awarded' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : ''}>
                      {rfq.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {['Admin', 'Manager'].includes(user?.role || '') && (
          <Card className={`${['Manager'].includes(user?.role || '') ? 'lg:col-span-3' : ''} border-neutral-200/60 shadow-sm dark:border-neutral-800/60`}>
            <CardHeader>
              <CardTitle>Pending Approvals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {statsData.pendingApprovals === 0 ? (
                  <p className="text-sm text-neutral-500">No pending approvals at the moment.</p>
                ) : (
                  <p className="text-sm text-neutral-500">{statsData.pendingApprovals} approval(s) waiting for review. Go to Approvals page.</p>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
