import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

export default function Quotations() {
  const { user } = useAuth();
  const [quotations, setQuotations] = useState<any[]>([]);
  const [rfqs, setRfqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRfqId, setSelectedRfqId] = useState<string>('');
  const [rfqQuotations, setRfqQuotations] = useState<any[]>([]);

  // Vendor submit form
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [submitRfqId, setSubmitRfqId] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [totalPrice, setTotalPrice] = useState('');
  const [deliveryTimeline, setDeliveryTimeline] = useState('');
  const [notes, setNotes] = useState('');

  const isVendor = user?.role === 'Vendor';
  const canSelect = ['Admin', 'Procurement Officer'].includes(user?.role || '');

  useEffect(() => {
    fetchQuotations();
    fetchRFQs();
  }, []);

  const fetchQuotations = async () => {
    try {
      const res = await api.get('/quotations');
      setQuotations(res.data);
    } catch (err) {
      console.error('Failed to fetch quotations', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRFQs = async () => {
    try {
      const res = await api.get('/rfqs');
      setRfqs(res.data);
    } catch (err) {
      console.error('Failed to fetch RFQs', err);
    }
  };

  const fetchRfqQuotations = async (rfqId: string) => {
    try {
      const res = await api.get(`/quotations/rfq/${rfqId}`);
      setRfqQuotations(res.data);
    } catch (err) {
      console.error('Failed to fetch RFQ quotations', err);
    }
  };

  const handleRfqSelect = (rfqId: string) => {
    setSelectedRfqId(rfqId);
    fetchRfqQuotations(rfqId);
  };

  const handleSubmitQuotation = async () => {
    try {
      await api.post('/quotations', {
        rfqId: submitRfqId,
        unitPrice: parseFloat(unitPrice),
        totalPrice: parseFloat(totalPrice),
        deliveryTimeline,
        notes
      });
      setShowSubmitDialog(false);
      setUnitPrice(''); setTotalPrice(''); setDeliveryTimeline(''); setNotes('');
      fetchQuotations();
      if (selectedRfqId) fetchRfqQuotations(selectedRfqId);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit quotation');
    }
  };

  const handleSelectQuotation = async (quotationId: string) => {
    if (!confirm('Select this quotation? Other quotations for this RFQ will be rejected.')) return;
    try {
      await api.patch(`/quotations/${quotationId}/select`);
      fetchQuotations();
      if (selectedRfqId) fetchRfqQuotations(selectedRfqId);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to select quotation');
    }
  };

  const handleSendForApproval = async (quotationId: string) => {
    try {
      await api.post('/approvals', { quotationId, remarks: 'Submitted for manager review.' });
      fetchQuotations();
      if (selectedRfqId) fetchRfqQuotations(selectedRfqId);
      alert('Sent for approval!');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to send for approval');
    }
  };

  // Vendor view: show their quotations + ability to submit new
  if (isVendor) {
    const openRfqs = rfqs.filter(r => r.status === 'Open' && !quotations.some(q => q.rfq?.id === r.id));

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">My Quotations</h1>
            <p className="text-sm text-neutral-500">Submit and track your quotations for assigned RFQs.</p>
          </div>
        </div>

        {openRfqs.length > 0 && (
          <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60 border-l-4 border-l-blue-500">
            <CardHeader className="py-4">
              <CardTitle className="text-base font-medium">Open RFQs — Submit Quotation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {openRfqs.map(rfq => (
                  <div key={rfq.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800">
                    <div>
                      <h4 className="font-medium text-sm">{rfq.title}</h4>
                      <p className="text-xs text-neutral-500">Qty: {rfq.quantity || 1} • Deadline: {new Date(rfq.deadline).toLocaleDateString()}</p>
                    </div>
                    <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white"
                      onClick={() => { setSubmitRfqId(rfq.id); setShowSubmitDialog(true); }}>
                      Submit Quotation
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60">
          <CardHeader className="py-4">
            <CardTitle className="text-base font-medium">Submitted Quotations</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-neutral-50 dark:bg-neutral-900/50">
                <TableRow>
                  <TableHead>RFQ</TableHead>
                  <TableHead>Unit Price</TableHead>
                  <TableHead>Total Price</TableHead>
                  <TableHead>Delivery</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-neutral-500">Loading...</TableCell></TableRow>
                ) : quotations.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-neutral-500">No quotations submitted yet.</TableCell></TableRow>
                ) : quotations.map(q => (
                  <TableRow key={q.id}>
                    <TableCell className="font-medium">{q.rfq?.title || 'N/A'}</TableCell>
                    <TableCell>₹{q.unitPrice?.toLocaleString()}</TableCell>
                    <TableCell className="font-bold">₹{q.totalPrice?.toLocaleString()}</TableCell>
                    <TableCell>{q.deliveryTimeline || 'N/A'}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={
                        q.status === 'Selected' || q.status === 'Approved' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                        q.status === 'Rejected' ? 'bg-rose-100 text-rose-700 border-rose-200' :
                        'bg-blue-100 text-blue-700 border-blue-200'
                      }>{q.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Dialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Submit Quotation</DialogTitle>
              <DialogDescription>Enter your pricing and delivery details for this RFQ.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Unit Price (₹)</Label>
                  <Input type="number" value={unitPrice} onChange={e => setUnitPrice(e.target.value)} placeholder="e.g. 55000" />
                </div>
                <div className="grid gap-2">
                  <Label>Total Price (₹)</Label>
                  <Input type="number" value={totalPrice} onChange={e => setTotalPrice(e.target.value)} placeholder="e.g. 5500000" />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Delivery Timeline</Label>
                <Input value={deliveryTimeline} onChange={e => setDeliveryTimeline(e.target.value)} placeholder="e.g. 14 Days" />
              </div>
              <div className="grid gap-2">
                <Label>Notes</Label>
                <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Additional comments..." />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowSubmitDialog(false)}>Cancel</Button>
              <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={handleSubmitQuotation}>Submit</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // Procurement / Admin view: comparison mode
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Quotation Comparison</h1>
          <p className="text-sm text-neutral-500">Compare bids received for your RFQs to select the best vendor.</p>
        </div>
        <Select value={selectedRfqId} onValueChange={handleRfqSelect}>
          <SelectTrigger className="w-[300px]">
            <SelectValue placeholder="Select an RFQ to compare" />
          </SelectTrigger>
          <SelectContent>
            {rfqs.map(rfq => (
              <SelectItem key={rfq.id} value={rfq.id}>
                {rfq.title} ({rfq.quotations?.length || 0} quotes)
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedRfqId ? (
        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60">
          <CardHeader className="py-4 bg-neutral-50/50 dark:bg-neutral-900/50 border-b">
            <CardTitle className="text-base font-medium flex justify-between items-center">
              <span>{rfqs.find(r => r.id === selectedRfqId)?.title}</span>
              <Badge variant="outline">{rfqQuotations.length} Quotes Received</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader className="bg-neutral-50 dark:bg-neutral-900/50">
                <TableRow>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Unit Price</TableHead>
                  <TableHead>Total Price</TableHead>
                  <TableHead>Delivery</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rfqQuotations.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="text-center py-8 text-neutral-500">No quotations received yet.</TableCell></TableRow>
                ) : rfqQuotations.map((q, i) => (
                  <TableRow key={q.id} className={i === 0 ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''}>
                    <TableCell className="font-medium">{q.vendor?.companyName || 'Unknown'}</TableCell>
                    <TableCell className="text-neutral-500">{q.vendor?.rating || 'N/A'}/5</TableCell>
                    <TableCell>₹{q.unitPrice?.toLocaleString()}</TableCell>
                    <TableCell className={`font-bold ${i === 0 ? 'text-emerald-600' : ''}`}>₹{q.totalPrice?.toLocaleString()}</TableCell>
                    <TableCell>{q.deliveryTimeline || 'N/A'}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={
                        q.status === 'Selected' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                        q.status === 'Rejected' ? 'bg-rose-100 text-rose-700 border-rose-200' :
                        q.status === 'Pending Approval' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                        q.status === 'Approved' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                        'bg-blue-100 text-blue-700 border-blue-200'
                      }>{q.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      {canSelect && q.status === 'Submitted' && (
                        <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={() => handleSelectQuotation(q.id)}>
                          Select
                        </Button>
                      )}
                      {canSelect && q.status === 'Selected' && (
                        <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white" onClick={() => handleSendForApproval(q.id)}>
                          Send for Approval
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60">
          <CardContent className="py-16 text-center text-neutral-500">
            Select an RFQ above to compare quotations from different vendors.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
