import { useState, useEffect } from 'react';

const STORAGE_KEY = 'catdex-data';

export const useLocalStorage = () => {
  const [data, setData] = useState(null);

  // Load data from localStorage on mount
  useEffect(() => {
    try {
      const savedData = localStorage.getItem(STORAGE_KEY);
      if (savedData) {
        const parsed = JSON.parse(savedData);
        if (parsed.collectedCats && Array.isArray(parsed.collectedCats)) {
          setData(new Set(parsed.collectedCats));
        }
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      setData(new Set());
    }
  }, []);

  // Save data to localStorage
  const saveData = (newData) => {
    try {
      const dataToSave = {
        collectedCats: Array.from(newData),
        lastUpdated: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
      setData(newData);
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  };

  // Clear all data
  const clearData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      setData(new Set());
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  };

  return {
    data: data || new Set(),
    saveData,
    clearData
  };
};