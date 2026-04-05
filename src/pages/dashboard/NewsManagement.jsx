import React, { useState, useEffect } from 'react';
import { PlusCircle, Edit, Trash2, Loader } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import { newsAPI } from '@/services/api';

const NewsManagement = () => {
  const [news, setNews] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingNews, setEditingNews] = useState(null);
  const [formData, setFormData] = useState({ 
    title: '', 
    tanggal: '', 
    content: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await newsAPI.getAll();
      const newsArray = Array.isArray(data) ? data : (data.data || data.news || []);
      setNews(newsArray);
    } catch (err) {
      console.error('Error fetching news:', err);
      setError('Gagal mengambil data berita');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };
  
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const openAddModal = () => {
    setEditingNews(null);
    setFormData({ 
      title: '', 
      tanggal: '', 
      content: ''
    });
    setSelectedFile(null);
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingNews(item);
    setFormData({ 
      title: item.title, 
      tanggal: item.tanggal, 
      content: item.content
    });
    setSelectedFile(null);
    setError('');
    setModalOpen(true);
  };
  
  const handleSaveNews = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const newsData = {
        title: formData.title,
        tanggal: formData.tanggal,
        content: formData.content,
      };
      
      // Add file if selected
      if (selectedFile) {
        newsData.news_image = selectedFile;
      }

      if (editingNews) {
        // PERBAIKAN: Gunakan slug untuk update
        const slugToUpdate = editingNews.slug || editingNews.id;
        console.log('Updating news with slug:', slugToUpdate);
        await newsAPI.update(slugToUpdate, newsData);
      } else {
        await newsAPI.create(newsData);
      }
      
      setModalOpen(false);
      await fetchNews();
    } catch (err) {
      console.error('Error saving news:', err);
      setError(err.message || 'Gagal menyimpan berita');
    } finally {
      setLoading(false);
    }
  };
  
  const handleDeleteNews = async (id, slug) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus berita ini?')) {
      setLoading(true);
      setError('');
      try {
        await newsAPI.delete(slug || id);
        await fetchNews();
      } catch (err) {
        console.error('Error deleting news:', err);
        setError(err.message || 'Gagal menghapus berita');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <Card>
      <div className="p-5 border-b dark:border-gray-700 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">Manajemen Berita & Acara</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Kelola semua berita dan acara yang ditampilkan di web.</p>
        </div>
        <Button onClick={openAddModal} disabled={loading}>
          <PlusCircle size={16} className="mr-2" /> 
          Tambah Berita
        </Button>
      </div>

      {error && (
        <div className="p-4 m-5 bg-red-100 text-red-700 rounded-md">
          {error}
        </div>
      )}

      {loading && (
        <div className="flex justify-center items-center p-8">
          <Loader className="animate-spin h-8 w-8 text-primary" />
        </div>
      )}

      {!loading && (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase">Judul</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase">Tanggal</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase">Status</th>
                <th className="relative px-6 py-3"><span className="sr-only">Aksi</span></th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {news.length > 0 ? (
                news.map((item) => (
                  <tr key={item.id || item.slug}>
                    <td className="px-6 py-4 whitespace-nowrap font-medium">{item.title}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{item.tanggal}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs font-semibold bg-green-100 text-green-800 rounded">
                        Dipublikasikan
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                      <button 
                        onClick={() => openEditModal(item)} 
                        className="text-blue-600 hover:text-blue-900 p-2 disabled:opacity-50"
                        disabled={loading}
                      >
                        <Edit size={16}/>
                      </button>
                      <button 
                        onClick={() => handleDeleteNews(item.id, item.slug)} 
                        className="text-red-600 hover:text-red-900 p-2 disabled:opacity-50"
                        disabled={loading}
                      >
                        <Trash2 size={16}/>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-4 text-center text-gray-500">
                    Tidak ada berita ditemukan
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setModalOpen(false)} 
        title={editingNews ? 'Edit Berita' : 'Tambah Berita Baru'}
      >
        <form onSubmit={handleSaveNews} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">
              {error}
            </div>
          )}
          <Input 
            id="title" 
            label="Judul Berita" 
            value={formData.title} 
            onChange={handleInputChange}
            disabled={loading}
            required 
          />
          <div>
            <label htmlFor="tanggal" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Tanggal Kegiatan
            </label>
            <input 
              type="date" 
              id="tanggal" 
              value={formData.tanggal} 
              onChange={handleInputChange}
              disabled={loading}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600"
              required 
            />
          </div>
          <div>
            <label htmlFor="content" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Isi Berita Lengkap
            </label>
            <textarea 
              id="content" 
              rows="8" 
              value={formData.content} 
              onChange={handleInputChange}
              disabled={loading}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600" 
              required
            />
          </div>
          <div>
            <label htmlFor="photo" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Upload Foto Kegiatan {editingNews && '(Opsional - kosongkan jika tidak ingin mengubah foto)'}
            </label>
            <input 
              type="file" 
              id="photo" 
              accept="image/*"
              onChange={handleFileChange}
              disabled={loading}
              className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100"
            />
            {selectedFile && <p className="text-xs text-gray-500 mt-2">File baru: {selectedFile.name}</p>}
          </div>

          <div className="flex justify-end pt-4 space-x-2">
            <Button 
              type="button" 
              onClick={() => setModalOpen(false)}
              disabled={loading}
            >
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
};

export default NewsManagement;