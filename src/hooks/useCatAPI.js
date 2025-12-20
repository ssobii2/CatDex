import { useState, useEffect, useCallback } from 'react';
import { catAPIService } from '../services/catAPIService';
import { catUtils } from '../utils/catUtils';

export const useCatAPI = () => {
  const [cats, setCats] = useState([]);
  const [filteredCats, setFilteredCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [breedFilter, setBreedFilter] = useState('');
  const [catBreeds, setCatBreeds] = useState([]);

  // Fetch cats and breeds on mount
  useEffect(() => {
    const initializeCats = async () => {
      try {
        setLoading(true);
        console.log('🐱 Initializing cat data...');

        // Fetch all data using optimized parallel API call
        const { breeds } = await catAPIService.fetchAllData();
        setCatBreeds(breeds);

        // Generate cat data from breeds with their reference images
        const generatedCats = breeds
          .map(breed => {
            const catData = catUtils.generateCatData(breed);
            if (!catData) return null;

            // Use breed's reference image URL if available
            if (breed.referenceImageUrl) {
              catData.imageUrl = breed.referenceImageUrl;
            } else if (breed.image && breed.image.url) {
              catData.imageUrl = breed.image.url;
            } else {
              // Fallback to random fallback image
              catData.imageUrl = catUtils.getFallbackImage();
            }

            return catData;
          })
          .filter(cat => cat !== null);

        console.log(`✨ Generated ${generatedCats.length} cats with breed-specific images`);

        setCats(generatedCats);
        setFilteredCats(generatedCats);

        // Preload images for better UX (first 20 images)
        const imageUrls = generatedCats
          .slice(0, 20)
          .map(cat => cat.imageUrl)
          .filter(Boolean);

        if (imageUrls.length > 0) {
          catUtils.preloadImages(imageUrls, 5).then(() => {
            console.log('✅ Preloaded first 20 images');
          }).catch(err => {
            console.warn('Image preload had some errors:', err);
          });
        }

      } catch (error) {
        console.error('Error initializing cat data:', error);

        // Fallback to basic cat data if API fails completely
        const fallbackCats = catUtils.generateFallbackCatData();
        setCats(fallbackCats);
        setFilteredCats(fallbackCats);
      } finally {
        setLoading(false);
      }
    };

    initializeCats();
  }, []);

  // Apply filters
  useEffect(() => {
    let filtered = [...cats];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(cat => {
        const name = (cat.name || '').toLowerCase();
        const breed = (cat.breed || '').toLowerCase();
        return name.includes(searchTerm.toLowerCase()) ||
          breed.includes(searchTerm.toLowerCase());
      });
    }

    // Apply breed filter
    if (breedFilter) {
      filtered = filtered.filter(cat => cat.breed === breedFilter);
    }

    setFilteredCats(filtered);
  }, [cats, searchTerm, breedFilter]);

  // Get unique breeds for filter
  const getUniqueBreeds = useCallback(() => {
    return [...new Set(cats.map(cat => cat.breed))].sort();
  }, [cats]);

  // Search functionality
  const handleSearch = useCallback((term) => {
    setSearchTerm(term);
  }, []);

  // Filter functionality
  const handleFilter = useCallback((breed) => {
    setBreedFilter(breed);
  }, []);

  // Clear all filters
  const clearFilters = useCallback(() => {
    setSearchTerm('');
    setBreedFilter('');
  }, []);

  // Get statistics
  const getStats = useCallback(() => {
    return {
      total: cats.length,
      filtered: filteredCats.length
    };
  }, [cats, filteredCats]);

  // Generate fallback cat data
  const generateFallbackData = useCallback(() => {
    const catNames = [
      'Whiskers', 'Luna', 'Mittens', 'Shadow', 'Felix', 'Oliver', 'Milo', 'Leo', 'Max', 'Charlie',
      'Bella', 'Lucy', 'Daisy', 'Lily', 'Zoe', 'Chloe', 'Sophie', 'Nala', 'Cleo', 'Stella'
    ];

    const coatColors = [
      'Black', 'White', 'Orange', 'Gray', 'Brown', 'Cream', 'Calico', 'Tortoiseshell'
    ];

    const fallbackCats = [];
    for (let i = 0; i < 20; i++) {
      fallbackCats.push({
        id: `cat-${i + 1}`,
        name: catNames[i],
        breed: 'Mixed Breed',
        coatColor: coatColors[Math.floor(Math.random() * coatColors.length)],
        personality: 'Friendly and playful',
        rarity: 'common',
        imageUrl: catUtils.getFallbackImage(),
        temperament: ['Friendly'],
        origin: 'Unknown',
        lifeSpan: '12-15 years',
        weight: '8-12 lbs',
        description: 'A lovely mixed breed cat',
        affectionLevel: 3,
        energyLevel: 3,
        intelligence: 3,
        socialNeeds: 3
      });
    }
    return fallbackCats;
  }, []);

  return {
    // Data
    cats,
    filteredCats,
    catBreeds,
    loading,
    searchTerm,
    breedFilter,

    // Computed
    uniqueBreeds: getUniqueBreeds(),
    stats: getStats(),

    // Actions
    handleSearch,
    handleFilter,
    clearFilters,
    generateFallbackData
  };
};