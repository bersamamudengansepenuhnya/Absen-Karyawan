import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import EmployeeAttendance from './pages/EmployeeAttendance';
import StudentAttendance from './pages/StudentAttendance';
import RekapAttendance from './pages/RekapAttendance';
import StudentData from './pages/StudentData';
import UserManagement from './pages/UserManagement';
import Layout from './components/Layout';
import { Profile } from './types';
import { AlertCircle } from 'lucide-react';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(isSupabaseConfigured());

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [configured]);

  async function fetchProfile(userId: string) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error && error.code === 'PGRST116') {
        // Profile doesn't exist, check if this is the first user
        const { count } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
        const isFirstUser = count === 0;
        
        const { data: newProfile, error: createError } = await supabase
          .from('profiles')
          .insert({
            id: userId,
            full_name: session?.user?.email?.split('@')[0] || 'User',
            role: isFirstUser ? 'admin' : 'staff'
          })
          .select()
          .single();
        
        if (createError) throw createError;
        setProfile(newProfile);
      } else if (error) {
        throw error;
      } else {
        setProfile(data);
      }
    } catch (error) {
      console.error('Error fetching/creating profile:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Router>
      {!configured && (
        <div className="fixed top-0 left-0 right-0 z-[100] bg-red-600 text-white px-4 py-2 text-center text-sm font-bold flex items-center justify-center gap-4 shadow-lg">
          <AlertCircle size={18} />
          <span>Mode Preview: Supabase belum dikonfigurasi. Silakan masukkan kredensial di panel Secrets untuk mengaktifkan fitur absensi.</span>
          <button 
            onClick={() => setConfigured(isSupabaseConfigured())}
            className="bg-white text-red-600 px-3 py-1 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Cek Koneksi
          </button>
        </div>
      )}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={!session ? <LoginPage /> : <Navigate to="/app" />} />
        
        <Route path="/app" element={session ? <Layout profile={profile} /> : <Navigate to="/login" />}>
          <Route index element={<Dashboard profile={profile} />} />
          <Route path="absensi-karyawan" element={<EmployeeAttendance profile={profile} />} />
          
          {/* Guru & Admin only */}
          {(profile?.role === 'admin' || profile?.role === 'guru') && (
            <>
              <Route path="absensi-siswa" element={<StudentAttendance profile={profile} />} />
              <Route path="rekap-siswa" element={<RekapAttendance type="siswa" profile={profile} />} />
            </>
          )}

          {/* Admin only */}
          {profile?.role === 'admin' && (
            <>
              <Route path="rekap-karyawan" element={<RekapAttendance type="karyawan" profile={profile} />} />
              <Route path="data-siswa" element={<StudentData />} />
              <Route path="user-management" element={<UserManagement />} />
            </>
          )}
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}
