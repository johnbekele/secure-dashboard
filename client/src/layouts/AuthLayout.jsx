import { Outlet } from 'react-router-dom';
import { FaHospitalAlt } from 'react-icons/fa';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 via-primary-700 to-teal-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-lg mb-4">
            <FaHospitalAlt className="w-8 h-8 text-primary-600" />
          </div>
          <h1 className="text-2xl font-bold text-white">MediCare HMS</h1>
          <p className="text-primary-200 text-sm mt-1">Hospital Management System</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 animate-fade-in">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
