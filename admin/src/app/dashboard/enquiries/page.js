'use client';

import React, { useState, useEffect } from 'react';
import { FiTrash2, FiEdit3, FiDownload, FiSearch, FiFilter, FiX } from 'react-icons/fi';
import api from '../../../utils/api';

const EnquiriesManagerPage = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter & Search & Pagination states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date_desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Edit Modal State
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editStatus, setEditStatus] = useState('');
  const [editAssignedStaff, setEditAssignedStaff] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const loadEnquiries = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/enquiries');
      setEnquiries(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const handleUpdateEnquiry = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/enquiries/${selectedEnquiry._id}`, {
        status: editStatus,
        assignedStaff: editAssignedStaff,
        notes: editNotes,
      });
      alert('Enquiry updated successfully.');
      setModalOpen(false);
      loadEnquiries();
    } catch (err) {
      console.error(err);
      alert('Error updating enquiry.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this enquiry record?')) return;
    try {
      await api.delete(`/enquiries/${id}`);
      alert('Enquiry removed.');
      loadEnquiries();
    } catch (err) {
      console.error(err);
      alert('Error deleting enquiry.');
    }
  };

  // Filter & Search Logic
  const filteredEnquiries = enquiries
    .filter((enq) => {
      const query = searchQuery.toLowerCase();
      const matchSearch = 
        enq.name?.toLowerCase().includes(query) ||
        enq.email?.toLowerCase().includes(query) ||
        enq.phone?.toLowerCase().includes(query) ||
        enq.tractor?.name?.toLowerCase().includes(query) ||
        enq.city?.toLowerCase().includes(query) ||
        enq.state?.toLowerCase().includes(query);

      const matchStatus = statusFilter === 'all' || enq.status === statusFilter;
      const matchType = typeFilter === 'all' || enq.type === typeFilter;

      return matchSearch && matchStatus && matchType;
    })
    .sort((a, b) => {
      if (sortBy === 'date_asc') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'date_desc') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'status_asc') return a.status.localeCompare(b.status);
      if (sortBy === 'status_desc') return b.status.localeCompare(a.status);
      return 0;
    });

  // Pagination Logic
  const totalPages = Math.ceil(filteredEnquiries.length / itemsPerPage);
  const paginatedEnquiries = filteredEnquiries.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // CSV Export Logic
  const exportToCSV = () => {
    const headers = ['Date,Customer,Phone,Email,Tractor,Dealer,State,City,Type,Status,Assigned Staff,Notes\n'];
    const rows = filteredEnquiries.map((enq) => {
      return [
        new Date(enq.createdAt).toLocaleDateString(),
        `"${enq.name}"`,
        `"${enq.phone}"`,
        `"${enq.email}"`,
        `"${enq.tractor?.name || 'N/A'}"`,
        `"${enq.dealer?.name || 'N/A'}"`,
        `"${enq.state || ''}"`,
        `"${enq.city || ''}"`,
        `"${enq.type}"`,
        `"${enq.status}"`,
        `"${enq.assignedStaff || ''}"`,
        `"${enq.notes ? enq.notes.replace(/"/g, '""') : ''}"`,
      ].join(',');
    });
    const blob = new Blob([headers.concat(rows.join('\n')).join('')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Enquiries_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const openEditModal = (enq) => {
    setSelectedEnquiry(enq);
    setEditStatus(enq.status || 'pending');
    setEditAssignedStaff(enq.assignedStaff || '');
    setEditNotes(enq.notes || '');
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-dark-bg">Customer Enquiries</h2>
          <p className="text-xs text-gray-400 mt-0.5">Manage customer leads, pricing queries, brochure downloads, test drives and callback logs</p>
        </div>
        <button
          onClick={exportToCSV}
          className="bg-primary-orange hover:bg-hover-orange text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
        >
          <FiDownload /> Export CSV
        </button>
      </div>

      {/* Filter Section */}
      <div className="bg-white border border-border-light p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm text-xs">
        <div className="flex items-center gap-2 w-full md:w-auto bg-slate-50 border px-3 py-2 rounded-xl">
          <FiSearch className="text-gray-400" />
          <input
            type="text"
            placeholder="Search by customer, tractor, location..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            className="bg-transparent focus:outline-none w-full md:w-64 font-semibold"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
          <div className="flex items-center gap-1.5">
            <FiFilter className="text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="bg-slate-50 border px-2 py-1.5 rounded-lg focus:outline-none cursor-pointer font-semibold"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="contacted">Contacted</option>
              <option value="processing">Processing</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <select
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setCurrentPage(1); }}
            className="bg-slate-50 border px-2 py-1.5 rounded-lg focus:outline-none cursor-pointer font-semibold"
          >
            <option value="all">All Service Types</option>
            <option value="price">Best Price</option>
            <option value="callback">Callback</option>
            <option value="test_drive">Test Drive</option>
            <option value="brochure">Brochure Download</option>
            <option value="general">General Query</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-slate-50 border px-2 py-1.5 rounded-lg focus:outline-none cursor-pointer font-semibold"
          >
            <option value="date_desc">Newest First</option>
            <option value="date_asc">Oldest First</option>
            <option value="status_asc">Status Asc</option>
            <option value="status_desc">Status Desc</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-xs text-gray-400">Loading enquiries log...</p>
      ) : (
        <div className="bg-white border border-border-light rounded-3xl overflow-hidden shadow-premium space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr>
                  <th className="admin-table-header">Date</th>
                  <th className="admin-table-header">Customer Details</th>
                  <th className="admin-table-header">Tractor & Dealer</th>
                  <th className="admin-table-header">Location</th>
                  <th className="admin-table-header">Scope & Query</th>
                  <th className="admin-table-header">Assigned Staff</th>
                  <th className="admin-table-header text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedEnquiries.map((enq) => (
                  <tr key={enq._id} className="border-b hover:bg-slate-50/50">
                    <td className="admin-table-row">{new Date(enq.createdAt).toLocaleDateString()}</td>
                    <td className="admin-table-row font-bold text-dark-bg">
                      {enq.name}
                      <div className="text-[10px] text-gray-400 font-normal mt-0.5">{enq.phone} • {enq.email}</div>
                    </td>
                    <td className="admin-table-row">
                      <span className="font-semibold text-dark-bg">{enq.tractor?.name || 'N/A'}</span>
                      <div className="text-[10px] text-gray-400 mt-0.5">Dealer: {enq.dealer?.name || 'N/A'}</div>
                    </td>
                    <td className="admin-table-row font-medium text-gray-500">
                      {enq.city || 'N/A'}, {enq.state || 'N/A'}
                    </td>
                    <td className="admin-table-row">
                      <div className="mb-1">
                        <span className="font-bold text-[9px] uppercase tracking-wider text-primary-orange bg-primary-orange/5 px-2 py-0.5 rounded border border-primary-orange/15">
                          {enq.type}
                        </span>
                        <span className={`ml-2 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                          enq.status === 'completed' || enq.status === 'closed'
                            ? 'bg-gray-100 text-gray-600'
                            : enq.status === 'contacted' || enq.status === 'processing'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-primary-orange/10 text-primary-orange'
                        }`}>
                          {enq.status}
                        </span>
                      </div>
                      <div className="text-gray-400 max-w-[240px] truncate">"{enq.query}"</div>
                    </td>
                    <td className="admin-table-row font-semibold text-dark-bg">{enq.assignedStaff || 'Unassigned'}</td>
                    <td className="admin-table-row text-right space-x-1">
                      <button
                        onClick={() => openEditModal(enq)}
                        className="p-2 border border-slate-200 rounded-lg hover:text-primary-orange hover:border-primary-orange/30 cursor-pointer"
                      >
                        <FiEdit3 size={13} />
                      </button>
                      <button
                        onClick={() => handleDelete(enq._id)}
                        className="p-2 border border-slate-200 rounded-lg hover:text-red-500 hover:border-red-200 cursor-pointer"
                      >
                        <FiTrash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
                {paginatedEnquiries.length === 0 && (
                  <tr>
                    <td colSpan="7" className="p-12 text-center text-gray-400 font-medium">No enquiries match selection.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination triggers */}
          {totalPages > 1 && (
            <div className="p-4 flex items-center justify-between border-t border-slate-50 text-xs">
              <span className="font-semibold text-gray-500">Page {currentPage} of {totalPages} ({filteredEnquiries.length} items)</span>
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
      {modalOpen && selectedEnquiry && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-md shadow-premium relative space-y-4">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-dark-bg cursor-pointer"
            >
              <FiX size={18} />
            </button>

            <div>
              <h3 className="font-extrabold text-base text-dark-bg">Update Enquiry Action</h3>
              <p className="text-[10px] text-gray-400 mt-0.5">Assign staff, adjust lead progress, or store diagnostic notes</p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl text-xs space-y-1.5 text-gray-500">
              <p><span className="font-bold text-dark-bg">Customer:</span> {selectedEnquiry.name}</p>
              <p><span className="font-bold text-dark-bg">Tractor:</span> {selectedEnquiry.tractor?.name || 'N/A'}</p>
              <p><span className="font-bold text-dark-bg">Contact:</span> {selectedEnquiry.phone} • {selectedEnquiry.email}</p>
            </div>

            <form onSubmit={handleUpdateEnquiry} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Lead Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full bg-slate-50 border rounded-xl px-3 py-2 focus:outline-none cursor-pointer"
                >
                  <option value="pending">Pending</option>
                  <option value="contacted">Contacted</option>
                  <option value="processing">Processing</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Assign Staff Representative</label>
                <input
                  type="text"
                  placeholder="Staff member name"
                  value={editAssignedStaff}
                  onChange={(e) => setEditAssignedStaff(e.target.value)}
                  className="w-full bg-slate-50 border rounded-xl px-3 py-2.5 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Administrative Notes</label>
                <textarea
                  rows="3"
                  placeholder="Record summary notes about conversation..."
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full bg-slate-50 border rounded-xl px-3 py-2.5 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-primary-orange hover:bg-hover-orange text-white py-3 font-bold rounded-xl cursor-pointer shadow transition-colors"
              >
                Save Enquiry Details
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default EnquiriesManagerPage;
