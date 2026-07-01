import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HiPlus, HiPencil } from 'react-icons/hi';
import { FaBed } from 'react-icons/fa';
import { WARD_TYPES } from '../../utils/constants';

export default function BedWardManagement() {
  const [beds, setBeds] = useState([]);
  const [stats, setStats] = useState({ total: 0, available: 0, occupied: 0 });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [assignModal, setAssignModal] = useState(false);
  const [selectedBed, setSelectedBed] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [wardFilter, setWardFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [formData, setFormData] = useState({
    wardName: '',
    wardType: 'general',
    bedNumber: '',
    floor: '',
    dailyRate: '',
  });
  const [patientId, setPatientId] = useState('');

  const fetchBeds = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (wardFilter) params.append('wardType', wardFilter);
      if (statusFilter) params.append('status', statusFilter);
      const { data } = await api.get(`/beds?${params}`);
      const bedList = data.beds || data.data || data || [];
      setBeds(bedList);
      const total = bedList.length;
      const available = bedList.filter((b) => b.status === 'available').length;
      setStats({ total, available, occupied: total - available });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load beds');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBeds();
  }, [wardFilter, statusFilter]);

  const handleFormChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const openCreateModal = () => {
    setSelectedBed(null);
    setFormData({ wardName: '', wardType: 'general', bedNumber: '', floor: '', dailyRate: '' });
    setModalOpen(true);
  };

  const openEditModal = (bed) => {
    setSelectedBed(bed);
    setFormData({
      wardName: bed.wardName || '',
      wardType: bed.wardType || 'general',
      bedNumber: bed.bedNumber || '',
      floor: bed.floor || '',
      dailyRate: bed.dailyRate || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      if (selectedBed) {
        await api.put(`/beds/${selectedBed._id}`, formData);
        toast.success('Bed updated');
      } else {
        await api.post('/beds', formData);
        toast.success('Bed created');
      }
      setModalOpen(false);
      fetchBeds();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!selectedBed || !patientId) return;
    setActionLoading(true);
    try {
      await api.post(`/beds/${selectedBed._id}/assign`, { patientId });
      toast.success('Patient assigned to bed');
      setAssignModal(false);
      setPatientId('');
      fetchBeds();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to assign patient');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDischarge = async (bed) => {
    try {
      await api.post(`/beds/${bed._id}/discharge`);
      toast.success('Patient discharged');
      fetchBeds();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to discharge patient');
    }
  };

  const columns = [
    { key: 'bedNumber', label: 'Bed #', sortable: true },
    { key: 'wardName', label: 'Ward', sortable: true },
    {
      key: 'wardType',
      label: 'Type',
      render: (val) => <span className="capitalize">{val}</span>,
    },
    { key: 'floor', label: 'Floor' },
    {
      key: 'status',
      label: 'Status',
      render: (val) => <StatusBadge status={val || 'available'} />,
    },
    {
      key: 'patient',
      label: 'Patient',
      render: (val) => val ? `${val.firstName} ${val.lastName}` : '-',
    },
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Beds & Wards Management</h1>
        <p className="text-gray-500 text-sm mt-1">Manage hospital beds and wards</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Beds', value: stats.total, color: 'bg-blue-500' },
          { label: 'Available', value: stats.available, color: 'bg-green-500' },
          { label: 'Occupied', value: stats.occupied, color: 'bg-red-500' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{s.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{s.value}</p>
              </div>
              <div className={`${s.color} p-3 rounded-lg`}>
                <FaBed className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex gap-3">
          <select
            value={wardFilter}
            onChange={(e) => setWardFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Types</option>
            {Object.values(WARD_TYPES).map((t) => (
              <option key={t} value={t} className="capitalize">{t}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="">All Statuses</option>
            <option value="available">Available</option>
            <option value="occupied">Occupied</option>
          </select>
        </div>
        <Button onClick={openCreateModal}>
          <HiPlus className="w-4 h-4 mr-2" />
          Add Bed
        </Button>
      </div>

      <Table
        columns={columns}
        data={beds}
        actions={(row) => (
          <>
            <button
              onClick={() => openEditModal(row)}
              className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Edit"
            >
              <HiPencil className="w-4 h-4" />
            </button>
            {row.status === 'available' ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => { setSelectedBed(row); setAssignModal(true); }}
              >
                Assign
              </Button>
            ) : (
              <Button size="sm" variant="danger" onClick={() => handleDischarge(row)}>
                Discharge
              </Button>
            )}
          </>
        )}
      />

      {/* Create/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={selectedBed ? 'Edit Bed' : 'Add Bed'}
      >
        <form onSubmit={handleSubmit}>
          <Input label="Ward Name" name="wardName" value={formData.wardName} onChange={handleFormChange} required />
          <Input label="Ward Type" name="wardType" type="select" value={formData.wardType} onChange={handleFormChange} required>
            {Object.values(WARD_TYPES).map((t) => (
              <option key={t} value={t} className="capitalize">{t}</option>
            ))}
          </Input>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Bed Number" name="bedNumber" value={formData.bedNumber} onChange={handleFormChange} required />
            <Input label="Floor" name="floor" value={formData.floor} onChange={handleFormChange} />
          </div>
          <Input label="Daily Rate ($)" name="dailyRate" type="number" value={formData.dailyRate} onChange={handleFormChange} />
          <div className="flex justify-end gap-3 mt-4">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={actionLoading}>{selectedBed ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      {/* Assign Patient Modal */}
      <Modal isOpen={assignModal} onClose={() => setAssignModal(false)} title="Assign Patient" size="sm">
        <form onSubmit={handleAssign}>
          <Input
            label="Patient ID"
            name="patientId"
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            placeholder="Enter patient ID"
            required
          />
          <div className="flex justify-end gap-3 mt-4">
            <Button variant="outline" onClick={() => setAssignModal(false)}>Cancel</Button>
            <Button type="submit" loading={actionLoading}>Assign</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
