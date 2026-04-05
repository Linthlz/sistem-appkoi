import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Loader } from "lucide-react";
import { newsAPI } from "@/services/api";

const NewsDetailPage = () => {
  const { id } = useParams();
  const [newsItem, setNewsItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchNewsDetail();
  }, [id]);

  const fetchNewsDetail = async () => {
    setLoading(true);
    setError(null);
    try {
      // Log untuk debug
      console.log('Fetching news detail untuk ID/Slug:', id);
      
      const data = await newsAPI.getBySlug(id);
      console.log('Response dari getBySlug:', data);
      
      // Handle jika response adalah object dengan data property
      const newsData = data.data || data;
      setNewsItem(newsData);
    } catch (err) {
      console.error('Error fetching news detail:', err);
      setError(err.message || 'Berita tidak ditemukan');
      setNewsItem(null);
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (item) => {
    // Prioritas 1: Backend sudah return full URL
    if (item?.news_image_url) {
      return item.news_image_url;
    }
    
    // Fallback: jika hanya filename, construct URL
    const apiBase = import.meta.env.VITE_API_V2_URL || 'https://api.apkoi.web.id';
    const imageFile = item?.image || item?.news_image || item?.thumbnail;
    
    if (!imageFile) {
      return 'https://placehold.co/800x500/E2E8F0/4A5568?text=No+Image';
    }
    
    if (imageFile.startsWith('http')) {
      return imageFile;
    }
    
    return `${apiBase}/storage/news/${imageFile}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader className="animate-spin h-12 w-12 text-primary" />
      </div>
    );
  }

  if (error || !newsItem) {
    return (
      <div className="flex items-center justify-center h-screen text-gray-700 dark:text-gray-200">
        <div className="text-center">
          <p className="mb-4">{error || 'Berita tidak ditemukan.'}</p>
          <Link to="/news" className="text-primary hover:underline">
            Kembali ke Berita
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen py-16"
      style={{
        backgroundImage: "url('/background.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
    >
      {/* Overlay agar teks tetap terbaca */}
      <div className="bg-white/80 dark:bg-gray-900/70 backdrop-blur-sm py-10 px-4 rounded-lg max-w-3xl mx-auto shadow-lg">
        <Link
          to="/news"
          className="inline-flex items-center mb-8 text-primary hover:underline"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Kembali ke Berita
        </Link>
        <img
          src={getImageUrl(newsItem)}
          alt={newsItem.title}
          className="rounded-lg shadow-md mb-8 w-full h-80 object-cover"
        />
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          {newsItem.title}
        </h1>
        <p className="text-gray-500 mb-6">{newsItem.tanggal || newsItem.publish_date}</p>
        <div className="prose dark:prose-invert max-w-none">
          {newsItem.content?.split("\n").map((para, idx) => (
            <p key={idx} className="text-lg text-gray-700 dark:text-gray-300 mb-4">
              {para}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
};

export default NewsDetailPage;
