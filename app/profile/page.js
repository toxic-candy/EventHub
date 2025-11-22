import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { getCustomerStats, getUserLifetimeSpending } from '@/lib/dbFunctions';
import { Card } from '@/components/ui/FormElements';
import { FiUser, FiShoppingBag, FiDollarSign, FiCalendar, FiMail, FiTrendingUp } from 'react-icons/fi';
import Link from 'next/link';

export default async function ProfilePage() {
  const session = await auth();

  if (!session || !session.user) {
    redirect('/login');
  }

  let customerStats = null;
  let lifetimeSpending = 0;
  
  try {
    customerStats = await getCustomerStats(session.user.id);
  } catch (error) {
    console.log('Customer stats function not available:', error.message);
  }

  try {
    lifetimeSpending = await getUserLifetimeSpending(session.user.id);
  } catch (error) {
    console.log('Lifetime spending function not available:', error.message);
  }

  return (
    <div className="min-h-screen bg-gray-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">My Profile</h1>
          <p className="text-gray-400">Your account information and statistics</p>
        </div>

        {/* Profile Info */}
        <Card className="p-8 mb-6">
          <div className="flex items-start gap-6">
            <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
              <FiUser className="w-10 h-10 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-white mb-2">
                {customerStats?.name || session.user.name}
              </h2>
              <p className="text-gray-400 mb-4">{customerStats?.email || session.user.email}</p>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <FiCalendar className="w-4 h-4" />
                  <span>
                    Member since {
                      customerStats?.registration_date 
                        ? new Date(customerStats.registration_date).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })
                        : 'N/A'
                    }
                  </span>
                </div>
                <Link
                  href="/profile/audit-log"
                  className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition"
                >
                  <FiMail className="w-4 h-4" />
                  <span>View Email History</span>
                </Link>
              </div>
            </div>
          </div>
        </Card>        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          {/* Lifetime Spending - Featured Card */}
          <Card className="p-6 md:col-span-2 bg-gradient-to-br from-green-600/20 to-blue-600/20 border-green-500">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <FiTrendingUp className="w-6 h-6 text-green-400" />
                  <p className="text-green-400 text-sm font-semibold uppercase tracking-wide">
                    Total Lifetime Spending
                  </p>
                </div>
                <p className="text-5xl font-bold text-white mb-2">
                  ₹{lifetimeSpending.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-gray-400 text-sm">
                  Your complete purchase history at a glance
                </p>
              </div>
              <FiDollarSign className="w-12 h-12 text-green-500/30" />
            </div>
            <div className="pt-4 border-t border-gray-700">
              <div className="text-center py-2 text-gray-400 text-sm">
                Total amount spent across all your orders
              </div>
            </div>
          </Card>

          {customerStats && (
            <>
              <Card className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <FiShoppingBag className="w-8 h-8 text-blue-500" />
                </div>
                <p className="text-gray-400 text-sm mb-1">Total Orders</p>
                <p className="text-3xl font-bold text-white">{customerStats.total_orders || 0}</p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <FiCalendar className="w-8 h-8 text-purple-500" />
                </div>
                <p className="text-gray-400 text-sm mb-1">Tickets Booked</p>
                <p className="text-3xl font-bold text-white">{customerStats.total_tickets || 0}</p>
              </Card>
            </>
          )}
        </div>

        {/* Last Order */}
        {customerStats?.last_order_date && (
          <Card className="p-6 mb-6">
            <h3 className="text-lg font-semibold text-white mb-2">Last Order</h3>
            <p className="text-gray-400">
              {new Date(customerStats.last_order_date).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </Card>
        )}

        {/* Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/profile/edit"
            className="bg-green-600 hover:bg-green-700 text-white rounded-lg py-3 px-6 text-center font-semibold transition"
          >
            Edit Profile
          </Link>
          <Link
            href="/orders"
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-3 px-6 text-center font-semibold transition"
          >
            View My Orders
          </Link>
          <Link
            href="/events"
            className="bg-gray-700 hover:bg-gray-600 text-white rounded-lg py-3 px-6 text-center font-semibold transition"
          >
            Browse Events
          </Link>
        </div>

        {/* Info */}
        <Card className="p-4 mt-6 bg-blue-500/10 border-blue-500">
          <p className="text-sm text-gray-300">
            <span className="text-blue-400 font-semibold">Note:</span> Your statistics are updated in real-time based on your booking activity and transaction history.
          </p>
        </Card>
      </div>
    </div>
  );
}
