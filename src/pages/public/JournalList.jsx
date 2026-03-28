import React, { useState } from 'react';
import { Search, BookOpen, ExternalLink, FileText, Calendar, User, Award } from 'lucide-react';

const Card = ({ children, className }) => (
  <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-md ${className}`}>
    {children}
  </div>
);

const JournalList = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterYear, setFilterYear] = useState('Semua tahun');
  const [filterCategory, setFilterCategory] = useState('Semua kategori');

  // Dummy data jurnal olahraga
  const journalData = [
    {
      id: 1,
      judul: "Pengaruh Latihan High Intensity Interval Training Terhadap Peningkatan Performa Atletik",
      penulis: "Ahmad Rachman, Budi Santoso",
      abstrak: "Penelitian ini menguji efektivitas latihan HIIT dalam meningkatkan performa atletik pada atlet profesional. Hasil menunjukkan peningkatan signifikan dalam kapasitas kardiovaskular dan daya tahan otot setelah 8 minggu latihan terstruktur...",
      tahun: 2023,
      kategori: "Pelatihan",
      url: "https://example.com/jurnal/hiit-training",
      citation: 12,
      version: 3,
    },
    {
      id: 2,
      judul: "Analisis Teknik Sepak Bola Modern: Studi Komparatif Antar Liga Top Eropa",
      penulis: "Siti Nurhaliza, Dzarifin Habibi",
      abstrak: "Studi analitik yang membandingkan teknik permainan sepak bola di Liga Utama Eropa dengan fokus pada aspek taktis dan fisik. Data dikumpulkan dari 150 pertandingan dengan menggunakan teknologi video tracking modern...",
      tahun: 2023,
      kategori: "Analisis Teknik",
      url: "https://example.com/jurnal/sepakbola-teknik",
      citation: 18,
      version: 5,
    },
    {
      id: 3,
      judul: "Nutrisi dan Suplemen Olahraga: Efektivitas dan Keamanan Jangka Panjang",
      penulis: "Dr. Hendra Wijaya, Ratna Kumala",
      abstrak: "Meta-analisis komprehensif tentang penggunaan suplemen oleh atlet profesional, mencakup efektivitas, risiko kesehatan, dan rekomendasi best practice untuk penggunaan yang aman dan optimal...",
      tahun: 2022,
      kategori: "Nutrisi",
      url: "https://example.com/jurnal/nutrisi-suplemen",
      citation: 25,
      version: 7,
    },
    {
      id: 4,
      judul: "Psikologi Atletik: Manajemen Stress dan Mental Toughness dalam Kompetisi",
      penulis: "Dr. Miranda Astri, Joni Pratama",
      abstrak: "Penelitian eksperimental menggunakan intervensi psikologis cognitive behavioral therapy untuk meningkatkan performa mental atlet. Subjek penelitian meliputi 80 atlet dari berbagai cabang olahraga...",
      tahun: 2023,
      kategori: "Psikologi",
      url: "https://example.com/jurnal/psikologi-atletik",
      citation: 14,
      version: 4,
    },
    {
      id: 5,
      judul: "Pencegahan dan Rehabilitasi Cedera Olahraga: Panduan Klinis Berbasis Evidence",
      penulis: "Prof. Bambang Sutanto, Lina Wijaya",
      abstrak: "Guidelines komprehensif untuk pencegahan, diagnosis, dan rehabilitasi cedera olahraga umum. Berdasarkan review sistematis lebih dari 500 studi klinis dan pengalaman praktik 20 tahun...",
      tahun: 2022,
      kategori: "Kesehatan",
      url: "https://example.com/jurnal/cedera-rehabilitasi",
      citation: 31,
      version: 9,
    },
    {
      id: 6,
      judul: "Teknologi Wearable dalam Monitoring Atlet: Aplikasi IoT dan Machine Learning",
      penulis: "Rendra Mahendra, Susi Hartati",
      abstrak: "Implementasi sensor wearable dan algoritma machine learning untuk real-time monitoring kesehatan dan performa atlet. Sistem mampu memprediksi risiko cedera dengan akurasi 87.3%...",
      tahun: 2023,
      kategori: "Teknologi",
      url: "https://example.com/jurnal/wearable-technology",
      citation: 9,
      version: 2,
    }
  ];

  // Filter data
  const filteredData = journalData.filter(item => {
    const matchSearch = item.judul.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       item.penulis.toLowerCase().includes(searchTerm.toLowerCase());
    const matchYear = filterYear === 'Semua tahun' || item.tahun.toString() === filterYear;
    const matchCategory = filterCategory === 'Semua kategori' || item.kategori === filterCategory;
    return matchSearch && matchYear && matchCategory;
  });

  const years = ['Semua tahun', ...new Set(journalData.map(j => j.tahun.toString()))].sort().reverse();
  const categories = ['Semua kategori', ...new Set(journalData.map(j => j.kategori))];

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
            About {journalData.length} publikasi penelitian olahraga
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
                <div className="space-y-2">
                  {years.map((year) => (
                    <button
                      key={year}
                      onClick={() => setFilterYear(year)}
                      className={`text-left px-3 py-2 rounded transition-colors w-full ${
                        filterYear === year
                          ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 font-medium'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              </div>

              <hr className="dark:border-gray-700" />

              <div>
                <h3 className="font-semibold mb-3 text-gray-900 dark:text-white flex items-center gap-2">
                  <Award size={18} /> Kategori
                </h3>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setFilterCategory(category)}
                      className={`text-left px-3 py-2 rounded transition-colors w-full ${
                        filterCategory === category
                          ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 font-medium'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Search Bar */}
            <Card className="p-4 mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Cari jurnal atau penulis..."
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </Card>

            {/* Results */}
            <div className="space-y-4">
              {filteredData.length > 0 ? (
                filteredData.map((article) => (
                  <Card key={article.id} className="p-6 hover:shadow-lg transition-shadow border-l-4 border-red-500">
                    <div className="space-y-3">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          {article.judul}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                          <User size={14} /> {article.penulis}
                        </p>
                        <div className="flex gap-2 mt-2 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-medium rounded">
                            <Calendar size={12} /> {article.tahun}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-medium rounded">
                            <Award size={12} /> {article.kategori}
                          </span>
                        </div>
                      </div>

                      <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-3">
                        {article.abstrak}
                      </p>

                      <div className="flex flex-wrap gap-4 pt-3 border-t dark:border-gray-700">
                        <a
                          href={article.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-red-600 dark:text-red-400 text-sm font-medium hover:underline flex items-center gap-1"
                        >
                          <FileText size={16} /> Baca Lengkap
                        </a>
                        <button className="text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline flex items-center gap-1">
                          <span>Sitasi</span> ({article.citation})
                        </button>
                        <span className="text-gray-600 dark:text-gray-400 text-sm flex items-center gap-1">
                          <FileText size={16} /> {article.version} versi
                        </span>
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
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
          </div>
        </div>
      </div>
    </div>
  );
};

export default JournalList;
