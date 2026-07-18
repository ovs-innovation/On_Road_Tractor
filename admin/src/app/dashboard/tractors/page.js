'use client';

import React, { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiCheck } from 'react-icons/fi';
import api from '../../../utils/api';

const TractorsManagerPage = () => {
  const [tractors, setTractors] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal control states
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form Fields State
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    minPrice: '',
    maxPrice: '',
    hp: '',
    category: 'Popular',
    specs: {
      engine: { hp: '', cylinders: '', rpm: '', cc: '', coolant: 'Water cooled', filter: 'Dry element' },
      transmission: { clutch: 'Dual Clutch', gearbox: '8 Forward + 2 Reverse', battery: '12V 88AH', alternator: '12V 36A', forwardSpeed: '30 kmph', reverseSpeed: '12 kmph' },
      hydraulics: { liftingCapacity: '1500', linkage: '3-Point Linkage', valves: 'Single Spool' },
      tyres: { front: '6.00 x 16', rear: '13.6 x 28' },
      warranty: { years: '5', hours: '5000' },
      fuelTank: { capacity: '50' },
    },
    features: '', // string separated by commas
    pros: '', // string separated by commas
    cons: '', // string separated by commas
    images: '', // string separated by commas
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const tractorsRes = await api.get('/tractors?limit=100');
      const brandsRes = await api.get('/brands');
      setTractors(tractorsRes.data.tractors || []);
      setBrands(brandsRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      name: '',
      brand: brands[0]?._id || '',
      minPrice: '',
      maxPrice: '',
      hp: '',
      category: 'Popular',
      specs: {
        engine: { hp: '', cylinders: '3', rpm: '2100', cc: '2500', coolant: 'Water cooled', filter: 'Dry element' },
        transmission: { clutch: 'Dual Clutch', gearbox: '8 Forward + 2 Reverse', battery: '12V 88AH', alternator: '12V 36A', forwardSpeed: '30 kmph', reverseSpeed: '12 kmph' },
        hydraulics: { liftingCapacity: '1500', linkage: '3-Point Linkage', valves: 'Single Spool' },
        tyres: { front: '6.00 x 16', rear: '13.6 x 28' },
        warranty: { years: '5', hours: '5000' },
        fuelTank: { capacity: '50' },
      },
      features: 'Precision Hydraulics, Comfortable Cabin, Ergonomic Pedals',
      pros: 'Excellent traction, Highly fuel efficient',
      cons: 'Premium ex-showroom cost',
      images: 'https://images.unsplash.com/photo-1599933333919-482085dc3c95?auto=format&fit=crop&q=80&w=600',
    });
    setShowModal(true);
  };

  const handleOpenEdit = (tractor) => {
    setEditingId(tractor._id);
    setFormData({
      name: tractor.name,
      brand: tractor.brand?._id || tractor.brand,
      minPrice: tractor.minPrice,
      maxPrice: tractor.maxPrice,
      hp: tractor.hp,
      category: tractor.category || 'Popular',
      specs: {
        engine: {
          hp: tractor.specs?.engine?.hp || '',
          cylinders: tractor.specs?.engine?.cylinders || '',
          rpm: tractor.specs?.engine?.rpm || '',
          cc: tractor.specs?.engine?.cc || '',
          coolant: tractor.specs?.engine?.coolant || 'Water cooled',
          filter: tractor.specs?.engine?.filter || 'Dry element',
        },
        transmission: {
          clutch: tractor.specs?.transmission?.clutch || 'Dual Clutch',
          gearbox: tractor.specs?.transmission?.gearbox || '8 Forward + 2 Reverse',
          battery: tractor.specs?.transmission?.battery || '12V 88AH',
          alternator: tractor.specs?.transmission?.alternator || '12V 36A',
          forwardSpeed: tractor.specs?.transmission?.forwardSpeed || '30 kmph',
          reverseSpeed: tractor.specs?.transmission?.reverseSpeed || '12 kmph',
        },
        hydraulics: {
          liftingCapacity: tractor.specs?.hydraulics?.liftingCapacity || '1500',
          linkage: tractor.specs?.hydraulics?.linkage || '3-Point Linkage',
          valves: tractor.specs?.hydraulics?.valves || 'Single Spool',
        },
        tyres: {
          front: tractor.specs?.tyres?.front || '6.00 x 16',
          rear: tractor.specs?.tyres?.rear || '13.6 x 28',
        },
        warranty: {
          years: tractor.specs?.warranty?.years || '5',
          hours: tractor.specs?.warranty?.hours || '5000',
        },
        fuelTank: {
          capacity: tractor.specs?.fuelTank?.capacity || '50',
        },
      },
      features: tractor.features?.join(', ') || '',
      pros: tractor.pros?.join(', ') || '',
      cons: tractor.cons?.join(', ') || '',
      images: tractor.images?.join(', ') || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this tractor model?')) return;
    try {
      await api.delete(`/tractors/${id}`);
      alert('Tractor removed successfully.');
      loadData();
    } catch (err) {
      console.error(err);
      alert('Error deleting tractor.');
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    // Parse list arrays
    const featuresArr = formData.features.split(',').map((x) => x.trim()).filter(Boolean);
    const prosArr = formData.pros.split(',').map((x) => x.trim()).filter(Boolean);
    const consArr = formData.cons.split(',').map((x) => x.trim()).filter(Boolean);
    const imagesArr = formData.images.split(',').map((x) => x.trim()).filter(Boolean);

    const payload = {
      ...formData,
      features: featuresArr,
      pros: prosArr,
      cons: consArr,
      images: imagesArr,
      hp: Number(formData.hp),
      minPrice: Number(formData.minPrice),
      maxPrice: Number(formData.maxPrice),
      specs: {
        ...formData.specs,
        engine: {
          ...formData.specs.engine,
          hp: Number(formData.hp),
          cylinders: Number(formData.specs.engine.cylinders),
          rpm: Number(formData.specs.engine.rpm),
          cc: Number(formData.specs.engine.cc),
        },
        hydraulics: {
          ...formData.specs.hydraulics,
          liftingCapacity: Number(formData.specs.hydraulics.liftingCapacity),
        },
        warranty: {
          ...formData.specs.warranty,
          years: Number(formData.specs.warranty.years),
          hours: Number(formData.specs.warranty.hours),
        },
        fuelTank: {
          capacity: Number(formData.specs.fuelTank.capacity),
        },
      },
    };

    try {
      if (editingId) {
        await api.put(`/tractors/${editingId}`, payload);
        alert('Tractor updated successfully.');
      } else {
        await api.post('/tractors', payload);
        alert('Tractor created successfully.');
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error processing request.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Upper header */}
      <div className="flex justify-between items-center border-b pb-4">
        <div>
          <h2 className="text-xl font-extrabold text-dark-bg">Manage Tractors</h2>
          <p className="text-xs text-gray-400 mt-0.5">Catalog list containing specifications indices</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-1 bg-primary-orange hover:bg-hover-orange text-white text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer shadow"
        >
          <FiPlus /> Add Tractor Model
        </button>
      </div>

      {loading ? (
        <p className="text-xs text-gray-400">Loading catalog records...</p>
      ) : (
        
        /* Tractors Data Table */
        <div className="bg-white border border-border-light rounded-3xl overflow-hidden shadow-premium">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr>
                  <th className="admin-table-header">Model Name</th>
                  <th className="admin-table-header">Brand</th>
                  <th className="admin-table-header">Category</th>
                  <th className="admin-table-header">Horsepower</th>
                  <th className="admin-table-header">Ex-Showroom Price</th>
                  <th className="admin-table-header text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tractors.map((t) => (
                  <tr key={t._id} className="border-b hover:bg-slate-50/50">
                    <td className="admin-table-row font-bold text-dark-bg">{t.name}</td>
                    <td className="admin-table-row text-gray-500 font-semibold">{t.brand?.name || 'N/A'}</td>
                    <td className="admin-table-row uppercase tracking-wider text-[10px] text-gray-400 font-bold">{t.category}</td>
                    <td className="admin-table-row font-bold text-dark-bg">{t.hp} HP</td>
                    <td className="admin-table-row text-gray-500 font-bold">
                      ₹ {(t.minPrice / 100000).toFixed(2)} - {(t.maxPrice / 100000).toFixed(2)} Lakh
                    </td>
                    <td className="admin-table-row text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(t)}
                        className="p-2 border border-slate-200 rounded-lg hover:text-primary-orange hover:border-primary-orange cursor-pointer"
                      >
                        <FiEdit2 size={13} />
                      </button>
                      <button
                        onClick={() => handleDelete(t._id)}
                        className="p-2 border border-slate-200 rounded-lg hover:text-red-500 hover:border-red-200 cursor-pointer"
                      >
                        <FiTrash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      )}

      {/* Add / Edit modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleFormSubmit}
            className="bg-white rounded-3xl p-6 md:p-8 max-w-3xl w-full max-h-[85vh] overflow-y-auto space-y-6 relative border shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-dark-bg p-1"
            >
              <FiX size={24} />
            </button>

            <h3 className="text-lg font-black text-dark-bg">{editingId ? 'Edit Tractor Specs' : 'Add New Tractor Model'}</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Model Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary-orange"
                  placeholder="e.g. Swaraj 744 XT"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Manufacturer Brand</label>
                <select
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2 text-xs focus:outline-none cursor-pointer"
                >
                  {brands.map((b) => (
                    <option key={b._id} value={b._id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">HP Category</label>
                <input
                  type="number"
                  required
                  value={formData.hp}
                  onChange={(e) => setFormData({ ...formData, hp: e.target.value })}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2 text-xs focus:outline-none"
                  placeholder="e.g. 52"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Min Price Ex-Showroom (INR)</label>
                <input
                  type="number"
                  required
                  value={formData.minPrice}
                  onChange={(e) => setFormData({ ...formData, minPrice: e.target.value })}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2 text-xs focus:outline-none"
                  placeholder="e.g. 690000"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Max Price Ex-Showroom (INR)</label>
                <input
                  type="number"
                  required
                  value={formData.maxPrice}
                  onChange={(e) => setFormData({ ...formData, maxPrice: e.target.value })}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2 text-xs focus:outline-none"
                  placeholder="e.g. 740000"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Tractor Class Tag</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2 text-xs focus:outline-none cursor-pointer"
                >
                  <option value="Popular">Popular</option>
                  <option value="Electric">Electric</option>
                  <option value="Mini">Mini</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Latest Launches">Latest Launches</option>
                </select>
              </div>
            </div>

            {/* Engine Sub Specs */}
            <div className="border-t border-slate-100 pt-4">
              <h4 className="text-xs font-bold text-dark-bg mb-3 uppercase tracking-wider">Engine Configurations</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="text-[9px] uppercase font-bold text-gray-400 block">Cylinders</label>
                  <input
                    type="number"
                    value={formData.specs.engine.cylinders}
                    onChange={(e) => setFormData({
                      ...formData,
                      specs: {
                        ...formData.specs,
                        engine: { ...formData.specs.engine, cylinders: e.target.value }
                      }
                    })}
                    className="w-full bg-slate-50 border border-border-light rounded-xl p-2 text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] uppercase font-bold text-gray-400 block">Rated RPM</label>
                  <input
                    type="number"
                    value={formData.specs.engine.rpm}
                    onChange={(e) => setFormData({
                      ...formData,
                      specs: {
                        ...formData.specs,
                        engine: { ...formData.specs.engine, rpm: e.target.value }
                      }
                    })}
                    className="w-full bg-slate-50 border border-border-light rounded-xl p-2 text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] uppercase font-bold text-gray-400 block">CC size</label>
                  <input
                    type="number"
                    value={formData.specs.engine.cc}
                    onChange={(e) => setFormData({
                      ...formData,
                      specs: {
                        ...formData.specs,
                        engine: { ...formData.specs.engine, cc: e.target.value }
                      }
                    })}
                    className="w-full bg-slate-50 border border-border-light rounded-xl p-2 text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] uppercase font-bold text-gray-400 block">Warranty Years</label>
                  <input
                    type="number"
                    value={formData.specs.warranty.years}
                    onChange={(e) => setFormData({
                      ...formData,
                      specs: {
                        ...formData.specs,
                        warranty: { ...formData.specs.warranty, years: e.target.value }
                      }
                    })}
                    className="w-full bg-slate-50 border border-border-light rounded-xl p-2 text-xs focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* List entries */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Key Features (comma separated)</label>
                <textarea
                  value={formData.features}
                  onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                  rows="2"
                  className="w-full bg-slate-50 border border-border-light rounded-xl p-3 text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Image URLs (comma separated)</label>
                <textarea
                  value={formData.images}
                  onChange={(e) => setFormData({ ...formData, images: e.target.value })}
                  rows="2"
                  className="w-full bg-slate-50 border border-border-light rounded-xl p-3 text-xs focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-primary-orange hover:bg-hover-orange text-white font-bold py-3 text-xs rounded-xl shadow cursor-pointer transition-colors"
            >
              Submit Tractor Specs
            </button>
          </form>
        </div>
      )}

    </div>
  );
};

export default TractorsManagerPage;
