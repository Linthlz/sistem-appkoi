import React, { useState, useEffect } from 'react';
import { PlusCircle, Trash2, Loader } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import StatusBadge from '@/components/common/StatusBadge';
import { kurikulumAPI } from '@/services/api';

const CurriculumManagement = () => {
  const [curriculums, setCurriculums] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({ 
    title: '', 
    publish_date_public: new Date().toISOString().split('T')[0]
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCurriculums();
  }, []);

  const fetchCurriculums = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await kurikulumAPI.getAll();
      const currArray = Array.isArray(data) ? data : (data.data || data.kurikulum || []);
      setCurriculums(currArray);
    } catch (err) {
      console.error('Error fetching curriculums:', err);
      setError('Gagal mengambil data kurikulum');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { id, name, value } = e.target;
    const field = id || name;
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({ 
      title: '', 
      publish_date_public: new Date().toISOString().split('T')[0]
    });
    setSelectedFile(null);
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title || item.kurikulum_title,
      publish_date_public: item.publish_date_public || item.tanggal || new Date().toISOString().split('T')[0]
    });
    setSelectedFile(null);
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formDataObj = new FormData();
      formDataObj.append('title', formData.title);
      formDataObj.append('tanggal', formData.publish_date_public);
      
      if (selectedFile) {
        formDataObj.append('kurikulum_file', selectedFile);
      }

      if (editingItem) {
        // For now, we can't update kurikulum, so just create new
        await kurikulumAPI.create(Object.fromEntries(formDataObj));
      } else {
        await kurikulumAPI.create(Object.fromEntries(formDataObj));
      }

      setModalOpen(false);
      await fetchCurriculums();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan kurikulum');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, slug) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus kurikulum ini?')) {
      setLoading(true);
      try {
        await kurikulumAPI.delete(slug || id);
        await fetchCurriculums();
      } catch (err) {
        setError(err.message || 'Gagal menghapus kurikulum');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <Card>
      <div className="p-5 border-b dark:border-gray-700 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">Manajemen Kurikulum</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Kelola semua kurikulum yang tersedia.
          </p>
        </div>
        <Button onClick={openAddModal} disabled={loading}>
          <PlusCircle size={16} className="mr-2" />
          Tambah Kurikulum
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
                <th className="px-6 py-3 text-left text-xs font-medium uppercase">Nama Kurikulum</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase">Tanggal Publikasi</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase">Status</th>
                <th className="relative px-6 py-3"><span className="sr-only">Aksi</span></th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {curriculums.length > 0 ? (
                curriculums.map((item) => (
                  <tr key={item.id || item.slug}>
                    <td className="px-6 py-4 whitespace-nowrap font-medium">
                      {item.title || item.kurikulum_title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {item.publish_date_public || item.tanggal || new Date(item.created_at).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={item.status || 'Active'} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                      <button 
                        onClick={() => handleDelete(item.id, item.slug)}
                        disabled={loading}
                        className="text-red-600 hover:text-red-900 p-2 disabled:opacity-50"
                      >
                        <Trash2 size={16}/>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-4 text-center text-gray-500">
                    Tidak ada kurikulum ditemukan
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
        title={editingItem ? 'Edit Kurikulum' : 'Tambah Kurikulum Baru'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">
              {error}
            </div>
          )}
          <Input 
            id="title" 
            label="Nama Kurikulum" 
            value={formData.title} 
            onChange={handleInputChange}
            disabled={loading}
            required 
          />
          <div>
            <label htmlFor="publish_date_public" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Tanggal Publikasi
            </label>
            <input 
              type="date" 
              id="publish_date_public" 
              value={formData.publish_date_public} 
              onChange={handleInputChange}
              disabled={loading}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600"
              required 
            />
          </div>
          <div>
            <label htmlFor="file" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Upload File Kurikulum (PDF)
            </label>
            <input 
              type="file" 
              id="file" 
              accept=".pdf"
              onChange={handleFileChange}
              disabled={loading}
              className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100"
              required={!editingItem}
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

export default CurriculumManagement;
