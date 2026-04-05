import React, { useState, useEffect } from 'react';
import { PlusCircle, Trash2, Download, Loader } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import { useAppContext } from '@/hooks/useAppContext';
import { certificateAPI } from '@/services/api';

const CertificateManagement = () => {
  const { currentUser } = useAppContext();
  const [certificates, setCertificates] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState(null);
  const [formData, setFormData] = useState({ 
    certificate_owner: '', 
    program_title: '',
    certificate_code: '',
    publish_date: new Date().toISOString().split('T')[0]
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
      const certsArray = Array.isArray(data) ? data : (data.data || data.certificates || []);
      setCertificates(certsArray);
    } catch (err) {
      console.error('Error fetching certificates:', err);
      setError('Gagal mengambil data sertifikat');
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
    setEditingCert(null);
    setFormData({ 
      certificate_owner: '', 
      program_title: '',
      certificate_code: '',
      publish_date: new Date().toISOString().split('T')[0]
    });
    setSelectedFile(null);
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (cert) => {
    setEditingCert(cert);
    setFormData({
      certificate_owner: cert.certificate_owner,
      program_title: cert.program_title,
      certificate_code: cert.certificate_code,
      publish_date: cert.publish_date || new Date().toISOString().split('T')[0]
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
      formDataObj.append('sertificate_owner', formData.certificate_owner);
      formDataObj.append('title', formData.program_title);
      formDataObj.append('sertificate_code', formData.certificate_code);
      formDataObj.append('tanggal', formData.publish_date);
      
      if (selectedFile) {
        formDataObj.append('sertificate_file', selectedFile);
      }

      if (editingCert) {
        await certificateAPI.update(editingCert.id, Object.fromEntries(formDataObj));
      } else {
        await certificateAPI.create(Object.fromEntries(formDataObj));
      }

      setModalOpen(false);
      await fetchCertificates();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan sertifikat');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (certId) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus sertifikat ini?')) {
      setLoading(true);
      try {
        await certificateAPI.delete(certId);
        await fetchCertificates();
      } catch (err) {
        setError(err.message || 'Gagal menghapus sertifikat');
      } finally {
        setLoading(false);
      }
    }
  };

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
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr className="text-sm">
                <th className="p-3">Nama Penerima</th>
                <th className="p-3">Program</th>
                <th className="p-3">Kode Sertifikat</th>
                <th className="p-3">Tanggal</th>
                <th className="p-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {certificates.length > 0 ? (
                certificates.map((cert) => (
                  <tr key={cert.id} className="border-b dark:border-gray-700">
                    <td className="p-3 dark:text-gray-200">{cert.certificate_owner || cert.sertificate_owner}</td>
                    <td className="p-3 dark:text-gray-200">{cert.program_title || cert.title}</td>
                    <td className="p-3 dark:text-gray-200">{cert.certificate_code || cert.sertificate_code}</td>
                    <td className="p-3 dark:text-gray-200">
                      {cert.publish_date || new Date(cert.created_at).toLocaleDateString('id-ID')}
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <button 
                        onClick={() => openEditModal(cert)}
                        disabled={loading}
                        className="text-blue-500 hover:text-blue-700 disabled:opacity-50"
                      >
                        <Download size={18}/>
                      </button>
                      {currentUser?.role === 'admin' && (
                        <button 
                          onClick={() => handleDelete(cert.id)}
                          disabled={loading}
                          className="text-red-500 hover:text-red-700 disabled:opacity-50"
                        >
                          <Trash2 size={18}/>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-3 text-center text-gray-500">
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
            <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">
              {error}
            </div>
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

export default CertificateManagement;