'use client';

import React, { useState, useEffect } from 'react';
import { FiTrash2, FiEdit3, FiDownload, FiSearch, FiFilter, FiX } from 'react-icons/fi';
import api from '../../../utils/api';

const LoansManagerPage = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter & Pagination states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date_desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Edit Modal State
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editStatus, setEditStatus] = useState('');

  const loadLoans = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/loans');
      setLoans(data || []);
    } catch (err) {
      console.error('Error fetching loans:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLoans();
  }, []);

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/loans/${selectedLoan._id}`, { status: editStatus });
      alert('Loan status updated.');
      setModalOpen(false);
      loadLoans();
    } catch (err) {
      console.error(err);
      alert('Error updating status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this loan request record?')) return;
    try {
      await api.delete(`/loans/${id}`);
      alert('Record removed.');
      loadLoans();
    } catch (err) {
      console.error(err);
      alert('Error deleting record.');
    }
  };

  // Filter & Search Logic
  const filteredLoans = loans
    .filter((l) => {
      const query = searchQuery.toLowerCase();
      const matchSearch =
        l.name?.toLowerCase().includes(query) ||
        l.email?.toLowerCase().includes(query) ||
        l.phone?.toLowerCase().includes(query) ||
        l.bank?.toLowerCase().includes(query) ||
        l.tractor?.name?.toLowerCase().includes(query);

      const matchStatus = statusFilter === 'all' || l.status === statusFilter;

      return matchSearch && matchStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'date_asc') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'date_desc') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'amount_desc') return b.loanAmount - a.loanAmount;
      if (sortBy === 'amount_asc') return a.loanAmount - b.loanAmount;
      return 0;
    });

  // Pagination
  const totalPages = Math.ceil(filteredLoans.length / itemsPerPage);
  const paginatedLoans = filteredLoans.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // CSV Export
  const exportToCSV = () => {
    const headers = ['Date,Customer,Phone,Email,Tractor,Bank,Loan Amount,Down Payment,EMI Preference,Status\n'];
    const rows = filteredLoans.map((l) => {
      return [
        new Date(l.createdAt).toLocaleDateString(),
        `"${l.name}"`,
        `"${l.phone}"`,
        `"${l.email}"`,
        `"${l.tractor?.name || 'N/A'}"`,
        `"${l.bank}"`,
        l.loanAmount,
        l.downPayment,
        `"${l.emiPreference}"`,
        `"${l.status}"`,
      ].join(',');
    });
    const blob = new Blob([headers.concat(rows.join('\n')).join('')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Loans_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const openEditModal = (l) => {
    setSelectedLoan(l);
    setEditStatus(l.status || 'pending');
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-dark-bg">Loan Applications</h2>
          <p className="text-xs text-gray-400 mt-0.5">Manage customer finance leads, configured bank loans, down payments, and EMI preferences</p>
        </div>
        <button
          onClick={exportToCSV}
          className="bg-primary-orange hover:bg-hover-orange text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
        >
          <FiDownload /> Export CSV
        </button>
      </div>

      {/* Filter panel */}
      <div className="bg-white border border-border-light p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm text-xs">
        <div className="flex items-center gap-2 w-full md:w-auto bg-slate-50 border px-3 py-2 rounded-xl">
          <FiSearch className="text-gray-400" />
          <input
            type="text"
            placeholder="Search by customer, bank, model..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            className="bg-transparent focus:outline-none w-full md:w-64 font-semibold"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <div className="flex items-center gap-1.5">
            <FiFilter className="text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="bg-slate-50 border px-2 py-1.5 rounded-lg focus:outline-none cursor-pointer font-semibold"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-slate-50 border px-2 py-1.5 rounded-lg focus:outline-none cursor-pointer font-semibold"
          >
            <option value="date_desc">Newest First</option>
            <option value="date_asc">Oldest First</option>
            <option value="amount_desc">Amount (High to Low)</option>
            <option value="amount_asc">Amount (Low to High)</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-xs text-gray-400">Loading loan applications...</p>
      ) : (
        <div className="bg-white border border-border-light rounded-3xl overflow-hidden shadow-premium space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr>
                  <th className="admin-table-header">Date</th>
                  <th className="admin-table-header">Customer Details</th>
                  <th className="admin-table-header">Tractor Model</th>
                  <th className="admin-table-header">Financial Details</th>
                  <th className="admin-table-header">Preference</th>
                  <th className="admin-table-header">Status</th>
                  <th className="admin-table-header text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedLoans.map((l) => (
                  <tr key={l._id} className="border-b hover:bg-slate-50/50">
                    <td className="admin-table-row">{new Date(l.createdAt).toLocaleDateString()}</td>
                    <td className="admin-table-row font-bold text-dark-bg">
                      {l.name}
                      <div className="text-[10px] text-gray-400 font-normal mt-0.5">{l.phone} • {l.email}</div>
                    </td>
                    <td className="admin-table-row font-bold text-dark-bg">{l.tractor?.name || 'General request'}</td>
                    <td className="admin-table-row">
                      <div className="font-semibold text-dark-bg">Amt: ₹ {l.loanAmount?.toLocaleString()}</div>
                      <div className="text-[10px] text-gray-400">Down Pay: ₹ {l.downPayment?.toLocaleString()}</div>
                    </td>
                    <td className="admin-table-row font-medium text-gray-500">
                      Bank: {l.bank}
                      <div className="text-[10px] mt-0.5 text-gray-400">Period: {l.emiPreference}</div>
                    </td>
                    <td className="admin-table-row">
                      <span className={`px-2.5 py-1 rounded text-[9px] font-bold uppercase tracking-wider ${
                        l.status === 'approved'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                          : l.status === 'rejected'
                          ? 'bg-red-50 text-red-700 border border-red-100'
                          : 'bg-primary-orange/10 text-primary-orange'
                      }`}>
                        {l.status}
                      </span>
                    </td>
                    <td className="admin-table-row text-right space-x-1">
                      <button
                        onClick={() => openEditModal(l)}
                        className="p-2 border border-slate-200 rounded-lg hover:text-primary-orange hover:border-primary-orange/30 cursor-pointer"
                      >
                        <FiEdit3 size={13} />
                      </button>
                      <button
                        onClick={() => handleDelete(l._id)}
                        className="p-2 border border-slate-200 rounded-lg hover:text-red-500 hover:border-red-200 cursor-pointer"
                      >
                        <FiTrash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
                {paginatedLoans.length === 0 && (
                  <tr>
                    <td colSpan="7" className="p-12 text-center text-gray-400 font-medium">No loan applications found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 flex items-center justify-between border-t border-slate-50 text-xs">
              <span className="font-semibold text-gray-500">Page {currentPage} of {totalPages} ({filteredLoans.length} items)</span>
              <div className="flex gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 border rounded-lg bg-slate-50 disabled:opacity-40 font-bold cursor-pointer"
                >
                  Prev
                </button>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 border rounded-lg bg-slate-50 disabled:opacity-40 font-bold cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Edit Modal Popup */}
      {modalOpen && selectedLoan && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-sm shadow-premium relative space-y-4">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-dark-bg cursor-pointer"
            >
              <FiX size={18} />
            </button>

            <div>
              <h3 className="font-extrabold text-base text-dark-bg">Moderate Finance Application</h3>
              <p className="text-[10px] text-gray-400 mt-0.5">Update status log for user dashboard triggers</p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl text-xs space-y-1.5 text-gray-500">
              <p><span className="font-bold text-dark-bg">Customer:</span> {selectedLoan.name}</p>
              <p><span className="font-bold text-dark-bg">Tractor:</span> {selectedLoan.tractor?.name || 'General request'}</p>
              <p><span className="font-bold text-dark-bg">Loan Amount:</span> ₹ {selectedLoan.loanAmount?.toLocaleString()}</p>
              <p><span className="font-bold text-dark-bg">Bank Partner:</span> {selectedLoan.bank}</p>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Set Application Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full bg-slate-50 border rounded-xl px-3 py-2 focus:outline-none cursor-pointer"
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-primary-orange hover:bg-hover-orange text-white py-3 font-bold rounded-xl cursor-pointer shadow transition-colors"
              >
                Update Loan Status
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default LoansManagerPage;
