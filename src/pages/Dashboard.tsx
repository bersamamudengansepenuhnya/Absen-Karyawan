import { Profile } from '../types';
import { 
  Users, 
  UserCheck, 
  GraduationCap, 
  TrendingUp,
  Clock,
  Calendar
} from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

interface DashboardProps {
  profile: Profile | null;
}

export default function Dashboard({ profile }: DashboardProps) {
  const stats = [
    { name: 'Total Siswa', value: '1,240', icon: GraduationCap, color: 'bg-blue-50 text-blue-600' },
    { name: 'Kehadiran Hari Ini', value: '98.2%', icon: UserCheck, color: 'bg-green-50 text-green-600' },
    { name: 'Karyawan Aktif', value: '86', icon: Users, color: 'bg-purple-50 text-purple-600' },
    { name: 'Rata-rata Bulanan', value: '95.4%', icon: TrendingUp, color: 'bg-orange-50 text-orange-600' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Selamat Datang, {profile?.full_name}!</h2>
          <p className="text-gray-500 mt-1">Sistem Absensi SMK Prima Unggul - Panel {profile?.role?.toUpperCase()}</p>
        </div>
        <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-xl border">
          <Calendar className="text-primary" size={20} />
          <span className="font-medium text-gray-700">
            {format(new Date(), 'EEEE, d MMMM yyyy', { locale: id })}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4"
          >
            <div className={`w-14 h-14 rounded-xl ${stat.color} flex items-center justify-center`}>
              <stat.icon size={28} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.name}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b flex justify-between items-center">
            <h3 className="font-bold text-lg">Aktivitas Terbaru</h3>
            <button className="text-primary text-sm font-semibold hover:underline">Lihat Semua</button>
          </div>
          <div className="divide-y">
            {[
              { user: 'Budi Santoso', action: 'Absen Masuk', time: '07:15', type: 'Karyawan' },
              { user: 'Siswa Kelas XII RPL 1', action: 'Absensi Selesai', time: '07:30', type: 'Siswa' },
              { user: 'Siti Aminah', action: 'Absen Masuk', time: '07:42', type: 'Karyawan' },
              { user: 'Siswa Kelas X TKJ 2', action: 'Absensi Selesai', time: '08:05', type: 'Siswa' },
            ].map((item, idx) => (
              <div key={idx} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                    item.type === 'Karyawan' ? 'bg-red-50 text-primary' : 'bg-gold/10 text-gold'
                  }`}>
                    {item.user.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{item.user}</p>
                    <p className="text-xs text-gray-500">{item.action} • {item.type}</p>
                  </div>
                </div>
                <div className="flex items-center text-gray-400 text-xs">
                  <Clock size={14} className="mr-1" />
                  {item.time}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Info */}
        <div className="bg-primary rounded-3xl p-8 text-white relative overflow-hidden shadow-xl">
          <div className="absolute bottom-0 right-0 w-40 h-40 bg-white/10 rounded-full -mb-20 -mr-20"></div>
          <h3 className="text-xl font-bold mb-6 text-secondary">Informasi Sekolah</h3>
          <div className="space-y-6 relative z-10">
            <div>
              <p className="text-white/60 text-sm mb-1">Kepala Sekolah</p>
              <p className="font-bold">Drs. H. Mulyadi, M.Pd</p>
            </div>
            <div>
              <p className="text-white/60 text-sm mb-1">Alamat</p>
              <p className="font-medium text-sm leading-relaxed">
                Jl. Pendidikan No. 45, Kota Unggul, Jawa Barat
              </p>
            </div>
            <div className="pt-4 border-t border-white/20">
              <p className="text-secondary font-bold text-sm">Visi Sekolah:</p>
              <p className="text-sm italic mt-2">"Mencetak lulusan yang Unggul, Inovatif, dan Berakhlak Mulia."</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
