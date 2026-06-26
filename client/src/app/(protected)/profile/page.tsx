'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/Toast';
import { api } from '@/lib/api-client';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

export default function ProfilePage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNew, setConfirmNew] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await api.put('/api/users/profile', { name, email, phone });
    if (res.success) {
      addToast('success', 'Profile Updated');
    } else {
      addToast('error', 'Update Failed', res.message);
    }
    setSaving(false);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmNew) {
      addToast('error', 'Passwords do not match');
      return;
    }
    setChangingPw(true);
    const res = await api.put('/api/users/password', { currentPassword, newPassword });
    if (res.success) {
      addToast('success', 'Password Changed');
      setCurrentPassword(''); setNewPassword(''); setConfirmNew('');
    } else {
      addToast('error', 'Change Failed', res.message);
    }
    setChangingPw(false);
  };

  return (
    <div className="page-enter space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Profile</h1>

      {/* Profile Form */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Personal Information</h2>
        <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-lg">
          <Input label="Full Name" value={name} onChange={e => setName(e.target.value)} />
          <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
          <Input label="Phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="Optional" />
          <Button type="submit" loading={saving}>Save Changes</Button>
        </form>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Change Password</h2>
        <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
          <Input label="Current Password" type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} />
          <Input label="New Password" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
          <Input label="Confirm New Password" type="password" value={confirmNew} onChange={e => setConfirmNew(e.target.value)} />
          <Button type="submit" loading={changingPw}>Update Password</Button>
        </form>
      </div>
    </div>
  );
}
