import React, { useState, useContext, useEffect } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import StatusBadge from '@/components/common/StatusBadge';
import { AppContext } from '@/context/AppContext';
import { PlusCircle, Edit, Trash2, Loader } from 'lucide-react';
import { userAPI } from '@/services/api';

const UserManagement = () => {
  const { allUsers, fetchAllUsers, loading } = useContext(AppContext);

  const [isModalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  // Create fields: name, email, password
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  // Update field: hanya profile_avatar (file)
  const [selectedAvatar, setSelectedAvatar] = useState(null);

  const [localLoading, setLocalLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { fetchAllUsers(); }, []);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const openAddModal = () => {
    setEditingUser(null);
    setFormData({ name: '', email: '', password: '' });
    setSelectedAvatar(null);
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setFormData({ name: '', email: '', password: '' });
    setSelectedAvatar(null);
    setError('');
    setModalOpen(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setError('');

    if (!editingUser && formData.password.length < 10) {
      setError('Kata sandi minimal 10 karakter.');
      return;
    }

    setLocalLoading(true);
    try {
      if (editingUser) {
        // Update: PATCH /users/{public_id} — field: profile_avatar (FormData)
        const fd = new FormData();
        fd.append('_method', 'PATCH');
        if (selectedAvatar) fd.append('profile_avatar', selectedAvatar);

        const identifier = editingUser.public_id || editingUser.id;
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/users/${identifier}`,
          {
            method: 'POST',
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}`, Accept: 'application/json' },
            body: fd,
          }
        );
        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.message || `Error ${response.status}`);
        }
      } else {
        // Create: POST /users — field: name, email, password (JSON)
        await userAPI.create({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        });
      }

      setModalOpen(false);
      await fetchAllUsers();
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan');
    } finally {
      setLocalLoading(false);
    }
  };

  const handleDeleteUser = async (user) => {
    if (!confirm(`Hapus pengguna "${user.name}"?`)) return;
    setLocalLoading(true);
    setError('');
    try {
      const identifier = user.public_id || user.id;
      await userAPI.delete(identifier);
      await fetchAllUsers();
    } catch (err) {
      setError(err.message || 'Gagal menghapus pengguna');
    } finally {
      setLocalLoading(false);
    }
  };

  const isLoading = loading || localLoading;

  return (
    <Card>
      <div className="p-5 border-b dark:border-gray-700 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">Manajemen Pengguna</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Kelola semua pengguna dalam sistem.</p>
        </div>
        <Button onClick={openAddModal} disabled={isLoading}>
          <PlusCircle size={16} className="mr-2" />Tambah User
        </Button>
      </div>

      {error && <div className="p-4 m-5 bg-red-100 text-red-700 rounded-md">{error}</div>}

      {isLoading && (
        <div className="flex justify-center items-center p-8">
          <Loader className="animate-spin h-8 w-8 text-primary" />
        </div>
      )}

      {!isLoading && (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr className="text-xs font-medium uppercase">
                <th className="px-6 py-3 text-left">Pengguna</th>
                <th className="px-6 py-3 text-left">Role</th>
                <th className="px-6 py-3 text-left">Status</th>
                <th className="px-6 py-3 text-left">Bergabung</th>
                <th className="px-6 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {allUsers && allUsers.length > 0 ? allUsers.map(user => (
                <tr key={user.public_id || user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <img
                        className="h-10 w-10 rounded-full object-cover"
                        src={
                          user.profile_avatar
                            ? `https://api.apkoi.web.id/storage/user/${user.profile_avatar}`
                            : `https://i.pravatar.cc/150?u=${user.email}`
                        }
                        alt={user.name}
                      />
                      <div className="ml-4">
                        <div className="font-medium dark:text-white">{user.name}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm dark:text-gray-300">
                    {/* roles adalah array of objects dari backend */}
                    {user.roles?.[0]?.name || user.role || '-'}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={user.status || 'Active'} />
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                    {user.created_at ? new Date(user.created_at).toLocaleDateString('id-ID') : '-'}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button onClick={() => openEditModal(user)} disabled={isLoading}
                      className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-500 disabled:opacity-50 transition-colors">
                      <Edit size={16} />
                    </button>
                    <button onClick={() => handleDeleteUser(user)} disabled={isLoading}
                      className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500 disabled:opacity-50 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                    Tidak ada pengguna ditemukan
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Tambah */}
      {!editingUser && (
        <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)} title="Tambah Pengguna Baru">
          <form onSubmit={handleSaveUser} className="space-y-4">
            {error && <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">{error}</div>}

            <Input id="name" label="Nama Lengkap" value={formData.name}
              onChange={handleInputChange} disabled={isLoading} required />

            <Input id="email" label="Email" type="email" value={formData.email}
              onChange={handleInputChange} disabled={isLoading} required />

            <div>
              <Input id="password" label="Kata Sandi" type="password" value={formData.password}
                onChange={handleInputChange} disabled={isLoading} required
                placeholder="Minimal 10 karakter" />
              {formData.password.length > 0 && formData.password.length < 10 && (
                <p className="text-xs text-red-500 mt-1">
                  {formData.password.length}/10 karakter minimum
                </p>
              )}
            </div>

            <div className="flex justify-end pt-4 space-x-2">
              <Button type="button" onClick={() => setModalOpen(false)} disabled={isLoading}>Batal</Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal Edit — hanya avatar */}
      {editingUser && (
        <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)}
          title={`Ganti Foto — ${editingUser.name}`}>
          <form onSubmit={handleSaveUser} className="space-y-4">
            {error && <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">{error}</div>}

            {/* Preview avatar saat ini */}
            <div className="flex items-center gap-4">
              <img
                src={
                  editingUser.profile_avatar
                    ? `https://api.apkoi.web.id/storage/user/${editingUser.profile_avatar}`
                    : `https://i.pravatar.cc/150?u=${editingUser.email}`
                }
                className="h-16 w-16 rounded-full object-cover border"
                alt={editingUser.name}
              />
              <div>
                <p className="font-medium dark:text-white">{editingUser.name}</p>
                <p className="text-sm text-gray-500">{editingUser.email}</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Upload Foto Profil Baru
              </label>
              <input type="file" accept="image/*" disabled={isLoading}
                onChange={(e) => setSelectedAvatar(e.target.files?.[0] || null)}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-red-700 hover:file:bg-red-100"
                required />
              {selectedAvatar && (
                <p className="text-xs text-gray-500 mt-2">File: {selectedAvatar.name}</p>
              )}
            </div>

            <div className="flex justify-end pt-4 space-x-2">
              <Button type="button" onClick={() => setModalOpen(false)} disabled={isLoading}>Batal</Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </Card>
  );
};

export default UserManagement;