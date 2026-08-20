'use client';

import { useState } from 'react';
import { X, ExternalLink, Maximize2, Minimize2, Download } from 'lucide-react';

interface PDFViewerProps {
  url: string;
  title?: string;
  onClose?: () => void;
}

// Convert various URLs to embeddable format
function getEmbedUrl(url: string): string {
  // Google Drive
  if (url.includes('drive.google.com')) {
    // Extract file ID
    const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (match) {
      return `https://drive.google.com/file/d/${match[1]}/preview`;
    }
    // Already a preview link
    if (url.includes('/preview')) {
      return url;
    }
  }
  
  // Google Docs
  if (url.includes('docs.google.com')) {
    if (!url.includes('/preview')) {
      return url.replace(/\/edit.*$/, '/preview');
    }
  }
  
  // Dropbox
  if (url.includes('dropbox.com')) {
    return url.replace('www.dropbox.com', 'dl.dropboxusercontent.com').replace('?dl=0', '');
  }
  
  // OneDrive
  if (url.includes('onedrive.live.com')) {
    return url.replace('view.aspx', 'embed');
  }
  
  // Direct PDF link - use Google PDF viewer
  if (url.endsWith('.pdf')) {
    return `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;
  }
  
  // Return as-is for other URLs
  return url;
}

export default function PDFViewer({ url, title, onClose }: PDFViewerProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  
  const embedUrl = getEmbedUrl(url);

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div className={`pdf-viewer ${isFullscreen ? 'fixed inset-0 z-50 bg-black/90 p-4' : 'relative'}`}>
      {/* Header */}
      <div className={`flex items-center justify-between mb-2 ${isFullscreen ? 'text-white' : ''}`}>
        <div className="flex items-center gap-2">
          {title && <h3 className="font-medium truncate">{title}</h3>}
        </div>
        <div className="flex items-center gap-1">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition"
            title="Buka di tab baru"
          >
            <ExternalLink size={18} />
          </a>
          <a
            href={url}
            download
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition"
            title="Download"
          >
            <Download size={18} />
          </a>
          <button
            onClick={toggleFullscreen}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition"
            title={isFullscreen ? 'Keluar Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition"
              title="Tutup"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* PDF Frame */}
      <div className={`relative bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden ${
        isFullscreen ? 'h-[calc(100vh-80px)]' : 'h-[500px]'
      }`}>
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
            <div className="text-center">
              <div className="spinner mx-auto mb-2" />
              <p className="text-gray-500">Memuat dokumen...</p>
            </div>
          </div>
        )}
        
        {error ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-red-500 mb-4">Gagal memuat dokumen</p>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Buka di Tab Baru
              </a>
            </div>
          </div>
        ) : (
          <iframe
            src={embedUrl}
            className="w-full h-full border-0"
            onLoad={() => setIsLoading(false)}
            onError={() => {
              setIsLoading(false);
              setError(true);
            }}
            allow="autoplay"
            title={title || 'PDF Viewer'}
          />
        )}
      </div>
    </div>
  );
}

// Modal wrapper for PDF Viewer
export function PDFViewerModal({ 
  url, 
  title, 
  isOpen, 
  onClose 
}: { 
  url: string; 
  title?: string; 
  isOpen: boolean; 
  onClose: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden">
        <PDFViewer url={url} title={title} onClose={onClose} />
      </div>
    </div>
  );
}
