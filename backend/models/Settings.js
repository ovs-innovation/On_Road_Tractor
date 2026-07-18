import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    siteName: {
      type: String,
      default: 'On Road Tractor',
    },
    contactEmail: {
      type: String,
      default: 'info@onroadtractor.com',
    },
    contactPhone: {
      type: String,
      default: '+91 98765 43210',
    },
    address: {
      type: String,
      default: 'Delhi NCR, India',
    },
    socialLinks: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      youtube: { type: String, default: '' },
      twitter: { type: String, default: '' },
    },
    footerText: {
      type: String,
      default: '© 2026 On Road Tractor. All Rights Reserved. Premium Tractor Marketplace.',
    },
    bannerTitle: {
      type: String,
      default: 'Find Your Perfect Tractor at On Road Price',
    },
    bannerSubtitle: {
      type: String,
      default: 'Compare, find dealers, get finance & insurance at one place.',
    },
  },
  {
    timestamps: true,
  }
);

const Settings = mongoose.model('Settings', settingsSchema);
export default Settings;
