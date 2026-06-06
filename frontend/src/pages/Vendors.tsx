import { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { Plus, MagnifyingGlass } from '@phosphor-icons/react';
import api from '../lib/api';

export default function Vendors() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  const [companyName, setCompanyName] = useState('');
  const [category, setCategory] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [gstNumber, setGstNumber] = useState('');

  const fetchVendors = async () => {
    try {
      const res = await api.get('/vendors');
      setVendors(res.data);
    } catch (err) {
      console.error('Failed to fetch vendors', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const handleCreateVendor = async () => {
    try {
      await api.post('/vendors', { companyName, category, contactPerson, contactEmail, contactPhone, gstNumber });
      setIsOpen(false);
      setCompanyName(''); setCategory(''); setContactPerson(''); setContactEmail(''); setContactPhone(''); setGstNumber('');
      fetchVendors();
    } catch (err) {
      console.error('Failed to create vendor', err);
      alert('Failed to create vendor');
    }
  };

  const handleStatusChange = async (vendorId: string, status: string) => {
    try {
      await api.patch(`/vendors/${vendorId}/status`, { status });
      fetchVendors();
    } catch (err) {
      console.error('Failed to update vendor status', err);
    }
  };

  const filtered = vendors.filter(v =>
    v.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.contactPerson?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Vendors</h1>
          <p className="text-sm text-neutral-500">Manage your suppliers and service providers.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
              <Plus size={16} />
              Add Vendor
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Register New Vendor</DialogTitle>
              <DialogDescription>Enter the details of the new vendor to add them to the system.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Company Name</Label>
                  <Input id="name" placeholder="e.g. Acme Corp" value={companyName} onChange={e => setCompanyName(e.target.value)} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="category">Category</Label>
                  <Input id="category" placeholder="e.g. IT Services" value={category} onChange={e => setCategory(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="contact">Contact Person</Label>
                  <Input id="contact" placeholder="e.g. Alice Cooper" value={contactPerson} onChange={e => setContactPerson(e.target.value)} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="cemail">Contact Email</Label>
                  <Input id="cemail" type="email" placeholder="e.g. alice@acme.com" value={contactEmail} onChange={e => setContactEmail(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="phone">Contact Phone</Label>
                  <Input id="phone" placeholder="e.g. +91-9876543210" value={contactPhone} onChange={e => setContactPhone(e.target.value)} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="gst">GST Number</Label>
                  <Input id="gst" placeholder="e.g. 27AABCT1234D1ZH" value={gstNumber} onChange={e => setGstNumber(e.target.value)} />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button className="bg-blue-600 text-white hover:bg-blue-700" onClick={handleCreateVendor}>Save Vendor</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-neutral-200/60 shadow-sm dark:border-neutral-800/60">
        <CardHeader className="py-4 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">Vendor Directory ({filtered.length})</CardTitle>
          <div className="relative">
            <MagnifyingGlass className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-500" />
            <Input type="search" placeholder="Search vendors..." className="pl-8 h-9 w-[250px]"
              value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-neutral-50 dark:bg-neutral-900/50">
              <TableRow>
                <TableHead>Company Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-neutral-500">Loading vendors...</TableCell></TableRow>
              ) : filtered.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-neutral-500">No vendors found.</TableCell></TableRow>
              ) : filtered.map((vendor) => (
                <TableRow key={vendor.id}>
                  <TableCell className="font-medium">{vendor.companyName}</TableCell>
                  <TableCell className="text-neutral-500">{vendor.category || 'N/A'}</TableCell>
                  <TableCell>{vendor.contactPerson || 'N/A'}</TableCell>
                  <TableCell className="text-neutral-500 text-sm">{vendor.contactEmail || 'N/A'}</TableCell>
                  <TableCell>{vendor.rating ? `${vendor.rating}/5` : 'N/A'}</TableCell>
                  <TableCell>
                    <Badge variant={vendor.status === 'Approved' ? 'default' : vendor.status === 'Rejected' ? 'destructive' : 'secondary'}
                      className={vendor.status === 'Approved' ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400' : ''}>
                      {vendor.status || 'Pending'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {vendor.status === 'Pending' && (
                        <Button variant="ghost" size="sm" className="h-8 text-emerald-600" onClick={() => handleStatusChange(vendor.id, 'Approved')}>Approve</Button>
                      )}
                      {vendor.status !== 'Rejected' && (
                        <Button variant="ghost" size="sm" className="h-8 text-rose-600" onClick={() => handleStatusChange(vendor.id, 'Rejected')}>Reject</Button>
                      )}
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
