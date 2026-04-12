import React, { useState, useEffect } from 'react';
import { Search, BookOpen, FileText, Calendar, User, Award, Loader, AlertCircle } from 'lucide-react';
import { journalAPI } from '@/services/api';

const Card = ({ children, className }) => (
  <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-md ${className}`}>
    {children}
  </div>
);

const JournalList = () => {
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterYear, setFilterYear] = useState('Semua tahun');
  const [filterCategory, setFilterCategory] = useState('Semua kategori');

  useEffect(() => {
    const fetchJournals = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await journalAPI.getAll();
        const list = Array.isArray(data) ? data : (data.data || data.journals || data.journal || []);
        setJournals(list);
      } catch (err) {
        console.error('Error fetching journals:', err);
        setError('Gagal memuat data jurnal. Silakan coba lagi.');
      } finally {
        setLoading(false);
      }
    };
    fetchJournals();
  }, []);

  // Helper field names dari backend
  const getTitle = (j) => j.title || '-';
  const getAuthor = (j) => j.journal_author || '-';
  const getAbstract = (j) => j.journal_abstract || '';
  const getDate = (j) => j.publish_date || j.tanggal || '';
  const getYear = (j) => getDate(j) ? new Date(getDate(j)).getFullYear().toString() : '-';
  const getDoi = (j) => j.doi || null;
  const getFileUrl = (j) => {
    if (j.journal_file_url) return j.journal_file_url;
    if (j.journal_file) return `https://api.apkoi.web.id/storage/journal/files/${j.journal_file}`;
    return null;
  };

  // Ambil unique years & categories dari data real
  const years = ['Semua tahun', ...[...new Set(journals.map(j => getYear(j)).filter(y => y !== '-'))].sort().reverse()];
  const categories = ['Semua kategori'];

  const filtered = journals.filter(item => {
    const matchSearch =
      getTitle(item).toLowerCase().includes(searchTerm.toLowerCase()) ||
      getAuthor(item).toLowerCase().includes(searchTerm.toLowerCase());
    const matchYear = filterYear === 'Semua tahun' || getYear(item) === filterYear;
    return matchSearch && matchYear;
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-28 pb-12">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-8 space-y-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
            <BookOpen size={36} className="text-red-600" />
            Jurnal Olahraga
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {loading ? 'Memuat jurnal...' : `${journals.length} publikasi penelitian olahraga`}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Filter */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-28 space-y-6 h-fit">
              <div>
                <h3 className="font-semibold mb-3 text-gray-900 dark:text-white flex items-center gap-2">
                  <Calendar size={18} /> Tahun Publikasi
                </h3>
                <div className="space-y-1">
                  {years.map((year) => (
                    <button key={year} onClick={() => setFilterYear(year)}
                      className={`text-left px-3 py-2 rounded transition-colors w-full text-sm ${
                        filterYear === year
                          ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 font-medium'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}>
                      {year}
                    </button>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Search */}
            <Card className="p-4 mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input type="text" placeholder="Cari jurnal atau penulis..."
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              </div>
            </Card>

            {/* Loading */}
            {loading && (
              <Card className="p-12 text-center">
                <Loader className="animate-spin h-10 w-10 text-primary mx-auto mb-3" />
                <p className="text-gray-500">Memuat jurnal...</p>
              </Card>
            )}

            {/* Error */}
            {!loading && error && (
              <Card className="p-6">
                <div className="flex items-center gap-3 text-red-700">
                  <AlertCircle size={20} /><span>{error}</span>
                </div>
              </Card>
            )}

            {/* Results */}
            {!loading && !error && (
              <div className="space-y-4">
                {filtered.length > 0 ? filtered.map((article, index) => {
                  const fileUrl = getFileUrl(article);
                  const doi = getDoi(article);
                  return (
                    <Card key={article.id || article.slug || index}
                      className="p-6 hover:shadow-lg transition-shadow border-l-4 border-red-500">
                      <div className="space-y-3">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            {getTitle(article)}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                            <User size={14} /> {getAuthor(article)}
                          </p>
                          <div className="flex gap-2 mt-2 flex-wrap">
                            {getDate(article) && (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-medium rounded">
                                <Calendar size={12} /> {getDate(article)}
                              </span>
                            )}
                            {doi && (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-medium rounded">
                                DOI: {doi}
                              </span>
                            )}
                          </div>
                        </div>

                        {getAbstract(article) && (
                          <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-3">
                            {getAbstract(article)}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-4 pt-3 border-t dark:border-gray-700">
                          {fileUrl && (
                            <a href={fileUrl} target="_blank" rel="noopener noreferrer"
                              className="text-red-600 dark:text-red-400 text-sm font-medium hover:underline flex items-center gap-1">
                              <FileText size={16} /> Baca Lengkap
                            </a>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                }) : (
                  <Card className="p-12 text-center">
                    <BookOpen size={48} className="mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      Tidak ada hasil ditemukan
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Coba ubah filter atau kata kunci pencarian Anda
                    </p>
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JournalList;