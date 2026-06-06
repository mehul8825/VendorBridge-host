import { Outlet, Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { 
  SquaresFour, 
  Users, 
  FileText, 
  FileArrowDown, 
  CheckSquareOffset, 
  Receipt, 
  FilePdf, 
  ChartLineUp,
  SignOut
} from '@phosphor-icons/react';
import { Button } from '../ui/button';
import { useAuth } from '../../context/AuthContext';

export function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const allMenuItems = [
    { name: 'Dashboard', path: '/', icon: <SquaresFour size={20} />, roles: ['Admin', 'Procurement Officer', 'Manager', 'Vendor'] },
    { name: 'Vendors', path: '/vendors', icon: <Users size={20} />, roles: ['Admin'] },
    { name: 'RFQs', path: '/rfqs', icon: <FileText size={20} />, roles: ['Admin', 'Procurement Officer', 'Vendor'] },
    { name: 'Quotations', path: '/quotations', icon: <FileArrowDown size={20} />, roles: ['Admin', 'Procurement Officer', 'Vendor'] },
    { name: 'Approvals', path: '/approvals', icon: <CheckSquareOffset size={20} />, roles: ['Admin', 'Manager'] },
    { name: 'Purchase Orders', path: '/pos', icon: <Receipt size={20} />, roles: ['Admin', 'Procurement Officer', 'Vendor'] },
    { name: 'Invoices', path: '/invoices', icon: <FilePdf size={20} />, roles: ['Admin', 'Procurement Officer'] },
    { name: 'Reports', path: '/reports', icon: <ChartLineUp size={20} />, roles: ['Admin'] },
  ];

  const menuItems = allMenuItems.filter(item => item.roles.includes(user.role));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 flex flex-col transition-all">
        <div className="h-16 flex items-center px-6 border-b border-neutral-200 dark:border-neutral-800">
          <div className="font-bold text-xl tracking-tight text-blue-600 dark:text-blue-400 flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center text-white">
              V
            </div>
            VendorBridge
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors text-sm font-medium ${
                  isActive 
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300' 
                    : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800/50 hover:text-neutral-900 dark:hover:text-neutral-50'
                }`}
              >
                {item.icon}
                {item.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center">
              <Users size={20} />
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-neutral-500 truncate">{user.role}</p>
            </div>
          </div>
          <Button variant="outline" className="w-full justify-start gap-2" onClick={handleLogout}>
            <SignOut size={16} />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 flex items-center justify-between px-8 border-b border-neutral-200 dark:border-neutral-800 bg-white/50 dark:bg-neutral-900/50 backdrop-blur-sm z-10">
          <h2 className="text-lg font-semibold tracking-tight">
            {menuItems.find(i => i.path === location.pathname)?.name || 'Dashboard'}
          </h2>
          <div className="flex items-center gap-4">
             {/* Header actions can go here */}
          </div>
        </header>
        <div className="flex-1 overflow-auto p-8">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
