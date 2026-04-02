import { Link } from 'react-router-dom';
import { GraduationCap, Code, Monitor, Network, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md z-50 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <GraduationCap className="h-8 w-8 text-primary" />
              <span className="ml-2 text-xl font-bold text-primary">SMK Prima Unggul</span>
            </div>
            <Link 
              to="/login" 
              className="bg-primary text-white px-6 py-2 rounded-full font-medium hover:bg-accent transition-all shadow-md"
            >
              Login Sistem
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 bg-gradient-to-b from-red-50 to-white">
        <div className="max-w-7xl mx-auto text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-6xl font-extrabold text-gray-900 tracking-tight"
          >
            Membangun Masa Depan <br />
            <span className="text-primary">Unggul & Berkarakter</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-6 text-xl text-gray-600 max-w-3xl mx-auto"
          >
            SMK Prima Unggul adalah lembaga pendidikan vokasi yang berdedikasi untuk mencetak tenaga kerja profesional, inovatif, dan siap bersaing di era digital.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-10 flex justify-center gap-4"
          >
            <Link to="/login" className="bg-primary text-white px-8 py-3 rounded-lg font-bold flex items-center hover:bg-accent transition-all">
              Mulai Absensi <ArrowRight className="ml-2" size={20} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Jurusan Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900">Program Keahlian Kami</h2>
            <p className="mt-4 text-gray-600">3 Jurusan Unggulan yang Siap Menjawab Tantangan Industri</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { 
                title: 'TKJ', 
                desc: 'Teknik Komputer & Jaringan. Fokus pada infrastruktur jaringan, server, dan keamanan sistem.',
                icon: Network,
                color: 'bg-blue-50 text-blue-600'
              },
              { 
                title: 'RPL', 
                desc: 'Rekayasa Perangkat Lunak. Mempelajari pengembangan aplikasi web, mobile, dan sistem informasi.',
                icon: Code,
                color: 'bg-green-50 text-green-600'
              },
              { 
                title: 'Multimedia', 
                desc: 'Desain Grafis, Animasi, dan Produksi Video. Mengasah kreativitas di bidang konten digital.',
                icon: Monitor,
                color: 'bg-purple-50 text-purple-600'
              }
            ].map((jurusan, idx) => (
              <motion.div 
                key={idx}
                whileHover={{ y: -10 }}
                className="p-8 rounded-2xl border border-gray-100 shadow-lg hover:shadow-xl transition-all"
              >
                <div className={`w-14 h-14 rounded-xl ${jurusan.color} flex items-center justify-center mb-6`}>
                  <jurusan.icon size={28} />
                </div>
                <h3 className="text-2xl font-bold mb-4">{jurusan.title}</h3>
                <p className="text-gray-600 leading-relaxed">{jurusan.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-bold text-gray-900 mb-6">Sistem Absensi Terintegrasi</h2>
            <p className="text-lg text-gray-600 mb-8">
              Memudahkan pengelolaan kehadiran siswa dan karyawan secara real-time untuk meningkatkan kedisiplinan dan efisiensi administrasi sekolah.
            </p>
            <ul className="space-y-4">
              {[
                'Absensi Mandiri Karyawan',
                'Input Absensi Siswa oleh Guru',
                'Rekapitulasi Otomatis',
                'Manajemen Data Siswa & User'
              ].map((item, idx) => (
                <li key={idx} className="flex items-center text-gray-700 font-medium">
                  <CheckCircle2 className="text-secondary mr-3" size={24} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-primary rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-secondary opacity-20 rounded-full -mr-16 -mt-16"></div>
            <div className="relative z-10">
              <h3 className="text-2xl font-bold mb-4 text-secondary">Visi & Misi</h3>
              <p className="italic text-lg">
                "Menjadi pusat pendidikan vokasi yang menghasilkan lulusan kompeten, religius, dan berjiwa wirausaha."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center mb-6 md:mb-0">
            <GraduationCap className="h-8 w-8 text-secondary" />
            <span className="ml-2 text-xl font-bold">SMK Prima Unggul</span>
          </div>
          <div className="text-gray-400 text-sm">
            © 2026 SMK Prima Unggul. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
