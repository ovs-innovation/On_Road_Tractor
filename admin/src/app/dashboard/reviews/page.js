'use client';

import React, { useState, useEffect } from 'react';
import { FiTrash2, FiCheck, FiX, FiDownload, FiSearch, FiFilter, FiStar } from 'react-icons/fi';
import api from '../../../utils/api';

const ReviewsManagerPage = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter & Pagination states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const loadReviews = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/reviews?all=true'); // Passing all=true to fetch unapproved reviews
      setReviews(data || []);
    } catch (err) {
      console.error('Error fetching reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleApprove = async (id, approved) => {
    try {
      await api.put(`/reviews/${id}/approve`, { approved });
      alert(approved ? 'Review approved & published!' : 'Review rejected/hidden!');
      loadReviews();
    } catch (err) {
      console.error(err);
      alert('Error updating approval status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer review record?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      alert('Review removed.');
      loadReviews();
    } catch (err) {
      console.error(err);
      alert('Error deleting review.');
    }
  };

  // Filter & Search Logic
  const filteredReviews = reviews
    .filter((rev) => {
      const query = searchQuery.toLowerCase();
      const matchSearch =
        rev.name?.toLowerCase().includes(query) ||
        rev.comment?.toLowerCase().includes(query) ||
        rev.tractor?.name?.toLowerCase().includes(query);

      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'approved' && rev.approved === true) ||
        (statusFilter === 'pending' && rev.approved === false);

      const matchRating =
        ratingFilter === 'all' || rev.rating === Number(ratingFilter);

      return matchSearch && matchStatus && matchRating;
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // Pagination
  const totalPages = Math.ceil(filteredReviews.length / itemsPerPage);
  const paginatedReviews = filteredReviews.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // CSV Export
  const exportToCSV = () => {
    const headers = ['Date,Customer,Tractor,Rating,Comments,Status\n'];
    const rows = filteredReviews.map((rev) => {
      return [
        new Date(rev.createdAt).toLocaleDateString(),
        `"${rev.name}"`,
        `"${rev.tractor?.name || 'General'}"`,
        rev.rating,
        `"${rev.comment ? rev.comment.replace(/"/g, '""') : ''}"`,
        rev.approved ? 'Approved' : 'Pending Approval',
      ].join(',');
    });
    const blob = new Blob([headers.concat(rows.join('\n')).join('')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Reviews_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-dark-bg">Customer Reviews</h2>
          <p className="text-xs text-gray-400 mt-0.5">Moderate customer ratings feedback and published reviews on tractor detail sheets</p>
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
            placeholder="Search by reviewer, tractor, comment..."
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
              <option value="all">All Moderation Statuses</option>
              <option value="approved">Published (Approved)</option>
              <option value="pending">Pending Approval</option>
            </select>
          </div>

          <select
            value={ratingFilter}
            onChange={(e) => { setRatingFilter(e.target.value); setCurrentPage(1); }}
            className="bg-slate-50 border px-2 py-1.5 rounded-lg focus:outline-none cursor-pointer font-semibold"
          >
            <option value="all">All Ratings</option>
            <option value="5">⭐⭐⭐⭐⭐ (5 Stars)</option>
            <option value="4">⭐⭐⭐⭐ (4 Stars)</option>
            <option value="3">⭐⭐⭐ (3 Stars)</option>
            <option value="2">⭐⭐ (2 Stars)</option>
            <option value="1">⭐ (1 Star)</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-xs text-gray-400">Loading reviews logs...</p>
      ) : (
        <div className="bg-white border border-border-light rounded-3xl overflow-hidden shadow-premium space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr>
                  <th className="admin-table-header">Date</th>
                  <th className="admin-table-header">Reviewer</th>
                  <th className="admin-table-header">Tractor Model</th>
                  <th className="admin-table-header">Rating Score</th>
                  <th className="admin-table-header">Comments Details</th>
                  <th className="admin-table-header">Status</th>
                  <th className="admin-table-header text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedReviews.map((rev) => (
                  <tr key={rev._id} className="border-b hover:bg-slate-50/50">
                    <td className="admin-table-row">{new Date(rev.createdAt).toLocaleDateString()}</td>
                    <td className="admin-table-row font-bold text-dark-bg">{rev.name}</td>
                    <td className="admin-table-row font-bold text-dark-bg">{rev.tractor?.name || 'General Feedback'}</td>
                    <td className="admin-table-row">
                      <div className="flex text-amber-500 gap-0.5 items-center font-bold">
                        <FiStar className="fill-amber-500" />
                        <span>{rev.rating}/5</span>
                      </div>
                    </td>
                    <td className="admin-table-row">
                      <div className="text-gray-500 font-semibold max-w-[300px] break-words">"{rev.comment}"</div>
                      {rev.images && rev.images.length > 0 && (
                        <div className="flex gap-1.5 mt-2">
                          {rev.images.map((imgUrl, i) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img key={i} src={imgUrl} alt="review attachment" className="w-10 h-8 object-cover rounded border" />
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="admin-table-row">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                        rev.approved
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                          : 'bg-amber-50 text-amber-700 border border-amber-100'
                      }`}>
                        {rev.approved ? 'Published' : 'Pending'}
                      </span>
                    </td>
                    <td className="admin-table-row text-right space-x-1">
                      {rev.approved ? (
                        <button
                          onClick={() => handleApprove(rev._id, false)}
                          title="Hide/Reject Review"
                          className="p-2 border border-slate-200 rounded-lg hover:text-red-500 hover:border-red-200 cursor-pointer"
                        >
                          <FiX size={13} />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleApprove(rev._id, true)}
                          title="Approve & Publish"
                          className="p-2 border border-slate-200 rounded-lg hover:text-emerald-600 hover:border-emerald-200 cursor-pointer"
                        >
                          <FiCheck size={13} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(rev._id)}
                        className="p-2 border border-slate-200 rounded-lg hover:text-red-500 hover:border-red-200 cursor-pointer"
                      >
                        <FiTrash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
                {paginatedReviews.length === 0 && (
                  <tr>
                    <td colSpan="7" className="p-12 text-center text-gray-400 font-medium">No customer reviews found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 flex items-center justify-between border-t border-slate-50 text-xs">
              <span className="font-semibold text-gray-500">Page {currentPage} of {totalPages} ({filteredReviews.length} items)</span>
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

    </div>
  );
};

export default ReviewsManagerPage;
