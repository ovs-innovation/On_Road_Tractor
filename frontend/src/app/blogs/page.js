'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { FiBookOpen, FiFileText, FiClock, FiUser } from 'react-icons/fi';
import api from '../../utils/api';

const BlogsPage = () => {
  const [blogs, setBlogs] = useState([]);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Blogs');

  useEffect(() => {
    const loadContent = async () => {
      setLoading(true);
      try {
        const blogsRes = await api.get('/blogs');
        const newsRes = await api.get('/news');
        setBlogs(blogsRes.data || []);
        setNews(newsRes.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadContent();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="border-b border-border-light pb-4">
        <h1 className="text-3xl font-extrabold text-dark-bg">Agri Hub: News & Blogs</h1>
        <p className="text-gray-500 text-sm mt-1">Stay updated with tractor launch events, industry trends, and agricultural tech guides</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border-light">
        <button
          onClick={() => setActiveTab('Blogs')}
          className={`py-4 px-6 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'Blogs' ? 'border-primary-orange text-primary-orange' : 'border-transparent text-gray-500 hover:text-dark-bg'
          }`}
        >
          Agri Blogs
        </button>
        <button
          onClick={() => setActiveTab('News')}
          className={`py-4 px-6 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'News' ? 'border-primary-orange text-primary-orange' : 'border-transparent text-gray-500 hover:text-dark-bg'
          }`}
        >
          Industry News
        </button>
      </div>

      {loading ? (
        
        /* Grid loading skeletons */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div key={idx} className="bg-white border border-border-light h-64 rounded-3xl animate-pulse" />
          ))}
        </div>

      ) : activeTab === 'Blogs' ? (
        
        /* Blogs List Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {blogs.map((blog) => (
            <div key={blog._id} className="bg-white border border-border-light rounded-3xl overflow-hidden shadow-premium shadow-premium-hover flex flex-col md:flex-row h-full">
              <div className="md:w-1/3 aspect-video md:aspect-auto overflow-hidden bg-slate-100 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={blog.featuredImage} alt={blog.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 flex flex-col justify-between flex-grow">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-primary-orange uppercase bg-primary-orange/10 px-2.5 py-1 rounded-full">{blog.category}</span>
                  <Link href={`/blogs/${blog.slug}`}>
                    <h3 className="font-extrabold text-base text-dark-bg hover:text-primary-orange transition-colors line-clamp-2 mt-2">{blog.title}</h3>
                  </Link>
                  <p className="text-xs text-gray-400 line-clamp-2">{blog.content}</p>
                </div>
                <div className="flex justify-between items-center text-[10px] text-gray-400 border-t pt-4 mt-4 font-semibold">
                  <span className="flex items-center gap-1"><FiUser /> By {blog.author}</span>
                  <span className="flex items-center gap-1"><FiClock /> {blog.readTime}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

      ) : (

        /* News List Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {news.map((item) => (
            <div key={item._id} className="bg-white border border-border-light rounded-3xl overflow-hidden shadow-premium shadow-premium-hover flex flex-col md:flex-row h-full">
              <div className="md:w-1/3 aspect-video md:aspect-auto overflow-hidden bg-slate-100 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.featuredImage} alt={item.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 flex flex-col justify-between flex-grow">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-primary-orange uppercase bg-primary-orange/10 px-2.5 py-1 rounded-full">{item.category}</span>
                  <h3 className="font-extrabold text-base text-dark-bg line-clamp-2 mt-2">{item.title}</h3>
                  <p className="text-xs text-gray-500 line-clamp-4 leading-relaxed mt-2">{item.content}</p>
                </div>
                <div className="flex justify-between items-center text-[10px] text-gray-400 border-t pt-4 mt-4 font-semibold">
                  <span className="flex items-center gap-1"><FiUser /> Newsdesk</span>
                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

      )}

    </div>
  );
};

export default BlogsPage;
