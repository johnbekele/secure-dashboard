import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { HiLockClosed, HiCheckCircle } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { validatePassword, validateConfirmPassword } from '../../utils/validators';

export default function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    const pwError = validatePassword(password);
    const cpError = validateConfirmPassword(password, confirmPassword);
    if (pwError) newErrors.password = pwError;
    if (cpError) newErrors.confirmPassword = cpError;

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      setSuccess(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <HiCheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Password Reset</h2>
        <p className="text-gray-500 text-sm mb-6">
          Your password has been reset successfully. You can now log in with your new password.
        </p>
        <Link
          to="/login"
          className="inline-block px-6 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-1">Reset password</h2>
      <p className="text-sm text-gray-500 mb-6">Enter your new password</p>

      <form onSubmit={handleSubmit}>
        <Input
          label="New Password"
          name="password"
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setErrors((prev) => ({ ...prev, password: '' }));
          }}
          placeholder="Min 8 chars, upper, lower, number"
          icon={HiLockClosed}
          error={errors.password}
          required
        />
        <Input
          label="Confirm Password"
          name="confirmPassword"
          type="password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            setErrors((prev) => ({ ...prev, confirmPassword: '' }));
          }}
          placeholder="Confirm your password"
          icon={HiLockClosed}
          error={errors.confirmPassword}
          required
        />
        <Button type="submit" className="w-full" loading={loading}>
          Reset Password
        </Button>
      </form>
    </div>
  );
}
