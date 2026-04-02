import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Student, Profile, StudentAttendance as AttendanceType } from '../types';
import { Search, Filter, Check, X, AlertCircle, Save } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'motion/react';

interface Props {
  profile: Profile | null;
}

export default function StudentAttendance({ profile }: Props) {
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Record<string, AttendanceType['status']>>({});
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState('');
  const [classes, setClasses] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  async function fetchStudents() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      setStudents(data);
      
      // Extract unique classes
      const uniqueClasses = Array.from(new Set(data.map(s => s.class_name)));
      setClasses(uniqueClasses);
      if (uniqueClasses.length > 0) setSelectedClass(uniqueClasses[0]);

      // Initialize attendance state
      const initialAttendance: Record<string, AttendanceType['status']> = {};
      data.forEach(s => {
        initialAttendance[s.id] = 'present';
      });
      setAttendance(initialAttendance);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  }

  const filteredStudents = students.filter(s => s.class_name === selectedClass);

  const handleStatusChange = (studentId: string, status: AttendanceType['status']) => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    const today = format(new Date(), 'yyyy-MM-dd');

    try {
      const attendanceData = filteredStudents.map(s => ({
        student_id: s.id,
        date: today,
        status: attendance[s.id],
        teacher_id: profile.id
      }));

      const { error } = await supabase
        .from('student_attendance')
        .upsert(attendanceData, { onConflict: 'student_id,date' });

      if (error) throw error;
      alert('Absensi berhasil disimpan!');
    } catch (error) {
      console.error('Error saving attendance:', error);
      alert('Gagal menyimpan absensi');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-primary outline-none appearance-none"
            >
              {classes.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="text-sm text-gray-500 font-medium">
            {filteredStudents.length} Siswa Terdaftar
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving || filteredStudents.length === 0}
          className="w-full md:w-auto bg-primary text-white px-8 py-2 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-accent transition-all disabled:opacity-50"
        >
          {saving ? 'Menyimpan...' : <><Save size={18} /> Simpan Absensi</>}
        </button>
      </div>

      {/* Student List */}
      <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">NIS</th>
                <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider">Nama Siswa</th>
                <th className="px-6 py-4 text-sm font-bold text-gray-600 uppercase tracking-wider text-center">Status Kehadiran</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr><td colSpan={3} className="text-center py-12 text-gray-500">Memuat data siswa...</td></tr>
              ) : filteredStudents.length === 0 ? (
                <tr><td colSpan={3} className="text-center py-12 text-gray-500">Tidak ada siswa di kelas ini.</td></tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-mono text-sm text-gray-600">{student.nis}</td>
                    <td className="px-6 py-4 font-semibold text-gray-800">{student.name}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        {[
                          { id: 'present', label: 'H', color: 'bg-green-100 text-green-700 border-green-200 hover:bg-green-200' },
                          { id: 'absent', label: 'A', color: 'bg-red-100 text-red-700 border-red-200 hover:bg-red-200' },
                          { id: 'sick', label: 'S', color: 'bg-yellow-100 text-yellow-700 border-yellow-200 hover:bg-yellow-200' },
                          { id: 'leave', label: 'I', color: 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200' },
                        ].map((status) => (
                          <button
                            key={status.id}
                            onClick={() => handleStatusChange(student.id, status.id as any)}
                            title={status.id}
                            className={`w-10 h-10 rounded-lg border font-bold transition-all flex items-center justify-center ${
                              attendance[student.id] === status.id 
                                ? status.color.replace('bg-', 'bg-opacity-100 bg-').split(' ')[0] + ' ' + status.color.split(' ')[1] + ' ring-2 ring-offset-1 ring-gray-300'
                                : 'bg-white text-gray-400 border-gray-200 hover:bg-gray-50'
                            }`}
                          >
                            {status.label}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm text-gray-500 bg-blue-50 p-4 rounded-2xl border border-blue-100">
        <AlertCircle size={18} className="text-blue-500" />
        <span>Keterangan: <b>H</b> (Hadir), <b>A</b> (Alpa), <b>S</b> (Sakit), <b>I</b> (Izin)</span>
      </div>
    </div>
  );
}
