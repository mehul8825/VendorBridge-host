import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { FilePdf, Printer, PaperPlaneRight } from '@phosphor-icons/react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

export default function Invoices() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<any[]>([]);
  const [posWithoutInvoice, setPosWithoutInvoice] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const canGenerate = ['Admin', 'Procurement Officer'].includes(user?.role || '');

  useEffect(() => {
    fetchInvoices();
    if (canGenerate) fetchPOs();
  }, []);

  const fetchInvoices = async () => {
    try {
      const res = await api.get('/invoices');
      setInvoices(res.data);
    } catch (err) {
      console.error('Failed to fetch invoices', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPOs = async () => {
    try {
      const res = await api.get('/pos');
      // Filter POs that don't have an invoice yet
      setPosWithoutInvoice(res.data.filter((po: any) => !po.invoice && po.status !== 'Cancelled'));
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateInvoice = async (poId: string) => {
    try {
      await api.post('/invoices', { poId, taxRate: 18 });
      fetchInvoices();
      fetchPOs();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to generate invoice');
    }
  };

  const handleMarkPaid = async (invoiceId: string) => {
    try {
      await api.patch(`/invoices/${invoiceId}/status`, { status: 'Paid' });
      fetchInvoices();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const totalOutstanding = invoices.filter(i => i.status === 'Pending').reduce((sum, i) => sum + (i.totalAmount || 0), 0);
  const totalPaid = invoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + (i.totalAmount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Invoices</h1>
          <p className="text-sm text-neutral-500">Track and manage vendor payments and generated invoices.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60 bg-blue-50/50 dark:bg-blue-900/10 border-l-4 border-l-blue-500">
          <CardHeader className="py-4 pb-2">
            <CardTitle className="text-sm font-medium text-neutral-500">Total Outstanding</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-700 dark:text-blue-400">₹{totalOutstanding.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60 bg-emerald-50/50 dark:bg-emerald-900/10 border-l-4 border-l-emerald-500">
          <CardHeader className="py-4 pb-2">
            <CardTitle className="text-sm font-medium text-neutral-500">Total Paid</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-700 dark:text-emerald-400">₹{totalPaid.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60">
          <CardHeader className="py-4 pb-2">
            <CardTitle className="text-sm font-medium text-neutral-500">Total Invoices</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{invoices.length}</div>
          </CardContent>
        </Card>
      </div>

      {canGenerate && posWithoutInvoice.length > 0 && (
        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60 border-l-4 border-l-amber-500">
          <CardHeader className="py-4">
            <CardTitle className="text-base font-medium">POs Ready for Invoice</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {posWithoutInvoice.map(po => (
                <div key={po.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800">
                  <div>
                    <h4 className="font-medium text-sm">{po.poNumber}</h4>
                    <p className="text-xs text-neutral-500">{po.quotation?.vendor?.companyName} • ₹{po.totalAmount?.toLocaleString()}</p>
                  </div>
                  <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2" onClick={() => handleGenerateInvoice(po.id)}>
                    <PaperPlaneRight size={14} /> Generate Invoice
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60">
        <CardHeader className="py-4">
          <CardTitle className="text-base font-medium">All Invoices</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-neutral-50 dark:bg-neutral-900/50">
              <TableRow>
                <TableHead>Invoice #</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>PO Ref</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Base Amount</TableHead>
                <TableHead>Tax</TableHead>
                <TableHead className="font-bold">Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={9} className="text-center py-8 text-neutral-500">Loading...</TableCell></TableRow>
              ) : invoices.length === 0 ? (
                <TableRow><TableCell colSpan={9} className="text-center py-8 text-neutral-500">No invoices generated yet.</TableCell></TableRow>
              ) : invoices.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell className="font-medium">{inv.invoiceNumber}</TableCell>
                  <TableCell className="font-medium">{inv.purchaseOrder?.quotation?.vendor?.companyName || 'N/A'}</TableCell>
                  <TableCell className="text-neutral-500 text-xs">{inv.purchaseOrder?.poNumber || 'N/A'}</TableCell>
                  <TableCell className="text-neutral-500">{new Date(inv.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell className="text-neutral-500">₹{inv.baseAmount?.toLocaleString()}</TableCell>
                  <TableCell className="text-neutral-500">₹{inv.taxAmount?.toLocaleString()}</TableCell>
                  <TableCell className="font-bold text-emerald-600 dark:text-emerald-400">₹{inv.totalAmount?.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={
                      inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-amber-100 text-amber-700 border-amber-200'
                    }>{inv.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {canGenerate && inv.status === 'Pending' && (
                        <Button variant="ghost" size="sm" className="h-8 text-emerald-600 hover:text-emerald-700" onClick={() => handleMarkPaid(inv.id)}>
                          Mark Paid
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-500 hover:text-blue-600" title="Download PDF">
                        <FilePdf size={16} />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-500 hover:text-blue-600" title="Print">
                        <Printer size={16} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
