import React from 'react';

const StatsBar = ({ stats, loading = false }) => {
  const StatItem = ({ label, value, icon }) => (
    <div className="flex flex-col items-center p-4 rounded-xl transition-colors hover:bg-brand-light/50">
      <div className="text-4xl mb-2">{icon}</div>
      <div className="text-3xl font-bold text-brand-dark mb-1">
        {loading ? (
          <div className="w-8 h-8 border-2 border-brand-light border-t-brand-primary rounded-full animate-spin"></div>
        ) : (
          value
        )}
      </div>
      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{label}</span>
    </div>
  );

  return (
    <div className="card flex justify-around items-center p-6 mb-8 bg-white/80 backdrop-blur-sm">
      <StatItem
        label="Total Cats"
        value={stats.total}
        icon="🌍"
      />
      <div className="h-12 w-px bg-brand-light"></div>
      <StatItem
        label="Collected"
        value={stats.collected}
        icon="🎒"
      />
      <div className="h-12 w-px bg-brand-light"></div>
      <StatItem
        label="Breeds"
        value={stats.uniqueBreeds}
        icon="🧬"
      />
    </div>
  );
};

export default StatsBar;