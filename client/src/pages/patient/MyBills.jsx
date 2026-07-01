import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import Table from '../../components/common/Table';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HiEye } from 'react-icons/hi';
import { formatDate, formatCurrency } from '../../utils/formatters';

export default function MyBills() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [viewModal, setViewModal] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);

  useEffect(() => {
    const fetchBills = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.append('page', page);
        params.append('limit', 10);
        const { data } = await api.get(`/patient/bills?${params}`);
        setBills(data.bills || data.invoices || data.data || []);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load bills');
      } finally {
        setLoading(false);
      }
    };
    fetchBills();
  }, [page]);

  const columns = [
    {
      key: 'invoiceNumber',
      label: 'Invoice #',
      render: (val) => val || '-',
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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Bills</h1>
        <p className="text-gray-500 text-sm mt-1">View your invoices and payment status</p>
      </div>

      <Table
        columns={columns}
        data={bills}
        actions={(row) => (
          <button
            onClick={() => {
              setSelectedBill(row);
              setViewModal(true);
            }}
            className="p-1.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
            title="View Details"
          >
            <HiEye className="w-4 h-4" />
          </button>
        )}
      />

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      <Modal isOpen={viewModal} onClose={() => setViewModal(false)} title="Invoice Details">
        {selectedBill && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-500">Invoice #:</span>{' '}
                <span className="font-medium">{selectedBill.invoiceNumber || 'N/A'}</span>
              </div>
              <div>
                <span className="text-gray-500">Date:</span>{' '}
                <span className="font-medium">{formatDate(selectedBill.createdAt)}</span>
              </div>
              <div>
                <span className="text-gray-500">Status:</span>{' '}
                <StatusBadge status={selectedBill.status} />
              </div>
              <div>
                <span className="text-gray-500">Total:</span>{' '}
                <span className="font-semibold text-primary-600">
                  {formatCurrency(selectedBill.totalAmount)}
                </span>
              </div>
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
                    {(selectedBill.items || []).map((item, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-2">{item.description}</td>
                        <td className="px-4 py-2 text-right">{formatCurrency(item.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50">
                    <tr>
                      <td className="px-4 py-2 font-semibold">Total</td>
                      <td className="px-4 py-2 text-right font-semibold">
                        {formatCurrency(selectedBill.totalAmount)}
                      </td>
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
