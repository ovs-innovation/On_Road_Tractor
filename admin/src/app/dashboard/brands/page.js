'use client';

import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import api from '../../../utils/api';

const BrandsManagerPage = () => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal controls
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form Fields State
  const [name, setName] = useState('');
  const [logo, setLogo] = useState('');
  const [description, setDescription] = useState('');
  const [country, setCountry] = useState('India');
  const [website, setWebsite] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);

  const loadBrands = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/brands');
      setBrands(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBrands();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setName('');
    setLogo('https://images.unsplash.com/photo-1599933333919-482085dc3c95?auto=format&fit=crop&q=80&w=150');
    setDescription('');
    setCountry('India');
    setWebsite('');
    setIsFeatured(false);
    setShowModal(true);
  };

  const handleOpenEdit = (brand) => {
    setEditingId(brand._id);
    setName(brand.name);
    setLogo(brand.logo);
    setDescription(brand.description || '');
    setCountry(brand.country || 'India');
    setWebsite(brand.website || '');
    setIsFeatured(brand.isFeatured || false);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this brand house? This will impact model reference fields.')) return;
    try {
      await api.delete(`/brands/${id}`);
      alert('Brand removed.');
      loadBrands();
    } catch (err) {
      console.error(err);
      alert('Error deleting brand.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { name, logo, description, country, website, isFeatured };
    try {
      if (editingId) {
        await api.put(`/brands/${editingId}`, payload);
        alert('Brand house updated.');
      } else {
        await api.post('/brands', payload);
        alert('Brand house created.');
      }
      setShowModal(false);
      loadBrands();
    } catch (err) {
      console.error(err);
      alert('Error processing brand.');
    }
  };

  return (
    <div className="space-y-6">
      
      <div className="flex justify-between items-center border-b pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-dark-bg">Brand Houses</h2>
          <p className="text-xs text-gray-400 mt-0.5">Manage tractor manufacturing organizations</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-1 bg-primary-orange hover:bg-hover-orange text-white text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer shadow"
        >
          <FiPlus /> Add Brand House
        </button>
      </div>

      {loading ? (
        <p className="text-xs text-gray-400">Loading brand lists...</p>
      ) : (
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {brands.map((b) => (
            <div key={b._id} className="bg-white border border-border-light rounded-3xl p-6 shadow-premium flex flex-col justify-between items-center text-center relative space-y-4">
              
              <div className="space-y-2 flex flex-col items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.logo} alt={b.name} className="h-12 w-auto object-contain mb-2" />
                <h4 className="font-extrabold text-sm text-dark-bg">{b.name}</h4>
                <span className="text-[10px] text-gray-400 block font-semibold">{b.country} • {b.isFeatured ? 'Featured' : 'Standard'}</span>
              </div>

              <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">{b.description || 'No description listed.'}</p>

              <div className="pt-4 border-t w-full flex gap-2">
                <button
                  onClick={() => handleOpenEdit(b)}
                  className="flex-1 bg-slate-50 border hover:bg-slate-100 py-2 rounded-xl text-[10px] text-dark-bg font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <FiEdit2 size={12} /> Edit
                </button>
                <button
                  onClick={() => handleDelete(b._id)}
                  className="flex-1 bg-red-50 hover:bg-red-100 text-red-500 border border-red-100 py-2 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <FiTrash2 size={12} /> Delete
                </button>
              </div>

            </div>
          ))}
        </div>

      )}

      {/* Add / Edit Brand Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full border shadow-2xl relative space-y-4"
          >
            <button type="button" onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-gray-400 p-1"><FiX size={22} /></button>
            <h3 className="font-extrabold text-lg text-dark-bg">{editingId ? 'Edit Brand Details' : 'Create Brand House'}</h3>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Brand Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Logo URL</label>
                <input
                  type="text"
                  required
                  value={logo}
                  onChange={(e) => setLogo(e.target.value)}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Origin Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows="3"
                  className="w-full bg-slate-50 border border-border-light rounded-xl p-3 text-xs focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="featured-check"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 cursor-pointer accent-primary-orange"
                />
                <label htmlFor="featured-check" className="text-xs text-dark-bg font-bold cursor-pointer">Feature on Homepage</label>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-primary-orange hover:bg-hover-orange text-white font-bold py-3 text-xs rounded-xl shadow transition-colors cursor-pointer"
            >
              Submit Brand House
            </button>
          </form>
        </div>
      )}

    </div>
  );
};

export default BrandsManagerPage;
