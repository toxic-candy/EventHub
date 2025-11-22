'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/FormElements';
import { FiMail, FiClock, FiAlertCircle, FiArrowLeft } from 'react-icons/fi';
import Link from 'next/link';

export default function AuditLogPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [auditLog, setAuditLog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
    if (session?.user) {
      fetchAuditLog();
    }
  }, [session, status, router]);

  const fetchAuditLog = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/profile/audit-log?userId=${session.user.id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch audit log');
      }

      setAuditLog(data.auditLog || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-4"
          >
            <FiArrowLeft className="w-4 h-4" />
            Back to Profile
          </Link>
          <h1 className="text-4xl font-bold text-white mb-2">Email Change History</h1>
          <p className="text-gray-400">View all email address changes for security and account recovery</p>
        </div>

        {/* Error Message */}
        {error && (
          <Card className="p-4 mb-6 bg-red-500/10 border-red-500">
            <div className="flex items-center gap-3">
              <FiAlertCircle className="w-5 h-5 text-red-500" />
              <p className="text-red-400">{error}</p>
            </div>
          </Card>
        )}

        {/* Info Card */}
        <Card className="p-4 mb-6 bg-blue-500/10 border-blue-500">
          <div className="flex items-start gap-3">
            <FiAlertCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <div className="text-sm text-gray-300">
              <p className="font-semibold text-blue-400 mb-1">About Email Audit Log</p>
              <p>
                <p className="text-gray-400 mt-2">
                This log is automatically maintained for security purposes.
                It helps track all email address changes on your account.
              </p>
              </p>
            </div>
          </div>
        </Card>

        {/* Audit Log Table */}
        <Card className="overflow-hidden">
          {auditLog.length === 0 ? (
            <div className="p-12 text-center">
              <FiMail className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Email Changes Yet</h3>
              <p className="text-gray-400">
                You haven't changed your email address. When you do, it will be logged here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-800 border-b border-gray-700">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                      #
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                      Old Email
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                      New Email
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                      Changed At
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {auditLog.map((log, index) => (
                    <tr key={log.audit_id} className="hover:bg-gray-800/50 transition">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <FiMail className="w-4 h-4 text-red-400" />
                          <span className="text-sm text-gray-300">{log.old_email}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <FiMail className="w-4 h-4 text-green-400" />
                          <span className="text-sm text-gray-300">{log.new_email}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <FiClock className="w-4 h-4 text-blue-400" />
                          <span className="text-sm text-gray-400">
                            {new Date(log.changed_at).toLocaleString('en-IN', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit'
                            })}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Statistics */}
        {auditLog.length > 0 && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-6">
              <p className="text-gray-400 text-sm mb-1">Total Email Changes</p>
              <p className="text-3xl font-bold text-white">{auditLog.length}</p>
            </Card>
            <Card className="p-6">
              <p className="text-gray-400 text-sm mb-1">Last Changed</p>
              <p className="text-lg font-semibold text-white">
                {new Date(auditLog[0].changed_at).toLocaleDateString('en-IN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </Card>
          </div>
        )}

        {/* Current Email Info */}
        <Card className="p-6 mt-6 bg-gray-800/50">
          <h3 className="text-lg font-semibold text-white mb-3">Current Email Address</h3>
          <div className="flex items-center gap-2">
            <FiMail className="w-5 h-5 text-blue-400" />
            <span className="text-gray-300">{session?.user?.email}</span>
          </div>
          <p className="text-sm text-gray-400 mt-3">
            To change your email address, go to{' '}
            <Link href="/profile/edit" className="text-blue-400 hover:underline">
              Edit Profile
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
