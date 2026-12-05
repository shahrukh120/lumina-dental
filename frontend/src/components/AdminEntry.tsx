import React, { useEffect } from 'react';
import AdminLogin from './AdminLogin';
import { isAdminSessionValid } from '../utils/adminSession';

// Bookmarkable admin entry point: maxodent.co.in/admin
// - Already signed in  → straight to the dashboard
// - Not signed in      → login card
const AdminEntry: React.FC = () => {
  const signedIn = isAdminSessionValid();

  useEffect(() => {
    document.title = 'Admin · MaxoDent';
    if (signedIn) window.location.replace('/admin-dashboard');
  }, [signedIn]);

  if (signedIn) return null;

  return (
    <div className="min-h-screen bg-linear-to-br from-indigo-950 via-indigo-900 to-indigo-700">
      <AdminLogin isOpen onClose={() => (window.location.href = '/')} />
    </div>
  );
};

export default AdminEntry;
