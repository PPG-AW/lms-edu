'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileText, Eye, ExternalLink, Edit } from 'lucide-react';
import { PDFViewerModal } from './PDFViewer';

interface Material {
  id: string;
  judul: string;
  deskripsi: string | null;
  pdfUrl: string | null;
  urutan: number | null;
}

interface MaterialListProps {
  materials: Material[];
  classId: string;
  isOwner: boolean;
}

export default function MaterialList({ materials, classId, isOwner }: MaterialListProps) {
  const [selectedPdf, setSelectedPdf] = useState<{ url: string; title: string } | null>(null);

  if (materials.length === 0) {
    return (
      <div className="empty-state py-8">
        <FileText className="mx-auto mb-4 text-gray-400" size={48} />
        <p>Belum ada materi</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {materials.map((materi, idx) => (
          <div
            key={materi.id}
            className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
          >
            <span className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded flex items-center justify-center text-sm font-medium">
              {idx + 1}
            </span>
            <div className="flex-1">
              <h3 className="font-medium">{materi.judul}</h3>
              {materi.deskripsi && (
                <p className="text-sm text-gray-500">{materi.deskripsi}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {materi.pdfUrl && (
                <>
                  <button
                    onClick={() => setSelectedPdf({ url: materi.pdfUrl!, title: materi.judul })}
                    className="btn btn-secondary btn-sm flex items-center gap-1"
                    title="Lihat Preview"
                  >
                    <Eye size={16} />
                    Preview
                  </button>
                  <a
                    href={materi.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                    title="Buka di tab baru"
                  >
                    <ExternalLink size={16} />
                  </a>
                </>
              )}
              {isOwner && (
                <Link
                  href={`/dashboard/class/${classId}/material/${materi.id}/edit`}
                  className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded"
                  title="Edit"
                >
                  <Edit size={16} />
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* PDF Viewer Modal */}
      <PDFViewerModal
        url={selectedPdf?.url || ''}
        title={selectedPdf?.title}
        isOpen={selectedPdf !== null}
        onClose={() => setSelectedPdf(null)}
      />
    </>
  );
}
