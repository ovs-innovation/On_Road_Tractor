'use client';

import React, { useState, useEffect } from 'react';
import { FiTrash2, FiEdit3, FiDownload, FiSearch, FiFilter, FiX } from 'react-icons/fi';
import api from '../../../utils/api';

const InsuranceManagerPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter & Pagination states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date_desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Edit Modal State
  const [selectedInsurance, setSelectedInsurance] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editStatus, setEditStatus] = useState('');

  const loadRequests = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/insurance');
      setRequests(data || []);
    } catch (err) {
      console.error('Error fetching insurance requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/insurance/${selectedInsurance._id}`, { status: editStatus });
      alert('Insurance status updated.');
      setModalOpen(false);
      loadRequests();
    } catch (err) {
      console.error(err);
      alert('Error updating status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this insurance request record?')) return;
    try {
      await api.delete(`/insurance/${id}`);
      alert('Record removed.');
      loadRequests();
    } catch (err) {
      console.error(err);
      alert('Error deleting record.');
    }
  };

  // Filter & Search Logic
  const filteredRequests = requests
    .filter((ins) => {
      const query = searchQuery.toLowerCase();
      const matchSearch =
        ins.name?.toLowerCase().includes(query) ||
        ins.email?.toLowerCase().includes(query) ||
        ins.phone?.toLowerCase().includes(query) ||
        ins.city?.toLowerCase().includes(query) ||
        ins.state?.toLowerCase().includes(query) ||
        ins.tractor?.name?.toLowerCase().includes(query);

      const matchStatus = statusFilter === 'all' || ins.status === statusFilter;

      return matchSearch && matchStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'date_asc') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'date_desc') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'value_desc') return (b.vehicleValue || 0) - (a.vehicleValue || 0);
      if (sortBy === 'value_asc') return (a.vehicleValue || 0) - (b.vehicleValue || 0);
      return 0;
    });

  // Pagination
  const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);
  const paginatedRequests = filteredRequests.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // CSV Export
  const exportToCSV = () => {
    const headers = ['Date,Customer,Phone,Email,Tractor,City,State,Vehicle Value,Status\n'];
    const rows = filteredRequests.map((ins) => {
      return [
        new Date(ins.createdAt).toLocaleDateString(),
        `"${ins.name}"`,
        `"${ins.phone}"`,
        `"${ins.email}"`,
        `"${ins.tractor?.name || 'N/A'}"`,
        `"${ins.city}"`,
        `"${ins.state}"`,
        ins.vehicleValue || '',
        `"${ins.status}"`,
      ].join(',');
    });
    const blob = new Blob([headers.concat(rows.join('\n')).join('')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Insurance_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const openEditModal = (ins) => {
    setSelectedInsurance(ins);
    setEditStatus(ins.status || 'pending');
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-dark-bg">Insurance Requests</h2>
          <p className="text-xs text-gray-400 mt-0.5">Manage customer tractor insurance applications, regional outlets, and estimated vehicle values</p>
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
            placeholder="Search by customer, model, location..."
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
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-slate-50 border px-2 py-1.5 rounded-lg focus:outline-none cursor-pointer font-semibold"
          >
            <option value="date_desc">Newest First</option>
            <option value="date_asc">Oldest First</option>
            <option value="value_desc">Vehicle Value (High to Low)</option>
            <option value="value_asc">Vehicle Value (Low to High)</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-xs text-gray-400">Loading insurance requests...</p>
      ) : (
        <div className="bg-white border border-border-light rounded-3xl overflow-hidden shadow-premium space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr>
                  <th className="admin-table-header">Date</th>
                  <th className="admin-table-header">Customer Details</th>
                  <th className="admin-table-header">Tractor Model</th>
                  <th className="admin-table-header">Regional Location</th>
                  <th className="admin-table-header">Estimated Value</th>
                  <th className="admin-table-header font-semibold text-left">Status</th>
                  <th className="admin-table-header text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRequests.map((ins) => (
                  <tr key={ins._id} className="border-b hover:bg-slate-50/50">
                    <td className="admin-table-row">{new Date(ins.createdAt).toLocaleDateString()}</td>
                    <td className="admin-table-row font-bold text-dark-bg">
                      {ins.name}
                      <div className="text-[10px] text-gray-400 font-normal mt-0.5">{ins.phone} • {ins.email}</div>
                    </td>
                    <td className="admin-table-row font-bold text-dark-bg">{ins.tractor?.name || 'General request'}</td>
                    <td className="admin-table-row font-medium text-gray-500">
                      {ins.city}, {ins.state}
                    </td>
                    <td className="admin-table-row font-extrabold text-dark-bg">
                      {ins.vehicleValue ? `₹ ${ins.vehicleValue.toLocaleString()}` : 'N/A'}
                    </td>
                    <td className="admin-table-row">
                      <span className={`px-2.5 py-1 rounded text-[9px] font-bold uppercase tracking-wider ${
                        ins.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                          : ins.status === 'cancelled'
                          ? 'bg-red-50 text-red-700 border border-red-100'
                          : 'bg-primary-orange/10 text-primary-orange'
                      }`}>
                        {ins.status}
                      </span>
                    </td>
                    <td className="admin-table-row text-right space-x-1">
                      <button
                        onClick={() => openEditModal(ins)}
                        className="p-2 border border-slate-200 rounded-lg hover:text-primary-orange hover:border-primary-orange/30 cursor-pointer"
                      >
                        <FiEdit3 size={13} />
                      </button>
                      <button
                        onClick={() => handleDelete(ins._id)}
                        className="p-2 border border-slate-200 rounded-lg hover:text-red-500 hover:border-red-200 cursor-pointer"
                      >
                        <FiTrash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
                {paginatedRequests.length === 0 && (
                  <tr>
                    <td colSpan="7" className="p-12 text-center text-gray-400 font-medium">No insurance requests found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 flex items-center justify-between border-t border-slate-50 text-xs">
              <span className="font-semibold text-gray-500">Page {currentPage} of {totalPages} ({filteredRequests.length} items)</span>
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
      {modalOpen && selectedInsurance && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-sm shadow-premium relative space-y-4">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-dark-bg cursor-pointer"
            >
              <FiX size={18} />
            </button>

            <div>
              <h3 className="font-extrabold text-base text-dark-bg">Moderate Insurance Request</h3>
              <p className="text-[10px] text-gray-400 mt-0.5">Update status log for user dashboard triggers</p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl text-xs space-y-1.5 text-gray-500">
              <p><span className="font-bold text-dark-bg">Customer:</span> {selectedInsurance.name}</p>
              <p><span className="font-bold text-dark-bg">Tractor:</span> {selectedInsurance.tractor?.name || 'General request'}</p>
              <p><span className="font-bold text-dark-bg">Coverage Region:</span> {selectedInsurance.city}, {selectedInsurance.state}</p>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Set Insurance Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full bg-slate-50 border rounded-xl px-3 py-2 focus:outline-none cursor-pointer"
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-primary-orange hover:bg-hover-orange text-white py-3 font-bold rounded-xl cursor-pointer shadow transition-colors"
              >
                Update Insurance Status
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default InsuranceManagerPage;
