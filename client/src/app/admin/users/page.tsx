'use client';

import { useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api-client';
import { useToast } from '@/components/ui/Toast';
import type { User, PaginatedResponse } from '@/types';
import UserTable from '@/components/admin/UserTable';
import SearchBar from '@/components/rooms/SearchBar';
import Skeleton from '@/components/ui/Skeleton';

export default function AdminUsersPage() {
  const { addToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string | number | boolean | undefined> = { limit: 50 };
      if (search) params.search = search;
      const res = await api.get<User[]>('/api/admin/users', { params }) as PaginatedResponse<User>;
      if (res.success) setUsers(res.data || []);
    } catch { /* ignore */ } finally { setIsLoading(false); }
  }, [search]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleRoleChange = async (userId: string, role: string) => {
    const res = await api.put(`/api/admin/users/${userId}/role`, { role });
    if (res.success) {
      addToast('success', 'Role Updated');
      fetchUsers();
    } else {
      addToast('error', 'Update Failed', res.message);
    }
  };

  const handleSuspend = async (userId: string, isActive: boolean) => {
    const res = await api.put(`/api/admin/users/${userId}/suspend`, { isActive });
    if (res.success) {
      addToast('success', isActive ? 'User Activated' : 'User Suspended');
      fetchUsers();
    } else {
      addToast('error', 'Update Failed', res.message);
    }
  };

  return (
    <div className="page-enter">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Manage Users</h1>
      <div className="mb-6 max-w-md">
        <SearchBar value={search} onChange={setSearch} placeholder="Search users..." />
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} variant="text" className="h-16 rounded-xl" />)}
          </div>
        ) : (
          <UserTable users={users} onRoleChange={handleRoleChange} onSuspend={handleSuspend} />
        )}
      </div>
    </div>
  );
}
