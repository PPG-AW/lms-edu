'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { 
  Home, BookOpen, ClipboardList, Users, Settings, LogOut, 
  Menu, X, Plus, ChevronDown, ChevronRight, GraduationCap
} from 'lucide-react';

interface SidebarProps {
  user: {
    id: string;
    nama: string;
    email: string;
    role: 'guru' | 'siswa';
  };
  classes?: Array<{
    id: string;
    nama: string;
  }>;
}

export default function Sidebar({ user, classes = [] }: SidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [classesExpanded, setClassesExpanded] = useState(true);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  };

  const isActive = (path: string) => pathname === path || pathname.startsWith(path + '/');

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed top-4 left-4 z-40 p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg md:hidden"
      >
        <Menu size={24} />
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${isOpen ? 'open' : ''} flex flex-col`}>
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                <GraduationCap className="text-white" size={24} />
              </div>
              <div>
                <h1 className="font-bold text-lg">LMS Edu</h1>
                <p className="text-xs text-gray-500 capitalize">{user.role}</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 md:hidden"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 overflow-y-auto">
          <Link
            href="/dashboard"
            className={`sidebar-item ${isActive('/dashboard') && pathname === '/dashboard' ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            <Home size={20} className="mr-3" />
            Dashboard
          </Link>

          {/* Classes Section */}
          <div className="mt-4">
            <button
              onClick={() => setClassesExpanded(!classesExpanded)}
              className="w-full flex items-center justify-between px-4 py-2 text-sm font-medium text-gray-500 uppercase tracking-wider"
            >
              <span>Kelas</span>
              {classesExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </button>

            {classesExpanded && (
              <div className="mt-1">
                {classes.map((kelas) => (
                  <Link
                    key={kelas.id}
                    href={`/dashboard/class/${kelas.id}`}
                    className={`sidebar-item ${isActive(`/dashboard/class/${kelas.id}`) ? 'active' : ''}`}
                    onClick={() => setIsOpen(false)}
                  >
                    <BookOpen size={18} className="mr-3" />
                    <span className="truncate">{kelas.nama}</span>
                  </Link>
                ))}

                {user.role === 'guru' ? (
                  <Link
                    href="/dashboard/class/new"
                    className="sidebar-item text-blue-600 dark:text-blue-400"
                    onClick={() => setIsOpen(false)}
                  >
                    <Plus size={18} className="mr-3" />
                    Buat Kelas Baru
                  </Link>
                ) : (
                  <Link
                    href="/dashboard/join"
                    className="sidebar-item text-blue-600 dark:text-blue-400"
                    onClick={() => setIsOpen(false)}
                  >
                    <Plus size={18} className="mr-3" />
                    Gabung Kelas
                  </Link>
                )}
              </div>
            )}
          </div>

          {user.role === 'guru' && (
            <>
              <div className="mt-4 px-4 py-2 text-sm font-medium text-gray-500 uppercase tracking-wider">
                Guru
              </div>
              <Link
                href="/dashboard/students"
                className={`sidebar-item ${isActive('/dashboard/students') ? 'active' : ''}`}
                onClick={() => setIsOpen(false)}
              >
                <Users size={20} className="mr-3" />
                Daftar Siswa
              </Link>
              <Link
                href="/dashboard/grades"
                className={`sidebar-item ${isActive('/dashboard/grades') ? 'active' : ''}`}
                onClick={() => setIsOpen(false)}
              >
                <ClipboardList size={20} className="mr-3" />
                Nilai
              </Link>
            </>
          )}

          {user.role === 'siswa' && (
            <>
              <div className="mt-4 px-4 py-2 text-sm font-medium text-gray-500 uppercase tracking-wider">
                Siswa
              </div>
              <Link
                href="/dashboard/my-grades"
                className={`sidebar-item ${isActive('/dashboard/my-grades') ? 'active' : ''}`}
                onClick={() => setIsOpen(false)}
              >
                <ClipboardList size={20} className="mr-3" />
                Nilai Saya
              </Link>
            </>
          )}
        </nav>

        {/* User section */}
        <div className="border-t border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <span className="font-medium">{user.nama.charAt(0).toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{user.nama}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Link
              href="/dashboard/settings"
              className="flex-1 btn btn-secondary text-sm py-2"
            >
              <Settings size={16} className="mr-1" />
              Pengaturan
            </Link>
            <button
              onClick={handleLogout}
              className="btn btn-danger text-sm py-2"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
