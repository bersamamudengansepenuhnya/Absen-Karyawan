import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Profile, Student, StudentAttendance, EmployeeAttendance } from '../types';
import { Search, Download, Calendar, Filter, User, GraduationCap } from 'lucide-react';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { id } from 'date-fns/locale';

interface Props {
  type: 'siswa' | 'karyawan';
  profile: Profile | null;
}

export default function RekapAttendance({ type, profile }: Props) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(endOfMonth(new Date()), 'yyyy-MM-dd'));
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchRekap();
  }, [type, startDate, endDate]);

  async function fetchRekap() {
    setLoading(true);
    try {
      if (type === 'siswa') {
        const { data: attendance, error } = await supabase
          .from('student_attendance')
          .select('*, students(*)')
          .gte('date', startDate)
          .lte('date', endDate)
          .order('date', { ascending: false });

        if (error) throw error;
        setData(attendance || []);
      } else {
        const { data: attendance, error } = await supabase
          .from('employee_attendance')
          .select('*, profiles(*)')
          .gte('date', startDate)
          .lte('date', endDate)
          .order('date', { ascending: false });

        if (error) throw error;
        setData(attendance || []);
      }
    } catch (error) {
      console.error('Error fetching rekap:', error);
    } finally {
      setLoading(false);
    }
  }

  const filteredData = data.filter(item => {
    const name = type === 'siswa' ? item.students?.name : item.profiles?.full_name;
    return name?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder={`Cari ${type === 'siswa' ? 'siswa' : 'karyawan'}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="text-gray-400" size={18} />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-gray-50 border rounded-xl px-3 py-2 text-sm outline-none"
            />
            <span className="text-gray-400">-</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-gray-50 border rounded-xl px-3 py-2 text-sm outline-none"
            />
          </div>
        </div>

        <button className="w-full md:w-auto bg-secondary text-primary px-6 py-2 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-yellow-500 transition-all">
          <Download size={18} /> Export PDF/Excel
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">Tanggal</th>
                <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">
                  {type === 'siswa' ? 'Siswa' : 'Karyawan'}
                </th>
                <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">
                  {type === 'siswa' ? 'Kelas' : 'Jabatan'}
                </th>
                <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">Status</th>
                {type === 'karyawan' && (
                  <>
                    <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">Masuk</th>
                    <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">Pulang</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-500">Memuat data rekap...</td></tr>
              ) : filteredData.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-500">Tidak ada data untuk periode ini.</td></tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium">
                      {format(new Date(item.date), 'dd/MM/yyyy')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold text-xs">
                          {type === 'siswa' ? item.students?.name?.charAt(0) : item.profiles?.full_name?.charAt(0)}
                        </div>
                        <span className="font-semibold text-sm">
                          {type === 'siswa' ? item.students?.name : item.profiles?.full_name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {type === 'siswa' ? item.students?.class_name : item.profiles?.role?.toUpperCase()}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                        item.status === 'present' ? 'bg-green-100 text-green-700' :
                        item.status === 'absent' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {item.status === 'present' ? 'Hadir' : 
                         item.status === 'absent' ? 'Alpa' : 
                         item.status === 'sick' ? 'Sakit' : 'Izin'}
                      </span>
                    </td>
                    {type === 'karyawan' && (
                      <>
                        <td className="px-6 py-4 text-sm font-mono text-gray-600">{item.check_in || '-'}</td>
                        <td className="px-6 py-4 text-sm font-mono text-gray-600">{item.check_out || '-'}</td>
                      </>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
