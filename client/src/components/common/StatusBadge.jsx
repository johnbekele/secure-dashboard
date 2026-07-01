const statusStyles = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  paid: 'bg-green-100 text-green-800',
  unpaid: 'bg-red-100 text-red-800',
  partial: 'bg-yellow-100 text-yellow-800',
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-800',
  available: 'bg-green-100 text-green-800',
  occupied: 'bg-red-100 text-red-800',
  normal: 'bg-green-100 text-green-800',
  abnormal: 'bg-red-100 text-red-800',
};

export default function StatusBadge({ status }) {
  const style = statusStyles[status?.toLowerCase()] || 'bg-gray-100 text-gray-800';

  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
        ${style}
      `}
    >
      {status}
    </span>
  );
}
