import { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, MagnifyingGlass } from '@phosphor-icons/react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

export default function RFQs() {
  const { user } = useAuth();
  const [rfqs, setRfqs] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [category, setCategory] = useState('');
  const [selectedVendorIds, setSelectedVendorIds] = useState<string[]>([]);

  const fetchRFQs = async () => {
    try {
      const res = await api.get('/rfqs');
      setRfqs(res.data);
    } catch (err) {
      console.error('Failed to fetch RFQs', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchVendors = async () => {
    try {
      const res = await api.get('/vendors');
      setVendors(res.data);
    } catch (err) {
      console.error('Failed to fetch vendors', err);
    }
  };

  useEffect(() => {
    fetchRFQs();
    if (['Admin', 'Procurement Officer'].includes(user?.role || '')) {
      fetchVendors();
    }
  }, []);

  const handleCreateRFQ = async () => {
    try {
      await api.post('/rfqs', {
        title, description, deadline,
        quantity: parseInt(quantity) || 1,
        category,
        vendorIds: selectedVendorIds
      });
      setIsOpen(false);
      setTitle(''); setDescription(''); setDeadline(''); setQuantity('1'); setCategory(''); setSelectedVendorIds([]);
      fetchRFQs();
    } catch (err) {
      console.error('Failed to create RFQ', err);
      alert('Failed to create RFQ');
    }
  };

  const toggleVendor = (vendorId: string) => {
    setSelectedVendorIds(prev =>
      prev.includes(vendorId)
        ? prev.filter(id => id !== vendorId)
        : [...prev, vendorId]
    );
  };

  const canCreate = ['Admin', 'Procurement Officer'].includes(user?.role || '');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Request for Quotations (RFQs)</h1>
          <p className="text-sm text-neutral-500">
            {user?.role === 'Vendor' ? 'View RFQs assigned to you and submit quotations.' : 'Create and manage your procurement requests.'}
          </p>
        </div>
        {canCreate && (
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
                <Plus size={16} />
                Create RFQ
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New RFQ</DialogTitle>
                <DialogDescription>Fill out the details and assign vendors to invite them to bid.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="title">RFQ Title</Label>
                    <Input id="title" placeholder="e.g. 50 Dell Laptops" value={title} onChange={e => setTitle(e.target.value)} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="category">Category</Label>
                    <Input id="category" placeholder="e.g. IT Hardware" value={category} onChange={e => setCategory(e.target.value)} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input id="quantity" type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)} />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="deadline">Submission Deadline</Label>
                    <Input id="deadline" type="date" value={deadline} onChange={e => setDeadline(e.target.value)} />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Detailed Description</Label>
                  <Textarea id="description" placeholder="Specify technical requirements, warranty expectations, etc." className="h-24" value={description} onChange={e => setDescription(e.target.value)} />
                </div>
                <div className="grid gap-2">
                  <Label>Assign Vendors</Label>
                  <div className="border rounded-md p-3 max-h-40 overflow-y-auto space-y-2">
                    {vendors.filter(v => v.status === 'Approved').length === 0 ? (
                      <p className="text-sm text-neutral-500">No approved vendors available.</p>
                    ) : vendors.filter(v => v.status === 'Approved').map((vendor) => (
                      <label key={vendor.id} className="flex items-center gap-2 cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-800 p-1.5 rounded">
                        <input
                          type="checkbox"
                          checked={selectedVendorIds.includes(vendor.id)}
                          onChange={() => toggleVendor(vendor.id)}
                          className="rounded border-neutral-300"
                        />
                        <span className="text-sm font-medium">{vendor.companyName}</span>
                        <span className="text-xs text-neutral-500 ml-auto">{vendor.category || ''}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={handleCreateRFQ}>Publish RFQ</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60">
        <CardHeader className="py-4 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            {user?.role === 'Vendor' ? 'My Assigned RFQs' : 'All RFQs'}
          </CardTitle>
          <div className="relative">
            <MagnifyingGlass className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-500" />
            <Input type="search" placeholder="Search RFQs..." className="pl-8 h-9 w-[250px]" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-neutral-50 dark:bg-neutral-900/50">
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Deadline</TableHead>
                <TableHead className="text-center">Quotes</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-neutral-500">Loading RFQs...</TableCell>
                </TableRow>
              ) : rfqs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-neutral-500">
                    {user?.role === 'Vendor' ? 'No RFQs assigned to you yet.' : 'No RFQs found.'}
                  </TableCell>
                </TableRow>
              ) : rfqs.map((rfq) => (
                <TableRow key={rfq.id}>
                  <TableCell className="font-medium">{rfq.title}</TableCell>
                  <TableCell className="text-neutral-500">{rfq.category || 'N/A'}</TableCell>
                  <TableCell>{rfq.quantity || 1}</TableCell>
                  <TableCell className="text-neutral-500">{new Date(rfq.deadline).toLocaleDateString()}</TableCell>
                  <TableCell className="text-center font-medium">{rfq.quotations?.length || 0}</TableCell>
                  <TableCell>
                    <Badge variant={rfq.status === 'Open' ? 'default' : rfq.status === 'Awarded' ? 'outline' : 'secondary'}
                      className={
                        rfq.status === 'Open' ? 'bg-blue-100 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400' :
                        rfq.status === 'Awarded' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : ''
                      }>
                      {rfq.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="h-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                      View
                    </Button>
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
