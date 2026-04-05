import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Card from '@/components/ui/Card';
import { newsAPI } from '@/services/api';
import { Newspaper, Loader } from 'lucide-react';

const NewsPage = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchNews();
  }, []);

  const getImageUrl = (newsItem) => {
    // Prioritas 1: Backend sudah return full URL
    if (newsItem.news_image_url) {
      return newsItem.news_image_url;
    }
    
    // Fallback: jika hanya filename, construct URL
    const apiBase = import.meta.env.VITE_API_V2_URL || 'https://api.apkoi.web.id';
    const imageFile = newsItem.image || newsItem.news_image || newsItem.thumbnail;
    
    if (!imageFile) {
      return 'https://placehold.co/600x400/E2E8F0/4A5568?text=No+Image';
    }
    
    if (imageFile.startsWith('http')) {
      return imageFile;
    }
    
    return `${apiBase}/storage/news/${imageFile}`;
  };

  const fetchNews = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await newsAPI.getAll();
      // Handle both array and object response
      const newsArray = Array.isArray(data) ? data : (data.data || data.news || []);
      setNews(newsArray);
    } catch (err) {
      console.error('Error fetching news:', err);
      setError(err.message || 'Gagal mengambil data berita');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="py-16 bg-gray-50 dark:bg-gray-800 min-h-screen overflow-x-hidden"
      style={{
        backgroundImage: "url('/background.jpg')",
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="max-w-screen-xl px-4 mx-auto">
        {/* Header Berita */}
        <div className="text-center mb-12">
          <Newspaper className="mx-auto h-12 w-12 text-primary mb-4" />
          <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white">
            Berita & Acara APKOI
          </h1>
          <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
            Ikuti perkembangan dan pengumuman terbaru dari kami.
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center min-h-96">
            <Loader className="animate-spin h-12 w-12 text-primary" />
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="p-4 bg-red-100 text-red-700 rounded-md text-center mb-8">
            Gagal mengambil data berita: {error}
          </div>
        )}

        {/* Daftar Berita */}
        {!loading && news.length > 0 && (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {news.map((item) => (
              <Card
                key={item.id || item.slug}
                className="flex flex-col overflow-hidden group transition-transform transform hover:-translate-y-2 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md"
              >
                <img 
                  src={getImageUrl(item)} 
                  alt={item.title} 
                  className="w-full h-48 object-cover rounded-t-lg bg-gray-200"
                  onError={(e) => {
                    console.warn('Image failed to load:', getImageUrl(item));
                    e.target.src = "https://placehold.co/600x400/E2E8F0/4A5568?text=" + encodeURIComponent(item.title?.substring(0, 20) || "No Image");
                  }}
                  onLoad={() => console.log('Image loaded:', getImageUrl(item))}
                />

                <div className="p-5 flex flex-col flex-grow">
                  <p className="text-sm text-gray-500 mb-2">{item.date || item.publish_date || new Date(item.created_at).toLocaleDateString('id-ID')}</p>
                  <h3 className="text-xl font-bold mb-3 dark:text-white flex-grow group-hover:text-primary transition-colors line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                    {item.excerpt || item.content?.substring(0, 100) || 'Berita terbaru dari APKOI'}
                  </p>
                  <Link
                    to={`/news/${item.slug || item.id}`}
                    className="font-semibold text-primary hover:underline self-start mt-auto"
                  >
                    Baca Selengkapnya
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && news.length === 0 && !error && (
          <div className="text-center p-8">
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              Belum ada berita tersedia saat ini.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewsPage;
