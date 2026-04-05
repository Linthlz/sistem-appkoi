import React, { useState, useContext, useEffect } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import StatusBadge from '@/components/common/StatusBadge';
import { AppContext } from '@/context/AppContext';
import { PlusCircle, Edit, Trash2, Loader } from 'lucide-react';

const UserManagement = () => {
  const {
    allUsers,
    registerUser,
    updateUser,
    deleteUser,
    fetchAllUsers,
    loading
  } = useContext(AppContext);

  const [isModalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user'
  });
  const [localLoading, setLocalLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch users on mount
  useEffect(() => {
    fetchAllUsers();
  }, []);

  const handleInputChange = (e) => {
    const { id, name, value } = e.target;
    const field = id || name;
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const openAddModal = () => {
    setEditingUser(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'user'
    });
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name || '',
      email: user.email || '',
      role: user.role || 'user'
    });
    setError('');
    setModalOpen(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setError('');
    setLocalLoading(true);

    try {
      if (editingUser) {
        // Update user
        const result = await updateUser(editingUser.id, formData);
        if (!result.success) {
          setError(result.message || 'Gagal mengupdate pengguna');
          return;
        }
      } else {
        // Create new user
        if (!formData.password) {
          setError('Kata sandi wajib diisi untuk pengguna baru');
          setLocalLoading(false);
          return;
        }
        const result = await registerUser(formData);
        if (!result.success) {
          setError(result.message || 'Gagal menambah pengguna');
          return;
        }
      }

      setModalOpen(false);
      // Refresh user list
      await fetchAllUsers();
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan');
    } finally {
      setLocalLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (confirm('Apakah Anda yakin ingin menghapus pengguna ini?')) {
      setLocalLoading(true);
      try {
        const result = await deleteUser(userId);
        if (!result.success) {
          setError(result.message || 'Gagal menghapus pengguna');
        }
      } catch (err) {
        setError(err.message || 'Terjadi kesalahan');
      } finally {
        setLocalLoading(false);
      }
    }
  };

  return (
    <Card>
      <div className="p-5 border-b dark:border-gray-700 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">Manajemen Pengguna</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Kelola semua pengguna dalam sistem.
          </p>
        </div>
        <Button onClick={openAddModal} disabled={loading || localLoading}>
          <PlusCircle size={16} className="mr-2" />
          Tambah User
        </Button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center p-8">
          <Loader className="animate-spin h-8 w-8 text-primary" />
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="p-4 m-5 bg-red-100 text-red-700 rounded-md">
          {error}
        </div>
      )}

      {/* User Table */}
      {!loading && (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <tbody className="bg-white dark:bg-gray-800 divide-y">
              {allUsers && allUsers.length > 0 ? (
                allUsers.map(user => (
                  <tr key={user.id}>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <img
                          className="h-10 w-10 rounded-full"
                          src={`https://i.pravatar.cc/150?u=${user.email}`}
                          alt={user.name}
                        />
                        <div className="ml-4">
                          <div className="font-medium">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">{user.role}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={user.status || 'Active'} />
                    </td>
                    <td className="px-6 py-4">
                      {user.created_at ? new Date(user.created_at).toLocaleDateString('id-ID') : user.joined}
                    </td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <button 
                        onClick={() => openEditModal(user)}
                        disabled={localLoading}
                        className="text-blue-500 hover:text-blue-700 disabled:opacity-50"
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => handleDeleteUser(user.id)}
                        disabled={localLoading}
                        className="text-red-500 hover:text-red-700 disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                    Tidak ada pengguna ditemukan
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
        title={editingUser ? 'Edit Pengguna' : 'Tambah Pengguna'}
      >
        <form onSubmit={handleSaveUser} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">
              {error}
            </div>
          )}
          <Input 
            id="name" 
            label="Nama" 
            value={formData.name} 
            onChange={handleInputChange}
            disabled={localLoading}
            required 
          />
          <Input 
            id="email" 
            label="Email" 
            type="email"
            value={formData.email} 
            onChange={handleInputChange}
            disabled={localLoading}
            required 
          />
          {!editingUser && (
            <Input 
              id="password" 
              label="Kata Sandi" 
              type="password"
              value={formData.password} 
              onChange={handleInputChange}
              disabled={localLoading}
              required 
            />
          )}
          <div>
            <label className="block text-sm font-medium mb-1">Role</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
              disabled={localLoading}
              className="w-full px-3 py-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
              <option value="moderator">Moderator</option>
            </select>
          </div>
          <Button type="submit" className="w-full" disabled={localLoading}>
            {localLoading ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </form>
      </Modal>
    </Card>
  );
};

export default UserManagement;
