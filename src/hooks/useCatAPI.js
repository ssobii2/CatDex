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

        // Fetch breeds first (fast - uses cache if available)
        const breeds = await catAPIService.fetchBreeds();
        setCatBreeds(breeds);

        // Check if we have cached image pools
        const cachedImagePools = catAPIService.getCachedImagePools();

        // Generate cats immediately with best available images
        const generatedCats = breeds
          .map(breed => {
            const catData = catUtils.generateCatData(breed);
            if (!catData) return null;

            // If we have cached pools, use random image from pool
            if (cachedImagePools && cachedImagePools[breed.id]) {
              const randomImage = catAPIService.getRandomBreedImage(cachedImagePools, breed.id);
              catData.imageUrl = randomImage || breed.referenceImageUrl || catUtils.getFallbackImage();
            } else if (breed.referenceImageUrl) {
              // Use reference image for fast display
              catData.imageUrl = breed.referenceImageUrl;
            } else if (breed.image && breed.image.url) {
              catData.imageUrl = breed.image.url;
            } else {
              catData.imageUrl = catUtils.getFallbackImage();
            }

            return catData;
          })
          .filter(cat => cat !== null);

        console.log(`✨ Generated ${generatedCats.length} cats ${cachedImagePools ? 'with varying breed-specific images' : 'with reference images'}`);

        setCats(generatedCats);
        setFilteredCats(generatedCats);
        setLoading(false); // Stop loading here for fast display

        // Preload first 20 images for better UX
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

        // If we don't have cached pools, fetch them in background for next time
        if (!cachedImagePools) {
          console.log('🎨 Fetching image pools in background for future variety...');
          catAPIService.fetchBreedImagePools(breeds).then(imagePools => {
            console.log('✅ Image pools cached for next visit!');
            // Don't update the UI - these will be used on next page load
          }).catch(err => {
            console.warn('Background image pool fetch failed:', err);
          });
        }

      } catch (error) {
        console.error('Error initializing cat data:', error);

        // Fallback to basic cat data if API fails completely
        const fallbackCats = catUtils.generateFallbackCatData();
        setCats(fallbackCats);
        setFilteredCats(fallbackCats);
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