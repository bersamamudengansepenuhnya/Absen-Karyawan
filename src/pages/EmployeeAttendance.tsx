import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Profile, EmployeeAttendance as AttendanceType } from '../types';
import { Clock, CheckCircle, AlertCircle, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { motion } from 'motion/react';

interface Props {
  profile: Profile | null;
}

export default function EmployeeAttendance({ profile }: Props) {
  const [attendance, setAttendance] = useState<AttendanceType | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    fetchTodayAttendance();
    return () => clearInterval(timer);
  }, [profile]);

  async function fetchTodayAttendance() {
    if (!profile) return;
    setLoading(true);
    const today = format(new Date(), 'yyyy-MM-dd');
    
    try {
      const { data, error } = await supabase
        .from('employee_attendance')
        .select('*')
        .eq('user_id', profile.id)
        .eq('date', today)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      setAttendance(data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckIn() {
    if (!profile) return;
    const now = new Date();
    const today = format(now, 'yyyy-MM-dd');
    const time = format(now, 'HH:mm:ss');

    try {
      const { data, error } = await supabase
        .from('employee_attendance')
        .insert({
          user_id: profile.id,
          date: today,
          check_in: time,
          status: 'present'
        })
        .select()
        .single();

      if (error) throw error;
      setAttendance(data);
    } catch (error) {
      alert('Gagal melakukan absen masuk');
    }
  }

  async function handleCheckOut() {
    if (!attendance) return;
    const now = new Date();
    const time = format(now, 'HH:mm:ss');

    try {
      const { data, error } = await supabase
        .from('employee_attendance')
        .update({ check_out: time })
        .eq('id', attendance.id)
        .select()
        .single();

      if (error) throw error;
      setAttendance(data);
    } catch (error) {
      alert('Gagal melakukan absen pulang');
    }
  }

  if (loading) return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary"></div></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-3xl shadow-sm border text-center space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">Absensi Mandiri Karyawan</h2>
        <div className="text-5xl font-black text-primary tracking-widest">
          {format(currentTime, 'HH:mm:ss')}
        </div>
        <p className="text-gray-500 font-medium">
          {format(currentTime, 'EEEE, d MMMM yyyy', { locale: id })}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Status Card */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border space-y-6">
          <h3 className="font-bold text-lg border-b pb-4">Status Kehadiran</h3>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                  <Clock size={20} />
                </div>
                <span className="font-semibold">Absen Masuk</span>
              </div>
              <span className="text-lg font-bold text-gray-700">
                {attendance?.check_in || '--:--'}
              </span>
            </div>

            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-100 text-primary rounded-full flex items-center justify-center">
                  <Clock size={20} />
                </div>
                <span className="font-semibold">Absen Pulang</span>
              </div>
              <span className="text-lg font-bold text-gray-700">
                {attendance?.check_out || '--:--'}
              </span>
            </div>
          </div>

          {attendance?.check_in && (
            <div className="bg-green-50 text-green-700 p-4 rounded-xl flex items-center gap-3 border border-green-100">
              <CheckCircle size={20} />
              <span className="text-sm font-medium">Anda sudah melakukan absen masuk hari ini.</span>
            </div>
          )}
        </div>

        {/* Action Card */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border flex flex-col justify-center items-center space-y-6">
          <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center">
            <MapPin size={40} />
          </div>
          <div className="text-center">
            <h3 className="font-bold text-xl">Lokasi Terdeteksi</h3>
            <p className="text-gray-500 text-sm">SMK Prima Unggul Main Campus</p>
          </div>

          {!attendance?.check_in ? (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleCheckIn}
              className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-red-100 hover:bg-accent transition-all"
            >
              Absen Masuk Sekarang
            </motion.button>
          ) : !attendance?.check_out ? (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleCheckOut}
              className="w-full bg-secondary text-primary py-4 rounded-2xl font-bold text-lg shadow-lg shadow-yellow-100 hover:bg-yellow-500 transition-all"
            >
              Absen Pulang Sekarang
            </motion.button>
          ) : (
            <div className="w-full bg-gray-100 text-gray-500 py-4 rounded-2xl font-bold text-lg text-center">
              Absensi Selesai
            </div>
          )}
          
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <AlertCircle size={14} />
            <span>Pastikan Anda berada di area sekolah saat melakukan absen.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
