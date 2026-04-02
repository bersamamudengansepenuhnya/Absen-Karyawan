export type UserRole = 'admin' | 'guru' | 'staff';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  nip?: string;
  created_at: string;
}

export interface Student {
  id: string;
  nis: string;
  name: string;
  class_name: string;
  created_at: string;
}

export interface EmployeeAttendance {
  id: string;
  user_id: string;
  date: string;
  check_in: string | null;
  check_out: string | null;
  status: 'present' | 'absent' | 'sick' | 'leave';
}

export interface StudentAttendance {
  id: string;
  student_id: string;
  date: string;
  status: 'present' | 'absent' | 'sick' | 'leave';
  teacher_id: string;
  created_at: string;
}
