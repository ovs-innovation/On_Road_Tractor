import mongoose from 'mongoose';

const newsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    content: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ['Launch News', 'Industry News', 'Government News'],
      default: 'Industry News',
    },
    featuredImage: {
      type: String,
      required: true,
    },
    author: {
      type: String,
      default: 'On Road Tractor Newsdesk',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    seoTitle: {
      type: String,
      default: '',
    },
    seoDescription: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const News = mongoose.model('News', newsSchema);
export default News;
