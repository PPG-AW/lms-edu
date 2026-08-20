import Link from 'next/link';
import { GraduationCap, BookOpen, ClipboardList, Users, CheckCircle } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="text-white" size={24} />
            </div>
            <span className="text-xl font-bold">LMS Edu</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/panduan" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
              Panduan
            </Link>
            <Link href="/login" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
              Masuk
            </Link>
            <Link href="/register" className="btn btn-primary">
              Daftar Gratis
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Platform Pembelajaran Online Modern
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            Buat kelas, bagikan materi, dan buat kuis interaktif dengan dukungan rumus matematika. 
            Cocok untuk guru dan siswa di era digital.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register?role=guru" className="btn btn-primary text-lg px-8 py-4">
              Daftar Sebagai Guru
            </Link>
            <Link href="/register?role=siswa" className="btn btn-secondary text-lg px-8 py-4">
              Daftar Sebagai Siswa
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-20">
          <FeatureCard
            icon={<BookOpen className="w-8 h-8" />}
            title="Materi Digital"
            description="Upload dan bagikan materi dalam format PDF dengan mudah"
          />
          <FeatureCard
            icon={<ClipboardList className="w-8 h-8" />}
            title="Kuis Interaktif"
            description="Berbagai tipe soal: pilihan ganda, isian, drag & drop, matematika"
          />
          <FeatureCard
            icon={<span className="text-2xl">∑</span>}
            title="Editor Matematika"
            description="Buat soal dengan rumus matematika menggunakan keyboard virtual"
          />
          <FeatureCard
            icon={<Users className="w-8 h-8" />}
            title="Manajemen Kelas"
            description="Kelola siswa dan pantau progress dengan mudah"
          />
        </div>

        {/* Question Types */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold text-center mb-10">Tipe Soal yang Didukung</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
            {[
              'Pilihan Ganda',
              'Multiple Answer',
              'Isian Singkat',
              'Isian Matematika',
              'Drag & Drop',
              'Benar/Salah',
              'Essay',
              'Import dari Excel',
            ].map((type) => (
              <div key={type} className="flex items-center gap-3 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
                <CheckCircle className="text-green-500" size={20} />
                <span>{type}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Math Demo */}
        <div className="mt-20 bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-2xl mx-auto shadow-lg">
          <h3 className="text-xl font-semibold mb-4 text-center">Contoh Soal Matematika</h3>
          <div className="text-center text-lg mb-4">
            Hitunglah nilai dari:
          </div>
          <div className="text-center text-2xl py-4 bg-gray-50 dark:bg-gray-900 rounded-lg font-mono">
            ∫₀¹ x² dx = ?
          </div>
          <p className="text-center text-gray-500 mt-4">
            Siswa dapat menjawab dengan keyboard matematika interaktif
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-12 text-center text-gray-500">
        <p>© 2024 LMS Edu. Platform pembelajaran online gratis.</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
      <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-gray-600 dark:text-gray-400">{description}</p>
    </div>
  );
}
