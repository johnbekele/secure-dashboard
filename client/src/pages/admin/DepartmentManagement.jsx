import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HiPlus, HiPencil, HiTrash } from 'react-icons/hi';

export default function DepartmentManagement() {
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    headDoctor: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [deptRes, docRes] = await Promise.all([
        api.get('/departments'),
        api.get('/admin/users?role=doctor&limit=100'),
      ]);
      setDepartments(deptRes.data.departments || deptRes.data.data || deptRes.data || []);
      setDoctors(docRes.data.users || docRes.data.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load departments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setSelectedDept(null);
    setFormData({ name: '', description: '', headDoctor: '' });
    setModalOpen(true);
  };

  const openEditModal = (dept) => {
    setSelectedDept(dept);
    setFormData({
      name: dept.name || '',
      description: dept.description || '',
      headDoctor: dept.headDoctor?._id || dept.headDoctor || '',
    });
    setModalOpen(true);
  };

  const handleFormChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      if (selectedDept) {
        await api.put(`/departments/${selectedDept._id}`, formData);
        toast.success('Department updated');
      } else {
        await api.post('/departments', formData);
        toast.success('Department created');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedDept) return;
    setActionLoading(true);
    try {
      await api.delete(`/departments/${selectedDept._id}`);
      toast.success('Department deleted');
      setConfirmOpen(false);
      setSelectedDept(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete department');
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    { key: 'name', label: 'Department Name', sortable: true },
    { key: 'description', label: 'Description', render: (val) => val || 'N/A' },
    {
      key: 'headDoctor',
      label: 'Head Doctor',
      render: (val) =>
        val ? `Dr. ${val.firstName || ''} ${val.lastName || ''}`.trim() : 'Not assigned',
    },
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Department Management</h1>
          <p className="text-gray-500 text-sm mt-1">Manage hospital departments</p>
        </div>
        <Button onClick={openCreateModal}>
          <HiPlus className="w-4 h-4 mr-2" />
          Add Department
        </Button>
      </div>

      <Table
        columns={columns}
        data={departments}
        actions={(row) => (
          <>
            <button
              onClick={() => openEditModal(row)}
              className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              <HiPencil className="w-4 h-4" />
            </button>
            <button
              onClick={() => { setSelectedDept(row); setConfirmOpen(true); }}
              className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <HiTrash className="w-4 h-4" />
            </button>
          </>
        )}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={selectedDept ? 'Edit Department' : 'Create Department'}
      >
        <form onSubmit={handleSubmit}>
          <Input label="Department Name" name="name" value={formData.name} onChange={handleFormChange} required />
          <Input label="Description" name="description" type="textarea" value={formData.description} onChange={handleFormChange} />
          <Input label="Head Doctor" name="headDoctor" type="select" value={formData.headDoctor} onChange={handleFormChange}>
            <option value="">Select a doctor</option>
            {doctors.map((doc) => (
              <option key={doc._id} value={doc._id}>
                Dr. {doc.firstName} {doc.lastName}
              </option>
            ))}
          </Input>
          <div className="flex justify-end gap-3 mt-4">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={actionLoading}>
              {selectedDept ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete Department"
        message={`Are you sure you want to delete "${selectedDept?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        loading={actionLoading}
      />
    </div>
  );
}
