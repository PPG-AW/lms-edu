import Link from 'next/link';
import { 
  GraduationCap, ArrowLeft, BookOpen, ClipboardList, 
  Upload, Calculator, FileText, Users, Play, CheckCircle,
  ArrowUp, ArrowDown, ArrowLeftIcon, ArrowRight, Keyboard
} from 'lucide-react';

export default function PanduanPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="text-white" size={24} />
            </div>
            <span className="text-xl font-bold">LMS Edu</span>
          </Link>
          <Link href="/demo" className="btn btn-primary">
            Coba Demo
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Link href="/" className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft size={20} />
          Kembali ke Beranda
        </Link>

        <h1 className="text-3xl font-bold mb-2">📚 Panduan Penggunaan LMS Edu</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          Panduan lengkap untuk guru dan siswa menggunakan platform pembelajaran online
        </p>

        {/* Table of Contents */}
        <div className="card mb-8">
          <h2 className="text-lg font-semibold mb-4">Daftar Isi</h2>
          <div className="grid md:grid-cols-2 gap-2">
            <a href="#memulai" className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              1. Memulai (Login/Register)
            </a>
            <a href="#guru-kelas" className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              2. Guru: Membuat Kelas
            </a>
            <a href="#guru-materi" className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              3. Guru: Menambah Materi PDF
            </a>
            <a href="#guru-kuis" className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              4. Guru: Membuat Kuis
            </a>
            <a href="#mathquill" className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              5. Menggunakan Editor Matematika
            </a>
            <a href="#import-excel" className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              6. Import Soal dari Excel
            </a>
            <a href="#siswa" className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              7. Siswa: Gabung & Kerjakan Kuis
            </a>
            <a href="#keyboard" className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              8. Virtual Keyboard Matematika
            </a>
          </div>
        </div>

        {/* Section 1: Memulai */}
        <section id="memulai" className="card mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Users className="text-blue-500" />
            1. Memulai (Login/Register)
          </h2>
          
          <div className="space-y-4">
            <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">🚀 Quick Demo</h3>
              <p className="mb-2">Untuk mencoba langsung tanpa registrasi:</p>
              <Link href="/demo" className="btn btn-primary">
                Buka Halaman Demo →
              </Link>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Registrasi Akun Baru</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-600 dark:text-gray-400">
                <li>Buka halaman <Link href="/register" className="text-blue-600 hover:underline">/register</Link></li>
                <li>Pilih role: <strong>Guru</strong> atau <strong>Siswa</strong></li>
                <li>Isi nama lengkap, email, dan password</li>
                <li>Klik &quot;Daftar&quot;</li>
              </ol>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Login</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-600 dark:text-gray-400">
                <li>Buka halaman <Link href="/login" className="text-blue-600 hover:underline">/login</Link></li>
                <li>Masukkan email dan password</li>
                <li>Klik &quot;Masuk&quot;</li>
              </ol>
            </div>
          </div>
        </section>

        {/* Section 2: Guru Membuat Kelas */}
        <section id="guru-kelas" className="card mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <BookOpen className="text-green-500" />
            2. Guru: Membuat Kelas
          </h2>
          
          <ol className="list-decimal list-inside space-y-3 text-gray-600 dark:text-gray-400">
            <li>Login sebagai <strong>Guru</strong></li>
            <li>Di dashboard, klik tombol <strong>&quot;Buat Kelas Baru&quot;</strong></li>
            <li>Isi nama kelas (contoh: &quot;Matematika Kelas 10A&quot;)</li>
            <li>Tambahkan deskripsi (opsional)</li>
            <li>Klik <strong>&quot;Buat Kelas&quot;</strong></li>
            <li>Sistem akan membuat <strong>Kode Gabung</strong> unik (6 huruf)</li>
          </ol>

          <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg">
            <h3 className="font-semibold mb-2">💡 Tips: Kode Gabung</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Bagikan kode gabung (misal: <code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">MATH10</code>) 
              kepada siswa. Mereka bisa bergabung ke kelas Anda dengan kode tersebut.
            </p>
          </div>
        </section>

        {/* Section 3: Menambah Materi */}
        <section id="guru-materi" className="card mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <FileText className="text-purple-500" />
            3. Guru: Menambah Materi PDF
          </h2>
          
          <ol className="list-decimal list-inside space-y-3 text-gray-600 dark:text-gray-400">
            <li>Buka halaman kelas</li>
            <li>Di bagian &quot;Materi&quot;, klik <strong>&quot;Tambah Materi&quot;</strong></li>
            <li>Isi judul materi</li>
            <li>Masukkan link PDF (dari Google Drive, Dropbox, dll)</li>
            <li>Klik <strong>&quot;Simpan Materi&quot;</strong></li>
          </ol>

          <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/30 rounded-lg">
            <h3 className="font-semibold mb-2">📄 Format Link PDF yang Didukung</h3>
            <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>✅ Google Drive: <code>https://drive.google.com/file/d/xxx/view</code></li>
              <li>✅ Dropbox: <code>https://www.dropbox.com/s/xxx/file.pdf</code></li>
              <li>✅ Direct PDF: <code>https://example.com/file.pdf</code></li>
            </ul>
          </div>

          <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
            <h3 className="font-semibold mb-2">👁️ Preview PDF</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Siswa dan guru bisa melihat PDF langsung di halaman dengan klik tombol <strong>&quot;Preview&quot;</strong>. 
              Tidak perlu buka tab baru!
            </p>
          </div>
        </section>

        {/* Section 4: Membuat Kuis */}
        <section id="guru-kuis" className="card mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <ClipboardList className="text-orange-500" />
            4. Guru: Membuat Kuis
          </h2>
          
          <ol className="list-decimal list-inside space-y-3 text-gray-600 dark:text-gray-400">
            <li>Buka halaman kelas</li>
            <li>Di bagian &quot;Kuis&quot;, klik <strong>&quot;Buat Kuis&quot;</strong></li>
            <li>Isi judul, deskripsi, dan durasi (dalam menit)</li>
            <li>Pilih opsi: acak soal, tampilkan nilai langsung</li>
            <li>Klik <strong>&quot;Buat Kuis & Tambah Soal&quot;</strong></li>
          </ol>

          <div className="mt-4">
            <h3 className="font-semibold mb-2">Tipe Soal yang Tersedia:</h3>
            <div className="grid sm:grid-cols-2 gap-2">
              {[
                { icon: '🔘', name: 'Pilihan Ganda', desc: 'Satu jawaban benar (A/B/C/D/E)' },
                { icon: '☑️', name: 'Multiple Answer', desc: 'Bisa lebih dari satu jawaban benar' },
                { icon: '✏️', name: 'Isian Singkat', desc: 'Jawaban teks pendek' },
                { icon: '🔢', name: 'Isian Matematika', desc: 'Jawaban berupa rumus/persamaan' },
                { icon: '🔀', name: 'Drag & Drop', desc: 'Cocokkan/urutkan item' },
                { icon: '✅', name: 'Benar/Salah', desc: 'True or False' },
                { icon: '📝', name: 'Essay', desc: 'Jawaban panjang (dinilai manual)' },
              ].map((type) => (
                <div key={type.name} className="flex items-start gap-2 p-2 bg-gray-50 dark:bg-gray-800 rounded">
                  <span className="text-xl">{type.icon}</span>
                  <div>
                    <p className="font-medium text-sm">{type.name}</p>
                    <p className="text-xs text-gray-500">{type.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg">
            <h3 className="font-semibold mb-2">⚠️ Penting: Aktifkan Kuis</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Setelah selesai menambah soal, klik tombol <strong>&quot;Aktifkan&quot;</strong> agar siswa bisa mengerjakan kuis.
              Kuis dalam status &quot;Draft&quot; tidak bisa dikerjakan siswa.
            </p>
          </div>
        </section>

        {/* Section 5: Editor Matematika */}
        <section id="mathquill" className="card mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Calculator className="text-red-500" />
            5. Menggunakan Editor Matematika (MathQuill)
          </h2>
          
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            LMS Edu menggunakan <strong>MathQuill</strong> - editor matematika visual profesional yang memungkinkan 
            Anda menulis rumus matematika dengan mudah.
          </p>

          <div className="space-y-4">
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <h3 className="font-semibold mb-3">📝 Cara Mengaktifkan Editor Matematika</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-600 dark:text-gray-400">
                <li>Saat membuat soal, centang <strong>&quot;Gunakan Editor Matematika&quot;</strong></li>
                <li>Klik pada area input untuk memunculkan virtual keyboard</li>
                <li>Gunakan tombol-tombol untuk menulis rumus</li>
              </ol>
            </div>

            <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
              <h3 className="font-semibold mb-3">🔢 Membuat Pecahan</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-600 dark:text-gray-400">
                <li>Klik tombol <strong>▫/▫ (Pecahan)</strong></li>
                <li>Ketik angka pembilang (atas)</li>
                <li>Tekan <strong>↓</strong> atau tombol panah bawah untuk pindah ke penyebut</li>
                <li>Ketik angka penyebut (bawah)</li>
                <li>Tekan <strong>→</strong> untuk keluar dari pecahan</li>
              </ol>
              <div className="mt-3 p-3 bg-white dark:bg-gray-900 rounded text-center text-2xl">
                Contoh hasil: <span className="font-serif">½ + ¾ = ?</span>
              </div>
            </div>

            <div className="p-4 bg-purple-50 dark:bg-purple-900/30 rounded-lg">
              <h3 className="font-semibold mb-3">📐 Navigasi dalam Rumus</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-10 h-10 bg-white dark:bg-gray-800 rounded flex items-center justify-center">
                    <ArrowUp size={20} />
                  </span>
                  <span className="text-sm">Pindah ke pembilang / pangkat</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-10 h-10 bg-white dark:bg-gray-800 rounded flex items-center justify-center">
                    <ArrowDown size={20} />
                  </span>
                  <span className="text-sm">Pindah ke penyebut / subscript</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-10 h-10 bg-white dark:bg-gray-800 rounded flex items-center justify-center">
                    <ArrowLeftIcon size={20} />
                  </span>
                  <span className="text-sm">Geser kursor ke kiri</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-10 h-10 bg-white dark:bg-gray-800 rounded flex items-center justify-center">
                    <ArrowRight size={20} />
                  </span>
                  <span className="text-sm">Geser kursor ke kanan / keluar</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-green-50 dark:bg-green-900/30 rounded-lg">
              <h3 className="font-semibold mb-3">🎯 Fitur Tersedia</h3>
              <div className="grid sm:grid-cols-3 gap-2 text-sm">
                <div className="p-2 bg-white dark:bg-gray-800 rounded text-center">
                  <div className="text-xl mb-1">x²</div>
                  <div className="text-gray-500">Pangkat</div>
                </div>
                <div className="p-2 bg-white dark:bg-gray-800 rounded text-center">
                  <div className="text-xl mb-1">√x</div>
                  <div className="text-gray-500">Akar</div>
                </div>
                <div className="p-2 bg-white dark:bg-gray-800 rounded text-center">
                  <div className="text-xl mb-1">∛x</div>
                  <div className="text-gray-500">Akar pangkat 3</div>
                </div>
                <div className="p-2 bg-white dark:bg-gray-800 rounded text-center">
                  <div className="text-xl mb-1">π</div>
                  <div className="text-gray-500">Pi</div>
                </div>
                <div className="p-2 bg-white dark:bg-gray-800 rounded text-center">
                  <div className="text-xl mb-1">α β θ</div>
                  <div className="text-gray-500">Huruf Yunani</div>
                </div>
                <div className="p-2 bg-white dark:bg-gray-800 rounded text-center">
                  <div className="text-xl mb-1">≤ ≥ ≠</div>
                  <div className="text-gray-500">Perbandingan</div>
                </div>
                <div className="p-2 bg-white dark:bg-gray-800 rounded text-center">
                  <div className="text-xl mb-1">sin cos</div>
                  <div className="text-gray-500">Trigonometri</div>
                </div>
                <div className="p-2 bg-white dark:bg-gray-800 rounded text-center">
                  <div className="text-xl mb-1">log ln</div>
                  <div className="text-gray-500">Logaritma</div>
                </div>
                <div className="p-2 bg-white dark:bg-gray-800 rounded text-center">
                  <div className="text-xl mb-1">∞</div>
                  <div className="text-gray-500">Tak hingga</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Import Excel */}
        <section id="import-excel" className="card mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Upload className="text-teal-500" />
            6. Import Soal dari Excel
          </h2>
          
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Anda bisa membuat banyak soal sekaligus menggunakan file Excel.
          </p>

          <ol className="list-decimal list-inside space-y-3 text-gray-600 dark:text-gray-400">
            <li>Buka halaman edit kuis</li>
            <li>Klik <strong>&quot;Download Template&quot;</strong> untuk mendapat contoh format</li>
            <li>Isi soal di Excel sesuai format template</li>
            <li>Klik <strong>&quot;Import dari Excel&quot;</strong></li>
            <li>Upload file Excel Anda</li>
            <li>Soal akan otomatis ditambahkan ke kuis</li>
          </ol>

          <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <h3 className="font-semibold mb-3">📊 Format Kolom Excel</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-2 px-2">Kolom</th>
                    <th className="text-left py-2 px-2">Keterangan</th>
                    <th className="text-left py-2 px-2">Contoh</th>
                  </tr>
                </thead>
                <tbody className="text-gray-600 dark:text-gray-400">
                  <tr className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-2 px-2 font-mono">tipe</td>
                    <td className="py-2 px-2">Tipe soal</td>
                    <td className="py-2 px-2">pilihan_ganda</td>
                  </tr>
                  <tr className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-2 px-2 font-mono">soal</td>
                    <td className="py-2 px-2">Teks soal (bisa pakai $...$)</td>
                    <td className="py-2 px-2">Hitung $2+2$</td>
                  </tr>
                  <tr className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-2 px-2 font-mono">pilihan_a - e</td>
                    <td className="py-2 px-2">Pilihan jawaban</td>
                    <td className="py-2 px-2">3, 4, 5, 6</td>
                  </tr>
                  <tr className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-2 px-2 font-mono">jawaban</td>
                    <td className="py-2 px-2">Jawaban benar</td>
                    <td className="py-2 px-2">b</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2 font-mono">poin</td>
                    <td className="py-2 px-2">Nilai poin</td>
                    <td className="py-2 px-2">10</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
            <h3 className="font-semibold mb-2">💡 Tips: Menulis Rumus di Excel</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Gunakan notasi <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">$...$</code> untuk rumus matematika.
            </p>
            <ul className="mt-2 text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <li>• Pecahan: <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">$\frac&#123;1&#125;&#123;2&#125;$</code></li>
              <li>• Pangkat: <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">$x^&#123;2&#125;$</code></li>
              <li>• Akar: <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">$\sqrt&#123;x&#125;$</code></li>
            </ul>
          </div>
        </section>

        {/* Section 7: Siswa */}
        <section id="siswa" className="card mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Play className="text-indigo-500" />
            7. Siswa: Gabung Kelas & Kerjakan Kuis
          </h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Gabung Kelas</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-600 dark:text-gray-400">
                <li>Login sebagai <strong>Siswa</strong></li>
                <li>Klik <strong>&quot;Gabung Kelas&quot;</strong></li>
                <li>Masukkan <strong>Kode Kelas</strong> yang diberikan guru</li>
                <li>Klik <strong>&quot;Gabung&quot;</strong></li>
              </ol>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Mengerjakan Kuis</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-600 dark:text-gray-400">
                <li>Buka halaman kelas</li>
                <li>Cari kuis yang berstatus <span className="badge badge-success text-xs">Aktif</span></li>
                <li>Klik tombol <strong>&quot;Kerjakan&quot;</strong></li>
                <li>Baca instruksi, lalu klik <strong>&quot;Mulai Kuis&quot;</strong></li>
                <li>Jawab semua soal (gunakan navigasi nomor di atas)</li>
                <li>Klik <strong>&quot;Kumpulkan&quot;</strong> jika sudah selesai</li>
              </ol>
            </div>

            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg">
              <h3 className="font-semibold mb-2">⏱️ Perhatikan Waktu!</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Timer akan berjalan setelah Anda menekan &quot;Mulai Kuis&quot;. 
                Jawaban akan otomatis dikumpulkan saat waktu habis.
              </p>
            </div>
          </div>
        </section>

        {/* Section 8: Virtual Keyboard */}
        <section id="keyboard" className="card mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Keyboard className="text-pink-500" />
            8. Virtual Keyboard Matematika (untuk Siswa)
          </h2>
          
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Saat menjawab soal tipe <strong>&quot;Isian Matematika&quot;</strong>, siswa akan mendapat virtual keyboard 
            untuk menulis rumus dengan mudah.
          </p>

          <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <h3 className="font-semibold mb-3">Cara Menggunakan:</h3>
            <ol className="list-decimal list-inside space-y-2 text-gray-600 dark:text-gray-400">
              <li>Klik pada area jawaban matematika</li>
              <li>Virtual keyboard akan muncul di bawah</li>
              <li>Gunakan tab <strong>Utama</strong>, <strong>Simbol</strong>, atau <strong>Fungsi</strong></li>
              <li>Klik tombol untuk memasukkan karakter/simbol</li>
              <li>Gunakan tombol panah untuk navigasi di dalam rumus</li>
            </ol>
          </div>

          <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/30 rounded-lg">
            <h3 className="font-semibold mb-2">📱 Mobile Friendly</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Virtual keyboard dirancang agar mudah digunakan di smartphone. 
              Tombol cukup besar untuk disentuh dengan jari.
            </p>
          </div>
        </section>

        {/* CTA */}
        <div className="card text-center bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
          <h2 className="text-2xl font-bold mb-4">Siap Mencoba?</h2>
          <p className="mb-6 opacity-90">
            Coba langsung semua fitur dengan akun demo
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/demo" className="btn bg-white text-blue-600 hover:bg-gray-100">
              🚀 Buka Demo
            </Link>
            <Link href="/register" className="btn bg-blue-700 text-white hover:bg-blue-800">
              📝 Daftar Akun
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-8 mt-12">
        <div className="container mx-auto px-4 text-center text-gray-500">
          <p>© 2024 LMS Edu - Platform Pembelajaran Online</p>
        </div>
      </footer>
    </div>
  );
}
