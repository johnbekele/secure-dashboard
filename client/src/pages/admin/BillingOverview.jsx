import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HiPlus, HiEye, HiCurrencyDollar, HiCheck } from 'react-icons/hi';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { PAYMENT_STATUS } from '../../utils/constants';

export default function BillingOverview() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [viewModal, setViewModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [stats, setStats] = useState({ total: 0, paid: 0, pending: 0 });
  const [formData, setFormData] = useState({
    patientId: '',
    items: [{ description: '', amount: '' }],
  });

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', 10);
      if (statusFilter) params.append('status', statusFilter);
      const { data } = await api.get(`/billing?${params}`);
      const list = data.invoices || data.data || [];
      setInvoices(list);
      setTotalPages(data.totalPages || 1);
      setStats({
        total: data.totalRevenue || 0,
        paid: data.paidAmount || 0,
        pending: data.pendingAmount || 0,
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load billing data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [page, statusFilter]);

  const handleFormChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleItemChange = (index, field, value) => {
    setFormData((prev) => {
      const items = [...prev.items];
      items[index] = { ...items[index], [field]: value };
      return { ...prev, items };
    });
  };

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { description: '', amount: '' }],
    }));
  };

  const removeItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await api.post('/billing', {
        patient: formData.patientId,
        items: formData.items.map((item) => ({
          description: item.description,
          amount: parseFloat(item.amount),
        })),
      });
      toast.success('Invoice created');
      setModalOpen(false);
      setFormData({ patientId: '', items: [{ description: '', amount: '' }] });
      fetchInvoices();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create invoice');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkPaid = async (invoice) => {
    try {
      await api.put(`/billing/${invoice._id}/pay`);
      toast.success('Invoice marked as paid');
      fetchInvoices();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update invoice');
    }
  };

  const columns = [
    {
      key: 'invoiceNumber',
      label: 'Invoice #',
      sortable: true,
      render: (val) => val || '-',
    },
    {
      key: 'patient',
      label: 'Patient',
      render: (val) => val ? `${val.firstName} ${val.lastName}` : 'N/A',
    },
    {
      key: 'totalAmount',
      label: 'Amount',
      sortable: true,
      render: (val) => formatCurrency(val),
    },
    {
      key: 'status',
      label: 'Status',
      render: (val) => <StatusBadge status={val} />,
    },
    {
      key: 'createdAt',
      label: 'Date',
      sortable: true,
      render: (val) => formatDate(val),
    },
  ];

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Billing Overview</h1>
          <p className="text-gray-500 text-sm mt-1">Manage invoices and billing</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <HiPlus className="w-4 h-4 mr-2" />
          Create Invoice
        </Button>
      </div>

      {/* Revenue Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Revenue', value: formatCurrency(stats.total), color: 'bg-blue-500' },
          { label: 'Paid', value: formatCurrency(stats.paid), color: 'bg-green-500' },
          { label: 'Pending', value: formatCurrency(stats.pending), color: 'bg-yellow-500' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{s.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{s.value}</p>
              </div>
              <div className={`${s.color} p-3 rounded-lg`}>
                <HiCurrencyDollar className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-3">
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">All Statuses</option>
          {Object.values(PAYMENT_STATUS).map((s) => (
            <option key={s} value={s} className="capitalize">{s}</option>
          ))}
        </select>
      </div>

      <Table
        columns={columns}
        data={invoices}
        actions={(row) => (
          <>
            <button
              onClick={() => { setSelectedInvoice(row); setViewModal(true); }}
              className="p-1.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
            >
              <HiEye className="w-4 h-4" />
            </button>
            {row.status !== 'paid' && (
              <Button size="sm" variant="secondary" onClick={() => handleMarkPaid(row)}>
                <HiCheck className="w-3 h-3 mr-1" />
                Paid
              </Button>
            )}
          </>
        )}
      />

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      {/* Create Invoice Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Invoice" size="lg">
        <form onSubmit={handleCreateInvoice}>
          <Input
            label="Patient ID"
            name="patientId"
            value={formData.patientId}
            onChange={handleFormChange}
            placeholder="Enter patient ID"
            required
          />
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Invoice Items</label>
            {formData.items.map((item, idx) => (
              <div key={idx} className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                  placeholder="Description"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
                <input
                  type="number"
                  value={item.amount}
                  onChange={(e) => handleItemChange(idx, 'amount', e.target.value)}
                  placeholder="Amount"
                  className="w-32 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
                {formData.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="px-2 text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addItem}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium mt-1"
            >
              + Add Item
            </button>
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={actionLoading}>Create Invoice</Button>
          </div>
        </form>
      </Modal>

      {/* View Invoice Modal */}
      <Modal isOpen={viewModal} onClose={() => setViewModal(false)} title="Invoice Details">
        {selectedInvoice && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500">Invoice #:</span> <span className="font-medium">{selectedInvoice.invoiceNumber || 'N/A'}</span></div>
              <div><span className="text-gray-500">Date:</span> <span className="font-medium">{formatDate(selectedInvoice.createdAt)}</span></div>
              <div><span className="text-gray-500">Patient:</span> <span className="font-medium">{selectedInvoice.patient?.firstName} {selectedInvoice.patient?.lastName}</span></div>
              <div><span className="text-gray-500">Status:</span> <StatusBadge status={selectedInvoice.status} /></div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Items</h4>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-gray-600">Description</th>
                      <th className="px-4 py-2 text-right text-gray-600">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(selectedInvoice.items || []).map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-2">{item.description}</td>
                        <td className="px-4 py-2 text-right">{formatCurrency(item.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50">
                    <tr>
                      <td className="px-4 py-2 font-semibold">Total</td>
                      <td className="px-4 py-2 text-right font-semibold">{formatCurrency(selectedInvoice.totalAmount)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
