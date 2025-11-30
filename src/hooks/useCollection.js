import { useState, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

export const useCollection = () => {
  const { data: collectedCats, saveData, clearData } = useLocalStorage();

  // Toggle collection status
  const toggleCollection = useCallback((catId) => {
    const newCollection = new Set(collectedCats);

    if (newCollection.has(catId)) {
      newCollection.delete(catId);
    } else {
      newCollection.add(catId);
    }

    saveData(newCollection);
    return newCollection.has(catId);
  }, [collectedCats, saveData]);

  // Check if cat is collected
  const isCollected = useCallback((catId) => {
    return collectedCats.has(catId);
  }, [collectedCats]);

  // Get collected cats with full data
  const getCollectedCatsWithData = useCallback((allCats) => {
    return allCats.filter(cat => collectedCats.has(cat.id));
  }, [collectedCats]);

  // Get collection statistics
  const getCollectionStats = useCallback((allCats) => {
    const collectedCatsWithData = getCollectedCatsWithData(allCats);
    const uniqueBreeds = new Set(collectedCatsWithData.map(cat => cat.breed));

    return {
      total: allCats.length,
      collected: collectedCats.size,
      uniqueBreeds: uniqueBreeds.size,
      percentage: allCats.length > 0 ? ((collectedCats.size / allCats.length) * 100).toFixed(1) : 0
    };
  }, [collectedCats, getCollectedCatsWithData]);

  // Export collection data
  const exportCollection = useCallback((allCats) => {
    const exportData = {
      collectedCats: Array.from(collectedCats),
      totalCats: allCats.length,
      collectionDate: new Date().toISOString()
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

    const exportFileName = `catdex-collection-${new Date().toISOString().split('T')[0]}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileName);
    linkElement.click();
  }, [collectedCats]);

  // Import collection data
  const importCollection = useCallback((jsonData) => {
    try {
      const collectionData = JSON.parse(jsonData);

      if (collectionData.collectedCats) {
        saveData(new Set(collectionData.collectedCats));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error importing collection:', error);
      return false;
    }
  }, [saveData]);

  return {
    // State
    collectedCats,
    collectionSize: collectedCats.size,

    // Actions
    toggleCollection,
    isCollected,
    getCollectedCatsWithData,
    getCollectionStats,
    exportCollection,
    importCollection,
    clearData
  };
};