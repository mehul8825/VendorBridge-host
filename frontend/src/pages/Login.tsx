import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('officer@vendorbridge.com');
  const [password, setPassword] = useState('officer123');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'Admin' | 'Procurement Officer' | 'Manager' | 'Vendor'>('Procurement Officer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleRoleChange = (val: 'Admin' | 'Procurement Officer' | 'Manager' | 'Vendor') => {
    setRole(val);
    if (!isRegister) {
      if (val === 'Admin') {
        setEmail('admin@vendorbridge.com');
        setPassword('admin123');
      } else if (val === 'Procurement Officer') {
        setEmail('officer@vendorbridge.com');
        setPassword('officer123');
      } else if (val === 'Manager') {
        setEmail('manager@vendorbridge.com');
        setPassword('manager123');
      } else if (val === 'Vendor') {
        setEmail('vendor@techcorp.com');
        setPassword('vendor123');
      }
    }
  };

  const toggleRegister = () => {
    const newIsRegister = !isRegister;
    setIsRegister(newIsRegister);
    setError('');
    if (newIsRegister) {
      setEmail('');
      setPassword('');
      setName('');
    } else {
      handleRoleChange(role);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      if (isRegister) {
        await api.post('/auth/register', { name, email, password, role });
      }
      
      const res = await api.post('/auth/login', { email, password });
      login(res.data.user, res.data.token);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950 p-4">
      <div className="absolute inset-0 bg-grid-black/[0.02] dark:bg-grid-white/[0.02]" />
      <div className="w-full max-w-md relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white text-2xl font-bold mb-4 shadow-lg shadow-blue-500/20">
            V
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">VendorBridge</h1>
          <p className="text-sm text-neutral-500 mt-1">Procurement & Vendor Management ERP</p>
        </div>

        <Card className="border-neutral-200/50 shadow-xl shadow-neutral-200/50 dark:border-neutral-800/50 dark:shadow-none backdrop-blur-sm bg-white/80 dark:bg-neutral-900/80">
          <CardHeader>
            <CardTitle>{isRegister ? 'Create an account' : 'Welcome back'}</CardTitle>
            <CardDescription>
              {isRegister ? 'Enter your details to register.' : 'Enter your credentials to access your account'}
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-5 pb-6">
              {error && (
                <div className="p-3 text-sm text-red-500 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                  {error}
                </div>
              )}
              {isRegister && (
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input 
                    id="name" 
                    placeholder="John Doe" 
                    required={isRegister} 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="admin@vendorbridge.com" 
                  required 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              {!isRegister && (
                 <div className="space-y-2">
                   <Label htmlFor="role-select">Login As Role (Demo)</Label>
                   <Select value={role} onValueChange={handleRoleChange}>
                     <SelectTrigger id="role-select">
                       <SelectValue placeholder="Select a role" />
                     </SelectTrigger>
                     <SelectContent>
                       <SelectItem value="Admin">Admin</SelectItem>
                       <SelectItem value="Procurement Officer">Procurement Officer</SelectItem>
                       <SelectItem value="Manager">Manager / Approver</SelectItem>
                       <SelectItem value="Vendor">Vendor</SelectItem>
                     </SelectContent>
                   </Select>
                 </div>
              )}

              {isRegister && (
                 <div className="space-y-2">
                   <Label htmlFor="role-select-reg">Register As Role</Label>
                   <Select value={role} onValueChange={handleRoleChange}>
                     <SelectTrigger id="role-select-reg">
                       <SelectValue placeholder="Select a role" />
                     </SelectTrigger>
                     <SelectContent>
                       <SelectItem value="Admin">Admin</SelectItem>
                       <SelectItem value="Procurement Officer">Procurement Officer</SelectItem>
                       <SelectItem value="Manager">Manager / Approver</SelectItem>
                       <SelectItem value="Vendor">Vendor</SelectItem>
                     </SelectContent>
                   </Select>
                 </div>
              )}
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  {!isRegister && (
                    <a href="#" className="text-sm font-medium text-blue-600 hover:text-blue-500">
                      Forgot password?
                    </a>
                  )}
                </div>
                <Input 
                  id="password" 
                  type="password" 
                  required 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4 pt-2">
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white h-11">
                {isRegister ? 'Register' : 'Sign in'}
              </Button>
              <div className="text-center text-sm text-neutral-500">
                {isRegister ? 'Already have an account? ' : "Don't have an account? "}
                <button 
                  type="button" 
                  onClick={toggleRegister}
                  className="font-medium text-blue-600 hover:text-blue-500"
                >
                  {isRegister ? 'Sign in' : 'Register'}
                </button>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
