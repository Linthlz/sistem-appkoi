import React, { useState, useEffect } from 'react';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import { Award, Search, User, Eye, Download, Loader, AlertCircle, X, ExternalLink, RefreshCw } from 'lucide-react';
import { certificateAPI } from '@/services/api';

const CertificateGalleryPage = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [previewItem, setPreviewItem] = useState(null);
  const [iframeLoading, setIframeLoading] = useState(true);
  const [iframeKey, setIframeKey] = useState(0);

  useEffect(() => {
    const fetchCertificates = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await certificateAPI.getAll();
        const list = Array.isArray(data) ? data : (data.data || data.sertifikasi || data.certificates || []);
        setCertificates(list);
      } catch (err) {
        setError('Gagal memuat data sertifikat. Silakan coba lagi.');
      } finally {
        setLoading(false);
      }
    };
    fetchCertificates();
  }, []);

  const getFileUrl = (item) => {
    if (item.sertificate_file_url) return item.sertificate_file_url;
    if (item.certificate_file_url) return item.certificate_file_url;
    const filename = item.sertificate_file || item.certificate_file;
    if (filename) return `https://api.apkoi.web.id/storage/sertifikasi/files/${filename}`;
    return null;
  };

  const getViewerUrl = (fileUrl) =>
    `https://docs.google.com/viewer?url=${encodeURIComponent(fileUrl)}&embedded=true`;

  const openPreview = (item) => {
    setPreviewItem(item);
    setIframeLoading(true);
    setIframeKey(k => k + 1);
  };

  const getName = (c) => c.sertificate_owner || c.certificate_owner || '-';
  const getProgram = (c) => c.title || c.program_title || '-';
  const getDate = (c) => c.tanggal || c.publish_date || (c.created_at ? new Date(c.created_at).toLocaleDateString('id-ID') : '-');
  const getCode = (c) => c.sertificate_code || c.certificate_code || c.id || '-';

  const filtered = certificates.filter(cert =>
    getName(cert).toLowerCase().includes(searchTerm.toLowerCase()) ||
    getProgram(cert).toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div
      className="py-16 bg-gray-50 dark:bg-gray-800 min-h-screen overflow-x-hidden"
      style={{ backgroundImage: "url('/background2.jpg')", backgroundSize: 'cover', backgroundRepeat: 'no-repeat', backgroundPosition: 'center', backgroundAttachment: 'fixed' }}
    >
      <div className="max-w-screen-xl px-4 mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <Award className="mx-auto h-12 w-12 text-primary mb-4" />
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white">
            Galeri Sertifikat Anggota APKOI
          </h1>
          <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
            Verifikasi pencapaian para profesional kepelatihan olahraga Indonesia.
          </p>
        </div>

        {/* Search */}
        <div className="max-w-lg mx-auto mb-12 relative">
          <Input id="search" placeholder="Cari nama anggota atau program..." className="pl-10"
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        </div>

        {loading && (
          <div className="flex justify-center items-center py-20">
            <Loader className="animate-spin h-10 w-10 text-primary" />
            <span className="ml-3 text-gray-600 dark:text-gray-400 text-lg">Memuat sertifikat...</span>
          </div>
        )}
        {!loading && error && (
          <div className="flex items-center justify-center gap-3 p-4 bg-red-100 text-red-700 rounded-lg max-w-lg mx-auto">
            <AlertCircle size={20} /><span>{error}</span>
          </div>
        )}
        {!loading && !error && filtered.length === 0 && (
          <p className="text-center text-gray-500 dark:text-gray-400 py-20">
            {searchTerm ? 'Sertifikat tidak ditemukan.' : 'Belum ada sertifikat yang tersedia.'}
          </p>
        )}

        {/* Grid */}
        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((cert, index) => {
              const fileUrl = getFileUrl(cert);
              return (
                <Card key={cert.id || cert.slug || index}
                  className="overflow-hidden group flex flex-col bg-white/80 dark:bg-gray-900/80 backdrop-blur-md">

                  {/* Banner dekoratif pengganti thumbnail */}
                  <div className="relative h-48 bg-gradient-to-br from-red-500 to-red-700 flex flex-col items-center justify-center gap-2">
                    <Award size={52} className="text-white/80" />
                    <span className="text-white/70 text-xs font-medium tracking-widest uppercase">Sertifikat</span>

                    {/* Overlay hover dengan tombol aksi */}
                    {fileUrl && (
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100">
                        <button onClick={() => openPreview(cert)} title="Lihat PDF"
                          className="p-2.5 bg-white rounded-full text-gray-700 hover:bg-gray-100 shadow-lg transition-colors">
                          <Eye size={20} />
                        </button>
                        <a href={fileUrl} download title="Unduh PDF">
                          <div className="p-2.5 bg-white rounded-full text-gray-700 hover:bg-gray-100 shadow-lg transition-colors">
                            <Download size={20} />
                          </div>
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="p-5 flex flex-col flex-grow">
                    <p className="text-sm text-primary font-semibold">{getProgram(cert)}</p>
                    <h3 className="text-base font-bold mt-1 dark:text-white flex items-start">
                      <User size={15} className="mr-2 text-gray-500 mt-0.5 flex-shrink-0" />
                      {getName(cert)}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                      Diterbitkan: {getDate(cert)} | ID: {getCode(cert)}
                    </p>
                    {!fileUrl && <p className="text-xs text-gray-400 italic mt-2">File tidak tersedia</p>}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* PDF Preview Modal (Google Docs Viewer) */}
      {previewItem && (() => {
        const fileUrl = getFileUrl(previewItem);
        return (
          <div className="fixed inset-0 z-50 flex flex-col bg-black/90">
            <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-900 shadow-md flex-shrink-0">
              <div className="truncate max-w-xs sm:max-w-lg">
                <h2 className="font-semibold text-gray-800 dark:text-white text-sm sm:text-base truncate">{getName(previewItem)}</h2>
                <p className="text-xs text-gray-500">{getProgram(previewItem)}</p>
              </div>
              <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                <button onClick={() => { setIframeLoading(true); setIframeKey(k => k + 1); }}
                  className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-800 px-2 py-1.5 border border-gray-300 rounded-md">
                  <RefreshCw size={14} /><span className="hidden sm:inline">Muat Ulang</span>
                </button>
                <a href={fileUrl} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 px-3 py-1.5 border border-blue-300 rounded-md">
                  <ExternalLink size={14} /><span className="hidden sm:inline">Tab Baru</span>
                </a>
                <a href={fileUrl} download={getName(previewItem)}>
                  <button className="flex items-center gap-1 text-sm text-white bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-md">
                    <Download size={14} />Unduh
                  </button>
                </a>
                <button onClick={() => setPreviewItem(null)}
                  className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300">
                  <X size={20} />
                </button>
              </div>
            </div>
            {iframeLoading && (
              <div className="absolute inset-0 top-[60px] flex flex-col items-center justify-center bg-gray-800 z-10">
                <Loader className="animate-spin h-10 w-10 text-white mb-3" />
                <p className="text-white text-sm">Memuat dokumen...</p>
              </div>
            )}
            <div className="flex-1 overflow-hidden">
              <iframe key={iframeKey} src={getViewerUrl(fileUrl)} className="w-full h-full border-0"
                title={getName(previewItem)} onLoad={() => setIframeLoading(false)} allow="fullscreen" />
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default CertificateGalleryPage;