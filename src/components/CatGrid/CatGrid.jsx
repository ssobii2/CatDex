import React, { memo } from 'react';
import CatCard from '../CatCard/CatCard';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';

const CatGrid = memo(({
  cats,
  onCatClick,
  loading,
  currentPageSize,
  totalItems,
  onLoadMore,
  hasMoreItems
}) => {
  if (loading && cats.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="large" text="Summoning cats..." />
      </div>
    );
  }

  if (cats.length === 0 && !loading) {
    return (
      <div className="text-center p-16 bg-white/80 backdrop-blur-sm rounded-3xl shadow-soft mx-auto max-w-2xl border border-brand-light">
        <div className="text-7xl mb-6 animate-float">📦</div>
        <h3 className="text-brand-dark text-3xl font-bold mb-4">No Cats Found</h3>
        <p className="text-gray-500 text-lg mb-8">
          The cats are hiding! Try adjusting your search or filters.
        </p>
        <button className="btn-primary">
          Clear Filters
        </button>
      </div>
    );
  }

  return (
    <div className="mb-12">
      {/* Cat Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {cats.map((cat) => (
          <CatCard
            key={cat.id}
            cat={cat}
            onClick={onCatClick}
            isCollected={false}
          />
        ))}
      </div>

      {/* Load More Button */}
      {hasMoreItems && (
        <div className="text-center mt-12">
          <button
            onClick={onLoadMore}
            disabled={loading}
            className="btn-secondary px-12 py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Loading...' : 'Discover More Cats'}
          </button>
        </div>
      )}
    </div>
  );
});

CatGrid.displayName = 'CatGrid';

export default CatGrid;