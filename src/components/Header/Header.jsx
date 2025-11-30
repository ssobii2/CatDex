import React from 'react';

const Header = ({
  currentView,
  onViewChange,
  searchTerm,
  onSearchChange,
  breedFilter,
  onBreedFilterChange,
  uniqueBreeds,
  stats
}) => {
  return (
    <header className="sticky top-0 z-50 transition-all duration-300">
      <div className="absolute inset-0 bg-white/80 backdrop-blur-md border-b border-brand-light shadow-sm"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex-shrink-0 group cursor-pointer" onClick={() => onViewChange('all')}>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-primary to-brand-secondary filter drop-shadow-sm transition-transform group-hover:scale-105 duration-300">
              <span className="text-4xl mr-2 inline-block animate-float">🐱</span>
              CatDex
            </h1>
          </div>

          {/* Navigation - Desktop */}
          <nav className="hidden md:flex items-center space-x-4">
            <button
              className={currentView === 'all' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => onViewChange('all')}
            >
              All Cats
            </button>
            <button
              className={currentView === 'collected' ? 'btn-primary' : 'btn-secondary'}
              onClick={() => onViewChange('collected')}
            >
              Collected <span className="ml-1 opacity-80">({stats.collected || 0})</span>
            </button>
          </nav>

          {/* Search and Filter */}
          <div className="flex items-center space-x-4 flex-1 max-w-lg ml-8">
            <div className="relative flex-1 group">
              <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-brand-primary transition-colors duration-300 pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search your favorite cat..."
                className="input-field pl-11"
              />
            </div>

            <div className="relative min-w-[160px]">
              <select
                value={breedFilter}
                onChange={(e) => onBreedFilterChange(e.target.value)}
                className="input-field appearance-none cursor-pointer"
              >
                <option value="">All Breeds</option>
                {uniqueBreeds.map((breed) => (
                  <option key={breed} value={breed}>
                    {breed}
                  </option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden py-4 border-t border-brand-light/50 space-y-3">
          <div className="flex space-x-3">
            <button
              className={`flex-1 ${currentView === 'all' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => onViewChange('all')}
            >
              All Cats
            </button>
            <button
              className={`flex-1 ${currentView === 'collected' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => onViewChange('collected')}
            >
              Collected ({stats.collected || 0})
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;