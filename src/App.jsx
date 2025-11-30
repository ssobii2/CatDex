import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useCatAPI } from './hooks/useCatAPI';
import { useCollection } from './hooks/useCollection';
import { useModal } from './hooks/useModal';
import { useDebounce } from './hooks/useDebounce';

// Components
import Header from './components/Header/Header';
import StatsBar from './components/StatsBar/StatsBar';
import CatGrid from './components/CatGrid/CatGrid';
import CollectedView from './components/CollectedView/CollectedView';
import CatModal from './components/CatModal/CatModal';
import LoadingSpinner from './components/LoadingSpinner/LoadingSpinner';

const App = () => {
  // Custom hooks
  const {
    cats,
    filteredCats,
    loading,
    catBreeds,
    searchTerm,
    breedFilter,
    uniqueBreeds,
    stats,
    handleSearch,
    handleFilter,
    clearFilters
  } = useCatAPI();

  const {
    isCollected,
    toggleCollection,
    getCollectedCatsWithData,
    getCollectionStats,
    collectionSize
  } = useCollection();

  const {
    isOpen: isModalOpen,
    currentCat: selectedCat,
    openModal,
    closeModal,
    handleBackdropClick
  } = useModal();

  // Debounced search
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  // Apply search when debounced value changes
  useEffect(() => {
    handleSearch(debouncedSearchTerm);
  }, [debouncedSearchTerm, handleSearch]);

  // State for pagination
  const [currentPageSize, setCurrentPageSize] = useState(12);
  const [displayedCats, setDisplayedCats] = useState([]);

  // Update displayed cats based on filtered results
  useEffect(() => {
    setDisplayedCats(filteredCats.slice(0, currentPageSize));
  }, [filteredCats, currentPageSize]);

  // View switching
  const [currentView, setCurrentView] = useState('all');

  // Memoized values
  const allViewStats = useMemo(() => ({
    total: stats.total,
    collected: collectionSize
  }), [stats.total, collectionSize]);

  const collectionStats = useMemo(() => getCollectionStats(cats), [getCollectionStats, cats]);

  const collectedCatsWithData = useMemo(() =>
    getCollectedCatsWithData(cats), [getCollectedCatsWithData, cats]
  );

  // Event handlers
  const handleViewChange = useCallback((view) => {
    setCurrentView(view);
  }, []);

  const handleSearchChange = useCallback((term) => {
    handleSearch(term);
  }, [handleSearch]);

  const handleBreedFilterChange = useCallback((breed) => {
    handleFilter(breed);
  }, [handleFilter]);

  const handleCatClick = useCallback((cat) => {
    openModal(cat);
  }, [openModal]);

  const handleCollectToggle = useCallback(() => {
    if (selectedCat) {
      const newStatus = toggleCollection(selectedCat.id);
      // Give React time to update the state before closing
      setTimeout(() => {
        closeModal();
      }, 100);
    }
  }, [selectedCat, toggleCollection, closeModal]);

  const handleLoadMore = useCallback(() => {
    const newSize = currentPageSize + 12;
    setCurrentPageSize(newSize);
  }, [currentPageSize]);

  const handleClearFilters = useCallback(() => {
    clearFilters();
    setCurrentPageSize(12);
  }, [clearFilters]);

  const handleShowAllView = useCallback(() => {
    handleViewChange('all');
  }, [handleViewChange]);

  const hasMoreItems = useMemo(() =>
    filteredCats.length > currentPageSize, [filteredCats, currentPageSize]
  );

  // Show loading state initially
  if (loading && cats.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Initializing CatDex..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <Header
        currentView={currentView}
        onViewChange={handleViewChange}
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        breedFilter={breedFilter}
        onBreedFilterChange={handleBreedFilterChange}
        uniqueBreeds={uniqueBreeds}
        stats={allViewStats}
        loading={loading}
      />

      {/* Main Content */}
      <main className="pt-6 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* All Cats View */}
          {currentView === 'all' && (
            <div className="space-y-6">
              <StatsBar stats={allViewStats} loading={loading} />
              <CatGrid
                cats={displayedCats}
                onCatClick={handleCatClick}
                loading={loading}
                currentPageSize={currentPageSize}
                totalItems={filteredCats.length}
                onLoadMore={handleLoadMore}
                hasMoreItems={hasMoreItems}
              />
            </div>
          )}

          {/* Collected View */}
          {currentView === 'collected' && (
            <div className="space-y-6">
              <CollectedView
                collectedCats={collectedCatsWithData}
                onCatClick={handleCatClick}
                loading={loading}
                stats={collectionStats}
                onShowAllView={handleShowAllView}
              />
            </div>
          )}
        </div>
      </main>

      {/* Cat Detail Modal */}
      <CatModal
        isOpen={isModalOpen}
        cat={selectedCat}
        isCollected={selectedCat ? isCollected(selectedCat.id) : false}
        onClose={closeModal}
        onBackdropClick={handleBackdropClick}
        onToggleCollect={handleCollectToggle}
      />

      {/* Keyboard shortcuts */}
      <div className="hidden">
        <input
          type="text"
          id="search-shortcut"
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
              e.preventDefault();
              document.getElementById('searchInput').focus();
            }
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
              e.preventDefault();
              // Export functionality could be added here
            }
          }}
        />
      </div>
    </div>
  );
};

export default App;
