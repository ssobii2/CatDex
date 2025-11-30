import React, { memo } from 'react';
import CatCard from '../CatCard/CatCard';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';

const CollectedView = memo(({
  collectedCats,
  onCatClick,
  loading,
  stats,
  onShowAllView
}) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <LoadingSpinner size="large" text="Loading collection..." />
      </div>
    );
  }

  if (collectedCats.length === 0) {
    return (
      <div className="text-center p-16 bg-white/80 backdrop-blur-sm rounded-3xl shadow-soft mx-auto max-w-2xl border border-brand-light">
        <div className="text-7xl mb-6 animate-float">🎒</div>
        <h3 className="text-brand-dark text-3xl font-bold mb-4">No Cats Collected Yet</h3>
        <p className="text-gray-500 text-lg mb-8">
          Your collection is empty! Start exploring to find some feline friends.
        </p>
        <button
          onClick={onShowAllView}
          className="btn-primary px-12 py-4 text-lg"
        >
          Start Exploring
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Collection Stats */}
      <div className="text-center mb-12 card p-8 bg-white/80 backdrop-blur-sm">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-brand-primary text-3xl font-bold mb-4 flex items-center justify-center gap-3">
            <span>🎯</span> My Collection
          </h2>
          <p className="text-gray-600 text-lg mb-8">
            You have collected <span className="font-bold text-brand-dark">{collectedCats.length}</span> cats! Keep exploring to find more.
          </p>
          <div className="flex justify-center gap-12">
            <div className="text-center">
              <div className="text-4xl font-bold text-brand-primary mb-1">{stats.collected}</div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Collected</div>
            </div>
            <div className="w-px bg-brand-light h-16"></div>
            <div className="text-center">
              <div className="text-4xl font-bold text-brand-secondary mb-1">{stats.uniqueBreeds}</div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Unique Breeds</div>
            </div>
          </div>
        </div>
      </div>

      {/* Collected Cats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 mb-12">
        {collectedCats.map((cat) => (
          <CatCard
            key={cat.id}
            cat={cat}
            onClick={onCatClick}
            isCollected={true}
          />
        ))}
      </div>
    </div>
  );
});

CollectedView.displayName = 'CollectedView';

export default CollectedView;