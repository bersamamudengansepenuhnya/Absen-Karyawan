import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  UserCheck, 
  ClipboardList, 
  FileText, 
  LogOut, 
  GraduationCap,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Profile } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface LayoutProps {
  profile: Profile | null;
}

export default function Layout({ profile }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/app', icon: LayoutDashboard, roles: ['admin', 'guru', 'staff'] },
    { name: 'Absensi Karyawan', path: '/app/absensi-karyawan', icon: UserCheck, roles: ['admin', 'guru', 'staff'] },
    { name: 'Absensi Siswa', path: '/app/absensi-siswa', icon: GraduationCap, roles: ['admin', 'guru'] },
    { name: 'Rekap Absensi Siswa', path: '/app/rekap-siswa', icon: ClipboardList, roles: ['admin', 'guru'] },
    { name: 'Rekap Absensi Karyawan', path: '/app/rekap-karyawan', icon: FileText, roles: ['admin'] },
    { name: 'Data Siswa', path: '/app/data-siswa', icon: Users, roles: ['admin'] },
    { name: 'User Management', path: '/app/user-management', icon: Users, roles: ['admin'] },
  ];

  const filteredMenu = menuItems.filter(item => profile && item.roles.includes(profile.role));

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside 
        className={`bg-primary text-white transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'} flex flex-col`}
      >
        <div className="p-4 flex items-center justify-between border-b border-accent">
          {isSidebarOpen && (
            <span className="font-bold text-lg tracking-tight text-secondary">SMK Prima Unggul</span>
          )}
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1 hover:bg-accent rounded">
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 py-4 overflow-y-auto">
          {filteredMenu.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center px-4 py-3 transition-colors ${
                location.pathname === item.path 
                  ? 'bg-secondary text-primary font-semibold' 
                  : 'hover:bg-accent text-gray-100'
              }`}
            >
              <item.icon size={20} className="min-w-[20px]" />
              {isSidebarOpen && <span className="ml-3 truncate">{item.name}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-accent">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-primary font-bold">
              {profile?.full_name?.charAt(0) || 'U'}
            </div>
            {isSidebarOpen && (
              <div className="ml-3 overflow-hidden">
                <p className="text-sm font-medium truncate">{profile?.full_name}</p>
                <p className="text-xs text-gray-300 capitalize">{profile?.role}</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Topbar */}
        <header className="h-16 bg-white border-b flex items-center justify-between px-6 shadow-sm">
          <h1 className="text-xl font-semibold text-gray-800">
            {filteredMenu.find(m => m.path === location.pathname)?.name || 'Dashboard'}
          </h1>
          <button 
            onClick={handleLogout}
            className="flex items-center text-primary hover:text-accent font-medium transition-colors"
          >
            <LogOut size={20} className="mr-2" />
            Logout
          </button>
        </header>

        {/* Page Content */}
        <main className="p-6 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
