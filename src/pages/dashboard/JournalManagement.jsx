import React, { useState, useEffect } from 'react';
import { PlusCircle, Edit, Trash2, Loader, ExternalLink } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import { journalAPI } from '@/services/api';

const JournalManagement = () => {
  const [journals, setJournals] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingJournal, setEditingJournal] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    journal_author: '',
    publish_date: '',
    doi: '',
    journal_abstract: '',
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { fetchJournals(); }, []);

  const fetchJournals = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await journalAPI.getAll();
      const list = Array.isArray(data) ? data : (data.data || data.journals || data.journal || []);
      setJournals(list);
    } catch (err) {
      setError('Gagal mengambil data jurnal');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
  };

  const openAddModal = () => {
    setEditingJournal(null);
    setFormData({ title: '', journal_author: '', publish_date: '', doi: '', journal_abstract: '' });
    setSelectedFile(null);
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingJournal(item);
    setFormData({
      title: item.title || '',
      journal_author: item.journal_author || '',
      publish_date: item.publish_date || '',
      doi: item.doi || '',
      journal_abstract: item.journal_abstract || '',
    });
    setSelectedFile(null);
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('title', formData.title);
      fd.append('journal_author', formData.journal_author);
      fd.append('publish_date', formData.publish_date);
      fd.append('doi', formData.doi);
      fd.append('journal_abstract', formData.journal_abstract);
      if (selectedFile) fd.append('journal_file', selectedFile);

      if (editingJournal) {
        await journalAPI.update(editingJournal.slug || editingJournal.id, fd);
      } else {
        await journalAPI.create(fd);
      }

      setModalOpen(false);
      await fetchJournals();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan jurnal');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Hapus jurnal "${item.title}"?`)) return;
    setLoading(true);
    setError('');
    try {
      await journalAPI.delete(item.slug || item.id);
      await fetchJournals();
    } catch (err) {
      setError(err.message || 'Gagal menghapus jurnal');
    } finally {
      setLoading(false);
    }
  };

  const getFileUrl = (item) => {
    if (item.journal_file_url) return item.journal_file_url;
    if (item.journal_file) return `https://api.apkoi.web.id/storage/journal/files/${item.journal_file}`;
    return null;
  };

  return (
    <Card>
      <div className="p-5 border-b dark:border-gray-700 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">Manajemen Jurnal</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Kelola publikasi jurnal olahraga.</p>
        </div>
        <Button onClick={openAddModal} disabled={loading}>
          <PlusCircle size={16} className="mr-2" />Tambah Jurnal
        </Button>
      </div>

      {error && <div className="p-4 m-5 bg-red-100 text-red-700 rounded-md">{error}</div>}

      {loading && (
        <div className="flex justify-center items-center p-8">
          <Loader className="animate-spin h-8 w-8 text-primary" />
        </div>
      )}

      {!loading && (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr className="text-xs font-medium uppercase">
                <th className="px-4 py-3">Judul</th>
                <th className="px-4 py-3">Penulis</th>
                <th className="px-4 py-3">DOI</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">File</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {journals.length > 0 ? journals.map((item) => {
                const fileUrl = getFileUrl(item);
                return (
                  <tr key={item.id || item.slug} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="px-4 py-3 font-medium dark:text-white max-w-xs">
                      <p className="truncate">{item.title}</p>
                    </td>
                    <td className="px-4 py-3 text-sm dark:text-gray-300">{item.journal_author}</td>
                    <td className="px-4 py-3 text-sm dark:text-gray-300 font-mono">{item.doi}</td>
                    <td className="px-4 py-3 text-sm dark:text-gray-300 whitespace-nowrap">{item.publish_date}</td>
                    <td className="px-4 py-3">
                      {fileUrl ? (
                        <a href={fileUrl} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline">
                          <ExternalLink size={12} /> Lihat
                        </a>
                      ) : (
                        <span className="text-xs text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right space-x-1">
                      <button onClick={() => openEditModal(item)} disabled={loading} title="Edit"
                        className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-600 disabled:opacity-50 transition-colors">
                        <Edit size={16} />
                      </button>
                      <button onClick={() => handleDelete(item)} disabled={loading} title="Hapus"
                        className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500 disabled:opacity-50 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              }) : (
                <tr><td colSpan="6" className="px-4 py-8 text-center text-gray-500">Tidak ada jurnal ditemukan</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)}
        title={editingJournal ? 'Edit Jurnal' : 'Tambah Jurnal Baru'}>
        <form onSubmit={handleSave} className="space-y-4">
          {error && <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">{error}</div>}

          <Input id="title" label="Judul Jurnal" value={formData.title}
            onChange={handleInputChange} disabled={loading} required />

          <Input id="journal_author" label="Penulis" value={formData.journal_author}
            onChange={handleInputChange} disabled={loading} required />

          <Input id="doi" label="DOI" value={formData.doi} placeholder="Contoh: 10.1234/abcd"
            onChange={handleInputChange} disabled={loading} required />

          <div>
            <label htmlFor="publish_date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Tanggal Publikasi
            </label>
            <input type="date" id="publish_date" value={formData.publish_date}
              onChange={handleInputChange} disabled={loading} required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600" />
          </div>

          <div>
            <label htmlFor="journal_abstract" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Abstrak
            </label>
            <textarea id="journal_abstract" rows="5" value={formData.journal_abstract}
              onChange={handleInputChange} disabled={loading} required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600" />
          </div>

          <div>
            <label htmlFor="journal_file" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Upload File PDF {editingJournal && <span className="text-gray-400 font-normal">(kosongkan jika tidak ingin mengubah)</span>}
            </label>
            <input type="file" id="journal_file" accept=".pdf" onChange={handleFileChange} disabled={loading}
              required={!editingJournal}
              className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100" />
            {selectedFile && <p className="text-xs text-gray-500 mt-2">File baru: {selectedFile.name}</p>}
          </div>

          <div className="flex justify-end pt-4 space-x-2">
            <Button type="button" onClick={() => setModalOpen(false)} disabled={loading}>Batal</Button>
            <Button type="submit" disabled={loading}>{loading ? 'Menyimpan...' : 'Simpan'}</Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
};

export default JournalManagement;