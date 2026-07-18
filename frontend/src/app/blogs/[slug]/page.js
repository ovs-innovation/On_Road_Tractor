'use client';

import React, { useState, useEffect } from 'react';
import { FiClock, FiUser, FiArrowLeft, FiTag } from 'react-icons/fi';
import Link from 'next/link';
import api from '../../../utils/api';

const BlogDetailPage = ({ params }) => {
  const resolvedParams = React.use(params);
  const slug = resolvedParams.slug;

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogDetails = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/blogs/${slug}`);
        setBlog(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (slug) {
      fetchBlogDetails();
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 space-y-6 animate-pulse">
        <div className="bg-slate-200 aspect-video rounded-3xl w-full" />
        <div className="h-10 bg-slate-200 rounded w-3/4" />
        <div className="h-6 bg-slate-200 rounded w-1/4" />
        <div className="h-32 bg-slate-200 rounded w-full" />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-bold text-dark-bg">Article Not Found</h2>
        <p className="text-gray-400 mt-2">The article you are seeking does not exist or has been archived.</p>
        <Link href="/blogs" className="inline-block text-primary-orange font-bold mt-4">← Back to Agri Hub</Link>
      </div>
    );
  }

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Back to list link */}
      <Link href="/blogs" className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-primary-orange transition-colors">
        <FiArrowLeft /> Back to Agri Hub
      </Link>

      {/* Main Image Header */}
      <div className="aspect-video w-full rounded-3xl overflow-hidden bg-slate-100 border border-slate-200">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={blog.featuredImage} alt={blog.title} className="w-full h-full object-cover" />
      </div>

      {/* Article Title & Metadata */}
      <div className="space-y-4">
        <span className="text-xs font-bold text-primary-orange uppercase bg-primary-orange/10 px-3.5 py-1.5 rounded-full">
          {blog.category}
        </span>
        <h1 className="text-3xl md:text-5xl font-black text-dark-bg leading-tight">
          {blog.title}
        </h1>
        <div className="flex flex-wrap items-center gap-6 text-xs text-gray-400 pt-2 border-y border-slate-100 py-3">
          <span className="flex items-center gap-1"><FiUser className="text-primary-orange" /> By {blog.author}</span>
          <span className="flex items-center gap-1"><FiClock className="text-primary-orange" /> {blog.readTime}</span>
          <span>Published: {new Date(blog.createdAt).toLocaleDateString()}</span>
        </div>
      </div>

      {/* Rich Text Body */}
      <div className="prose max-w-none text-gray-600 leading-relaxed text-sm md:text-base whitespace-pre-line space-y-6">
        {blog.content}
      </div>

      {/* Tags Block */}
      {blog.tags && blog.tags.length > 0 && (
        <div className="pt-6 border-t border-slate-100 flex items-center gap-2 flex-wrap">
          <FiTag className="text-primary-orange" />
          {blog.tags.map((tag, idx) => (
            <span key={idx} className="bg-slate-100 text-dark-bg text-xs px-3 py-1 rounded-full font-semibold">
              #{tag}
            </span>
          ))}
        </div>
      )}

    </article>
  );
};

export default BlogDetailPage;
