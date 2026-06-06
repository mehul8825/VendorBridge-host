import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { FilePdf, Printer, EnvelopeSimple } from '@phosphor-icons/react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

export default function PurchaseOrders() {
  const { user } = useAuth();
  const [pos, setPOs] = useState<any[]>([]);
  const [approvedQuotations, setApprovedQuotations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const canGenerate = ['Admin', 'Procurement Officer'].includes(user?.role || '');

  useEffect(() => {
    fetchPOs();
    if (canGenerate) fetchApprovedQuotations();
  }, []);

  const fetchPOs = async () => {
    try {
      const res = await api.get('/pos');
      setPOs(res.data);
    } catch (err) {
      console.error('Failed to fetch POs', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchApprovedQuotations = async () => {
    try {
      const res = await api.get('/quotations');
      // Filter quotations that are approved but don't have a PO yet
      setApprovedQuotations(res.data.filter((q: any) => q.status === 'Approved'));
    } catch (err) {
      console.error(err);
    }
  };

  const handleGeneratePO = async (quotationId: string) => {
    try {
      await api.post('/pos', { quotationId });
      fetchPOs();
      fetchApprovedQuotations();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to generate PO');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Purchase Orders</h1>
          <p className="text-sm text-neutral-500">Generate and manage official procurement documents.</p>
        </div>
      </div>

      {canGenerate && approvedQuotations.length > 0 && (
        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60 border-l-4 border-l-emerald-500">
          <CardHeader className="py-4">
            <CardTitle className="text-base font-medium">Ready for PO Generation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {approvedQuotations.map(q => (
                <div key={q.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800">
                  <div>
                    <h4 className="font-medium text-sm">{q.rfq?.title || 'N/A'}</h4>
                    <p className="text-xs text-neutral-500">{q.vendor?.companyName} • ₹{q.totalPrice?.toLocaleString()}</p>
                  </div>
                  <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => handleGeneratePO(q.id)}>
                    Generate PO
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60">
        <CardHeader className="py-4">
          <CardTitle className="text-base font-medium">All Purchase Orders</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-neutral-50 dark:bg-neutral-900/50">
              <TableRow>
                <TableHead>PO Number</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Related RFQ</TableHead>
                <TableHead>Date Issued</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-neutral-500">Loading...</TableCell></TableRow>
              ) : pos.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-neutral-500">No purchase orders yet.</TableCell></TableRow>
              ) : pos.map((po) => (
                <TableRow key={po.id}>
                  <TableCell className="font-medium text-blue-600 dark:text-blue-400">{po.poNumber}</TableCell>
                  <TableCell className="font-medium">{po.quotation?.vendor?.companyName || 'N/A'}</TableCell>
                  <TableCell className="text-neutral-500 text-xs">{po.quotation?.rfq?.title || 'N/A'}</TableCell>
                  <TableCell className="text-neutral-500">{new Date(po.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell className="font-bold">₹{po.totalAmount?.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={
                      po.status === 'Issued' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                      po.status === 'Completed' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                      'bg-neutral-100 text-neutral-700 border-neutral-200'
                    }>{po.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-500 hover:text-blue-600" title="Download PDF">
                        <FilePdf size={16} />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-500 hover:text-blue-600" title="Print PO">
                        <Printer size={16} />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-500 hover:text-blue-600" title="Email to Vendor">
                        <EnvelopeSimple size={16} />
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
