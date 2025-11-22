'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { FiMenu, FiX, FiCalendar, FiUser, FiLogOut, FiHome, FiSettings, FiShoppingBag, FiMapPin } from 'react-icons/fi';

export default function Navbar({ user }) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (path) => pathname === path;

  return (
    <nav className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <FiCalendar className="h-8 w-8 text-blue-500" />
              <span className="text-xl font-bold text-white">EventHub</span>
            </Link>
            
            <div className="hidden md:ml-10 md:flex md:space-x-8">
              <Link
                href="/"
                className={`inline-flex items-center px-1 pt-1 text-sm font-medium ${
                  isActive('/') 
                    ? 'text-white border-b-2 border-blue-500' 
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                <FiHome className="mr-2" />
                Home
              </Link>
              <Link
                href="/events"
                className={`inline-flex items-center px-1 pt-1 text-sm font-medium ${
                  isActive('/events') 
                    ? 'text-white border-b-2 border-blue-500' 
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                <FiCalendar className="mr-2" />
                Events
              </Link>
              <Link
                href="/venues"
                className={`inline-flex items-center px-1 pt-1 text-sm font-medium ${
                  pathname.startsWith('/venues')
                    ? 'text-white border-b-2 border-blue-500' 
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                <FiMapPin className="mr-2" />
                Venues
              </Link>
              {user && (
                <Link
                  href="/orders"
                  className={`inline-flex items-center px-1 pt-1 text-sm font-medium ${
                    pathname.startsWith('/orders') 
                      ? 'text-white border-b-2 border-blue-500' 
                      : 'text-gray-300 hover:text-white'
                  }`}
                >
                  <FiShoppingBag className="mr-2" />
                  My Orders
                </Link>
              )}
              {user?.role === 'Admin' && (
                <Link
                  href="/admin"
                  className={`inline-flex items-center px-1 pt-1 text-sm font-medium ${
                    pathname.startsWith('/admin') 
                      ? 'text-white border-b-2 border-blue-500' 
                      : 'text-gray-300 hover:text-white'
                  }`}
                >
                  <FiSettings className="mr-2" />
                  Admin
                </Link>
              )}
            </div>
          </div>

          <div className="hidden md:flex md:items-center md:space-x-4">
            {user ? (
              <>
                <Link
                  href="/profile"
                  className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                >
                  <FiUser className="inline mr-2" />
                  {user.name}
                </Link>
                <Link
                  href="/api/auth/signout"
                  className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  <FiLogOut className="inline mr-2" />
                  Sign Out
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-300 hover:text-white p-2"
            >
              {isOpen ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-gray-800">
          <div className="px-2 pt-2 pb-3 space-y-1">
            <Link
              href="/"
              className={`block px-3 py-2 rounded-md text-base font-medium ${
                isActive('/') ? 'bg-gray-900 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
            >
              Home
            </Link>
            <Link
              href="/events"
              className={`block px-3 py-2 rounded-md text-base font-medium ${
                isActive('/events') ? 'bg-gray-900 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
            >
              Events
            </Link>
            <Link
              href="/venues"
              className={`block px-3 py-2 rounded-md text-base font-medium ${
                pathname.startsWith('/venues') ? 'bg-gray-900 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
            >
              Venues
            </Link>
            {user && (
              <Link
                href="/orders"
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  pathname.startsWith('/orders') ? 'bg-gray-900 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                My Orders
              </Link>
            )}
            {user?.role === 'Admin' && (
              <Link
                href="/admin"
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  pathname.startsWith('/admin') ? 'bg-gray-900 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                Admin
              </Link>
            )}
            {user ? (
              <>
                <Link
                  href="/profile"
                  className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:bg-gray-700 hover:text-white"
                >
                  Profile
                </Link>
                <Link
                  href="/api/auth/signout"
                  className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:bg-gray-700 hover:text-white"
                >
                  Sign Out
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:bg-gray-700 hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="block px-3 py-2 rounded-md text-base font-medium bg-blue-600 text-white hover:bg-blue-700"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
