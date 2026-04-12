import React, { useState, useEffect } from 'react';
import { PlusCircle, Edit, Trash2, Loader } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import { certificateAPI } from '@/services/api';

const CertificateManagement = () => {
  const [certificates, setCertificates] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState(null);
  const [formData, setFormData] = useState({
    certificate_owner: '',
    program_title: '',
    certificate_code: '',
    publish_date: new Date().toISOString().split('T')[0],
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await certificateAPI.getAll();
      const list = Array.isArray(data) ? data : (data.data || data.sertifikasi || data.certificates || []);
      setCertificates(list);
    } catch (err) {
      console.error('Error fetching certificates:', err);
      setError('Gagal mengambil data sertifikat');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
  };

  const openAddModal = () => {
    setEditingCert(null);
    setFormData({
      certificate_owner: '',
      program_title: '',
      certificate_code: '',
      publish_date: new Date().toISOString().split('T')[0],
    });
    setSelectedFile(null);
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (cert) => {
    setEditingCert(cert);
    setFormData({
      certificate_owner: cert.sertificate_owner || cert.certificate_owner || '',
      program_title: cert.title || cert.program_title || '',
      certificate_code: cert.sertificate_code || cert.certificate_code || '',
      publish_date: cert.tanggal || cert.publish_date || new Date().toISOString().split('T')[0],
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
      const fd = new FormData();
      fd.append('sertificate_owner', formData.certificate_owner);  // field backend
      fd.append('title', formData.program_title);                   // field backend
      fd.append('sertificate_code', formData.certificate_code);     // field backend
      fd.append('tanggal', formData.publish_date);                  // field backend
      if (selectedFile) fd.append('sertificate_file', selectedFile); // field backend

      if (editingCert) {
        const slug = editingCert.slug || editingCert.id;
        await certificateAPI.update(slug, fd);
      } else {
        await certificateAPI.create(fd);
      }

      setModalOpen(false);
      await fetchCertificates();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan sertifikat');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (cert) => {
    if (!window.confirm(`Hapus sertifikat "${cert.sertificate_owner || cert.certificate_owner}"?`)) return;
    setLoading(true);
    setError('');
    try {
      await certificateAPI.delete(cert.slug || cert.id);
      await fetchCertificates();
    } catch (err) {
      setError(err.message || 'Gagal menghapus sertifikat');
    } finally {
      setLoading(false);
    }
  };

  // Helper field names
  const getName = (c) => c.sertificate_owner || c.certificate_owner || '-';
  const getProgram = (c) => c.title || c.program_title || '-';
  const getCode = (c) => c.sertificate_code || c.certificate_code || '-';
  const getDate = (c) => c.tanggal || c.publish_date || (c.created_at ? new Date(c.created_at).toLocaleDateString('id-ID') : '-');

  return (
    <Card>
      <div className="p-5 border-b dark:border-gray-700 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">Manajemen Sertifikat</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Kelola semua sertifikat yang dikeluarkan.
          </p>
        </div>
        <Button onClick={openAddModal} disabled={loading}>
          <PlusCircle size={16} className="mr-2" />
          Tambah Sertifikat
        </Button>
      </div>

      {error && (
        <div className="p-4 m-5 bg-red-100 text-red-700 rounded-md">{error}</div>
      )}

      {loading && (
        <div className="flex justify-center items-center p-8">
          <Loader className="animate-spin h-8 w-8 text-primary" />
        </div>
      )}

      {!loading && (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr className="text-sm">
                <th className="p-3 font-medium uppercase text-xs">Nama Penerima</th>
                <th className="p-3 font-medium uppercase text-xs">Program</th>
                <th className="p-3 font-medium uppercase text-xs">Kode</th>
                <th className="p-3 font-medium uppercase text-xs">Tanggal</th>
                <th className="p-3 text-right font-medium uppercase text-xs">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {certificates.length > 0 ? (
                certificates.map((cert) => (
                  <tr key={cert.id || cert.slug} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="p-3 dark:text-gray-200 font-medium">{getName(cert)}</td>
                    <td className="p-3 dark:text-gray-200">{getProgram(cert)}</td>
                    <td className="p-3 dark:text-gray-200">
                      <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 rounded font-mono">
                        {getCode(cert)}
                      </span>
                    </td>
                    <td className="p-3 dark:text-gray-200">{getDate(cert)}</td>
                    <td className="p-3 text-right space-x-1">
                      {/* Edit */}
                      <button
                        onClick={() => openEditModal(cert)}
                        disabled={loading}
                        title="Edit"
                        className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-600 hover:text-blue-800 disabled:opacity-50 transition-colors"
                      >
                        <Edit size={16} />
                      </button>
                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(cert)}
                        disabled={loading}
                        title="Hapus"
                        className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500 hover:text-red-700 disabled:opacity-50 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-6 text-center text-gray-500">
                    Tidak ada sertifikat ditemukan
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
        title={editingCert ? 'Edit Sertifikat' : 'Tambah Sertifikat Baru'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">{error}</div>
          )}
          <Input
            id="certificate_owner"
            label="Nama Penerima"
            value={formData.certificate_owner}
            onChange={handleInputChange}
            disabled={loading}
            required
          />
          <Input
            id="program_title"
            label="Judul Program"
            value={formData.program_title}
            onChange={handleInputChange}
            disabled={loading}
            required
          />
          <Input
            id="certificate_code"
            label="Kode Sertifikat"
            value={formData.certificate_code}
            onChange={handleInputChange}
            disabled={loading}
            required
          />
          <div>
            <label htmlFor="publish_date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Tanggal Penerbitan
            </label>
            <input
              type="date"
              id="publish_date"
              value={formData.publish_date}
              onChange={handleInputChange}
              disabled={loading}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600"
              required
            />
          </div>
          <div>
            <label htmlFor="file" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Upload File Sertifikat (PDF)
            </label>
            <input
              type="file"
              id="file"
              accept=".pdf"
              onChange={handleFileChange}
              disabled={loading}
              className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100"
              required={!editingCert}
            />
            {selectedFile && (
              <p className="text-xs text-gray-500 mt-2">File baru: {selectedFile.name}</p>
            )}
            {editingCert && !selectedFile && (
              <p className="text-xs text-gray-400 mt-2">Kosongkan jika tidak ingin mengganti file</p>
            )}
          </div>

          <div className="flex justify-end pt-4 space-x-2">
            <Button type="button" onClick={() => setModalOpen(false)} disabled={loading}>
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

export default CertificateManagement;