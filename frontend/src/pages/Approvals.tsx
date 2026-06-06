import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Check, X } from '@phosphor-icons/react';
import api from '../lib/api';

export default function Approvals() {
  const [approvals, setApprovals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionDialog, setActionDialog] = useState<{ open: boolean; id: string; action: string }>({ open: false, id: '', action: '' });
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    fetchApprovals();
  }, []);

  const fetchApprovals = async () => {
    try {
      const res = await api.get('/approvals');
      setApprovals(res.data);
    } catch (err) {
      console.error('Failed to fetch approvals', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async () => {
    try {
      await api.patch(`/approvals/${actionDialog.id}`, {
        status: actionDialog.action,
        remarks
      });
      setActionDialog({ open: false, id: '', action: '' });
      setRemarks('');
      fetchApprovals();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Action failed');
    }
  };

  const pending = approvals.filter(a => a.status === 'Pending');
  const history = approvals.filter(a => a.status !== 'Pending');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Approval Workflow</h1>
        <p className="text-sm text-neutral-500">Review and authorize procurement requests.</p>
      </div>

      <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60 border-l-4 border-l-amber-500">
        <CardHeader className="py-4">
          <CardTitle className="text-base font-medium">
            Pending Your Approval ({pending.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-neutral-50 dark:bg-neutral-900/50">
              <TableRow>
                <TableHead>RFQ</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Requested By</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-neutral-500">Loading...</TableCell></TableRow>
              ) : pending.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-neutral-500">No pending approvals.</TableCell></TableRow>
              ) : pending.map((app) => (
                <TableRow key={app.id}>
                  <TableCell className="font-medium">{app.quotation?.rfq?.title || 'N/A'}</TableCell>
                  <TableCell>{app.quotation?.vendor?.companyName || 'N/A'}</TableCell>
                  <TableCell className="font-bold">₹{app.quotation?.totalPrice?.toLocaleString()}</TableCell>
                  <TableCell className="text-neutral-500">{app.requestedBy?.name || 'N/A'}</TableCell>
                  <TableCell className="text-neutral-500 text-sm">{new Date(app.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200"
                        onClick={() => setActionDialog({ open: true, id: app.id, action: 'Rejected' })}>
                        <X size={16} className="mr-1" /> Reject
                      </Button>
                      <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white"
                        onClick={() => setActionDialog({ open: true, id: app.id, action: 'Approved' })}>
                        <Check size={16} className="mr-1" /> Approve
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60">
        <CardHeader className="py-4">
          <CardTitle className="text-base font-medium">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-neutral-50 dark:bg-neutral-900/50">
              <TableRow>
                <TableHead>RFQ</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Remarks</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-neutral-500">No approval history yet.</TableCell></TableRow>
              ) : history.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.quotation?.rfq?.title || 'N/A'}</TableCell>
                  <TableCell>{item.quotation?.vendor?.companyName || 'N/A'}</TableCell>
                  <TableCell className="font-bold">₹{item.quotation?.totalPrice?.toLocaleString()}</TableCell>
                  <TableCell className="text-neutral-500 text-sm">{new Date(item.updatedAt).toLocaleDateString()}</TableCell>
                  <TableCell className="text-neutral-500 text-sm max-w-[200px] truncate">{item.remarks || 'N/A'}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={item.status === 'Approved' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-rose-100 text-rose-700 border-rose-200'}>
                      {item.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={actionDialog.open} onOpenChange={(open) => setActionDialog(prev => ({ ...prev, open }))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{actionDialog.action === 'Approved' ? 'Approve Request' : 'Reject Request'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Remarks</Label>
              <Textarea value={remarks} onChange={e => setRemarks(e.target.value)}
                placeholder={actionDialog.action === 'Approved' ? 'e.g. Approved within budget.' : 'e.g. Rejected due to high cost.'} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog({ open: false, id: '', action: '' })}>Cancel</Button>
            <Button className={actionDialog.action === 'Approved' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-rose-600 hover:bg-rose-700 text-white'}
              onClick={handleApproval}>
              {actionDialog.action === 'Approved' ? 'Confirm Approve' : 'Confirm Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
