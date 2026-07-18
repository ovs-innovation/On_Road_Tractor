import React from 'react';

export const CardSkeleton = () => {
  return (
    <div className="bg-white rounded-3xl border border-border-light overflow-hidden animate-pulse">
      <div className="bg-slate-200 aspect-video w-full" />
      <div className="p-6 space-y-4">
        <div className="flex justify-between items-center">
          <div className="h-4 bg-slate-200 rounded w-1/3" />
          <div className="h-4 bg-slate-200 rounded w-1/12" />
        </div>
        <div className="h-6 bg-slate-200 rounded w-3/4" />
        <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-100">
          <div className="h-8 bg-slate-200 rounded" />
          <div className="h-8 bg-slate-200 rounded" />
          <div className="h-8 bg-slate-200 rounded" />
        </div>
        <div className="space-y-2 pt-2">
          <div className="h-3 bg-slate-200 rounded w-1/2" />
          <div className="h-5 bg-slate-200 rounded w-full" />
        </div>
      </div>
    </div>
  );
};

export const GridSkeleton = ({ count = 6 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {Array.from({ length: count }).map((_, idx) => (
        <CardSkeleton key={idx} />
      ))}
    </div>
  );
};

export const DetailSkeleton = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12 animate-pulse">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="bg-slate-200 aspect-video rounded-3xl w-full" />
        <div className="space-y-6">
          <div className="h-4 bg-slate-200 rounded w-1/4" />
          <div className="h-10 bg-slate-200 rounded w-3/4" />
          <div className="h-6 bg-slate-200 rounded w-1/2" />
          <div className="h-20 bg-slate-200 rounded w-full" />
        </div>
      </div>
      <div className="space-y-4">
        <div className="h-6 bg-slate-200 rounded w-1/6" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="h-24 bg-slate-200 rounded-xl" />
          <div className="h-24 bg-slate-200 rounded-xl" />
          <div className="h-24 bg-slate-200 rounded-xl" />
          <div className="h-24 bg-slate-200 rounded-xl" />
        </div>
      </div>
    </div>
  );
};
