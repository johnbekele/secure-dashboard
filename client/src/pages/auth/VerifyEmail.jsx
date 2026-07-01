import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HiCheckCircle, HiXCircle } from 'react-icons/hi';

export default function VerifyEmail() {
  const { token } = useParams();
  const [status, setStatus] = useState('loading'); // loading, success, error
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const { data } = await api.get(`/auth/verify-email/${token}`);
        setMessage(data.message || 'Your email has been verified successfully!');
        setStatus('success');
      } catch (err) {
        setMessage(err.response?.data?.message || 'Verification failed. The link may be invalid or expired.');
        setStatus('error');
      }
    };
    if (token) verifyEmail();
  }, [token]);

  if (status === 'loading') {
    return (
      <div className="text-center">
        <LoadingSpinner />
        <p className="text-gray-500 mt-4">Verifying your email...</p>
      </div>
    );
  }

  return (
    <div className="text-center">
      {status === 'success' ? (
        <>
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <HiCheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Email Verified</h2>
          <p className="text-gray-500 text-sm mb-6">{message}</p>
        </>
      ) : (
        <>
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <HiXCircle className="w-10 h-10 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Verification Failed</h2>
          <p className="text-gray-500 text-sm mb-6">{message}</p>
        </>
      )}
      <Link
        to="/login"
        className="inline-block px-6 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
      >
        Go to Login
      </Link>
    </div>
  );
}
