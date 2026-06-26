'use client';

import type { User } from '@/types';
import { formatDate } from '@/lib/utils';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

interface UserTableProps {
  users: User[];
  onRoleChange?: (userId: string, role: string) => void;
  onSuspend?: (userId: string, isActive: boolean) => void;
}

export default function UserTable({ users, onRoleChange, onSuspend }: UserTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-100">
            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3">User</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3">Role</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3">Status</th>
            <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3">Joined</th>
            <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider pb-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {users.map((user) => (
            <tr key={user.id || user._id} className="hover:bg-gray-50/50 transition-colors">
              <td className="py-4 pr-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-sm font-semibold">
                    {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                </div>
              </td>
              <td className="py-4 pr-4">
                <Badge variant={user.role === 'admin' ? 'confirmed' : 'default'}>
                  {user.role}
                </Badge>
              </td>
              <td className="py-4 pr-4">
                <Badge variant={user.isActive ? 'confirmed' : 'cancelled'}>
                  {user.isActive ? 'Active' : 'Suspended'}
                </Badge>
              </td>
              <td className="py-4 pr-4 text-sm text-gray-500">{formatDate(user.createdAt)}</td>
              <td className="py-4 text-right">
                <div className="flex items-center justify-end gap-2">
                  {onRoleChange && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onRoleChange(user.id || user._id || '', user.role === 'admin' ? 'user' : 'admin')}
                    >
                      {user.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                    </Button>
                  )}
                  {onSuspend && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onSuspend(user.id || user._id || '', !user.isActive)}
                      className={user.isActive ? '!text-red-600 hover:!bg-red-50' : '!text-emerald-600 hover:!bg-emerald-50'}
                    >
                      {user.isActive ? 'Suspend' : 'Activate'}
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
