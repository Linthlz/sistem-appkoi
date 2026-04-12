import React, { useState, useEffect } from 'react';
import { BookOpen, Download, Loader, AlertCircle, X, ExternalLink, RefreshCw } from 'lucide-react';
import Button from '../../components/ui/Button';
import { kurikulumAPI } from '../../services/api';

const KurikulumPage = () => {
  const [kurikulumList, setKurikulumList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [previewItem, setPreviewItem] = useState(null);
  const [iframeLoading, setIframeLoading] = useState(true);
  const [iframeKey, setIframeKey] = useState(0);

  useEffect(() => {
    const fetchKurikulum = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await kurikulumAPI.getAll();
        const list = Array.isArray(data) ? data : (data.data || data.kurikulum || []);
        setKurikulumList(list);
      } catch (err) {
        console.error('Error fetching kurikulum:', err);
        setError('Gagal memuat data kurikulum. Silakan coba lagi.');
      } finally {
        setLoading(false);
      }
    };
    fetchKurikulum();
  }, []);

  const getFileUrl = (item) => {
    if (item.kurikulum_file_url) return item.kurikulum_file_url;
    if (item.kurikulum_file) {
      return `https://api.apkoi.web.id/storage/kurikulum/files/${item.kurikulum_file}`;
    }
    return null;
  };

  // Gunakan Google Docs Viewer agar PDF tampil inline tanpa tergantung header server
  const getViewerUrl = (fileUrl) => {
    return `https://docs.google.com/viewer?url=${encodeURIComponent(fileUrl)}&embedded=true`;
  };

  const openPreview = (item) => {
    setPreviewItem(item);
    setIframeLoading(true);
    setIframeKey(k => k + 1);
  };

  const closePreview = () => {
    setPreviewItem(null);
    setIframeLoading(true);
  };

  const reloadIframe = () => {
    setIframeLoading(true);
    setIframeKey(k => k + 1);
  };

  return (
    <div
      className="py-16 min-h-screen bg-cover bg-center bg-no-repeat bg-fixed"
      style={{ backgroundImage: "url('/background2.jpg')" }}
    >
      <div className="max-w-screen-xl px-4 mx-auto">
        {/* Header */}
        <div className="text-center mb-12 bg-white/70 dark:bg-gray-900/70 backdrop-blur-md rounded-2xl p-8 shadow-md">
          <BookOpen className="mx-auto h-12 w-12 text-primary mb-4" />
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white">
            Pengembangan Kurikulum
          </h1>
          <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
            Menyelaraskan Pendidikan Kepelatihan dengan Kebutuhan Industri.
          </p>
        </div>

        {/* Konten */}
        <div className="max-w-3xl mx-auto space-y-8 bg-white/70 dark:bg-gray-900/70 p-6 rounded-2xl shadow-md backdrop-blur-md">
          <p className="text-gray-700 dark:text-gray-300 text-justify">
            Salah satu fokus utama APKOI adalah bekerja sama dengan berbagai institusi pendidikan tinggi
            dan lembaga terkait untuk mengembangkan kurikulum kepelatihan olahraga yang modern, relevan,
            dan berbasis bukti ilmiah. Di bawah ini adalah beberapa contoh dokumen kurikulum yang dapat
            Anda lihat dan unduh.
          </p>

          {loading && (
            <div className="flex justify-center items-center py-12">
              <Loader className="animate-spin h-8 w-8 text-primary" />
              <span className="ml-3 text-gray-600 dark:text-gray-400">Memuat kurikulum...</span>
            </div>
          )}

          {!loading && error && (
            <div className="flex items-center gap-3 p-4 bg-red-100 text-red-700 rounded-lg">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          {!loading && !error && kurikulumList.length === 0 && (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              Belum ada dokumen kurikulum yang tersedia.
            </div>
          )}

          {!loading && !error && kurikulumList.length > 0 && (
            <div className="space-y-4">
              {kurikulumList.map((item, index) => {
                const fileUrl = getFileUrl(item);
                return (
                  <div
                    key={item.id || item.slug || index}
                    className="flex flex-col sm:flex-row items-center justify-between p-4 border dark:border-gray-700 rounded-lg bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm"
                  >
                    <div className="mb-2 sm:mb-0 text-center sm:text-left">
                      <p className="font-semibold dark:text-white">{item.title}</p>
                      {item.tanggal && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{item.tanggal}</p>
                      )}
                    </div>
                    <div className="flex space-x-2 flex-shrink-0">
                      {fileUrl ? (
                        <>
                          <Button variant="secondary" size="sm" onClick={() => openPreview(item)}>
                            Lihat PDF
                          </Button>
                          <a href={fileUrl} download>
                            <Button size="sm">
                              <Download size={16} className="mr-2" />
                              Unduh
                            </Button>
                          </a>
                        </>
                      ) : (
                        <span className="text-sm text-gray-400 italic">File tidak tersedia</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ===== PDF Preview Modal ===== */}
      {previewItem && (() => {
        const fileUrl = getFileUrl(previewItem);
        const viewerUrl = getViewerUrl(fileUrl);
        return (
          <div className="fixed inset-0 z-50 flex flex-col bg-black/90">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-900 shadow-md flex-shrink-0">
              <h2 className="font-semibold text-gray-800 dark:text-white truncate max-w-xs sm:max-w-lg text-sm sm:text-base">
                {previewItem.title}
              </h2>
              <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                {/* Reload jika Google Viewer lambat */}
                <button
                  onClick={reloadIframe}
                  title="Muat Ulang"
                  className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-800 px-2 py-1.5 border border-gray-300 rounded-md transition-colors"
                >
                  <RefreshCw size={14} />
                  <span className="hidden sm:inline">Muat Ulang</span>
                </button>
                <a
                  href={fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 px-3 py-1.5 border border-blue-300 rounded-md transition-colors"
                >
                  <ExternalLink size={14} />
                  <span className="hidden sm:inline">Tab Baru</span>
                </a>
                <a href={fileUrl} download={previewItem.title}>
                  <button className="flex items-center gap-1 text-sm text-white bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-md transition-colors">
                    <Download size={14} />
                    Unduh
                  </button>
                </a>
                <button
                  onClick={closePreview}
                  className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
                  title="Tutup"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Loading overlay */}
            {iframeLoading && (
              <div className="absolute inset-0 top-[52px] flex flex-col items-center justify-center bg-gray-800 z-10">
                <Loader className="animate-spin h-10 w-10 text-white mb-3" />
                <p className="text-white text-sm">Memuat dokumen...</p>
                <p className="text-gray-400 text-xs mt-1">Menggunakan Google Docs Viewer</p>
              </div>
            )}

            {/* PDF Viewer via Google Docs */}
            <div className="flex-1 overflow-hidden">
              <iframe
                key={iframeKey}
                src={viewerUrl}
                className="w-full h-full border-0"
                title={previewItem.title}
                onLoad={() => setIframeLoading(false)}
                allow="fullscreen"
              />
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default KurikulumPage;