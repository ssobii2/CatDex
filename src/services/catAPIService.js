import axios from 'axios';
import { cacheService } from './cacheService';

const API_BASE_URL = 'https://api.thecatapi.com/v1';
const API_KEY = 'live_aQwJTOutBj8nCtbE3TXAIqgJKOmyBXiWvfbwzMNscAGon0AxbfpS47oNm6jKgYNM';

// Cache keys
const CACHE_KEYS = {
  BREEDS: 'cat_breeds',
  IMAGES: 'cat_images'
};

// Cache expiry (24 hours for breeds, 1 hour for random images)
const CACHE_EXPIRY = {
  BREEDS: 24,
  IMAGES: 1
};

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'x-api-key': API_KEY,
  },
  timeout: 10000 // 10 second timeout
});

export const catAPIService = {
  /**
   * Fetch all cat breeds with caching
   * Uses breed reference_image_id for correct breed images
   */
  async fetchBreeds() {
    try {
      // Check cache first
      const cached = cacheService.get(CACHE_KEYS.BREEDS, CACHE_EXPIRY.BREEDS);
      if (cached) {
        console.log('📦 Using cached breeds data');
        return cached;
      }

      console.log('🌐 Fetching breeds from API...');
      const response = await this.retryRequest(() => apiClient.get('/breeds'));
      const breeds = response.data;

      // Process breeds to include proper image URLs from reference_image_id
      const breedsWithImages = breeds.map(breed => ({
        ...breed,
        referenceImageUrl: breed.reference_image_id
          ? `https://cdn2.thecatapi.com/images/${breed.reference_image_id}.jpg`
          : null
      }));

      // Cache the processed breeds
      cacheService.set(CACHE_KEYS.BREEDS, breedsWithImages);
      console.log(`✅ Fetched and cached ${breedsWithImages.length} breeds`);

      return breedsWithImages;
    } catch (error) {
      console.error('Error fetching breeds:', error);

      // Try to return stale cache on error
      const staleCache = cacheService.get(CACHE_KEYS.BREEDS, 24 * 7); // 7 days
      if (staleCache) {
        console.warn('⚠️ Using stale cache due to API error');
        return staleCache;
      }

      throw error;
    }
  },

  /**
   * Fetch breed-specific images for a breed
   */
  async fetchBreedImages(breedId, limit = 10) {
    try {
      const response = await this.retryRequest(() =>
        apiClient.get(`/images/search?breed_ids=${breedId}&limit=${limit}&size=med`)
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching breed images:', error);
      return [];
    }
  },

  /**
   * Fetch random cat images (used as fallback)
   */
  async fetchRandomImages(limit = 25) {
    try {
      const response = await this.retryRequest(() =>
        apiClient.get(`/images/search?limit=${limit}&size=med`)
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching random images:', error);
      return [];
    }
  },

  /**
   * Fetch all data in parallel (breeds with their images)
   * This is the main optimization - parallel requests instead of sequential
   */
  async fetchAllData() {
    try {
      console.log('🚀 Starting parallel data fetch...');
      const startTime = performance.now();

      // Fetch breeds (will use cache if available)
      const breeds = await this.fetchBreeds();

      // Breeds already have reference image URLs, so we're done!
      const endTime = performance.now();
      const duration = ((endTime - startTime) / 1000).toFixed(2);
      console.log(`✨ Data fetch completed in ${duration}s`);

      return {
        breeds,
        images: [] // Not needed since we use reference images
      };
    } catch (error) {
      console.error('Error fetching all data:', error);
      throw error;
    }
  },

  /**
   * Retry failed requests with exponential backoff
   */
  async retryRequest(requestFn, maxRetries = 3) {
    let lastError;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        return await requestFn();
      } catch (error) {
        lastError = error;

        // Don't retry on 4xx errors (client errors)
        if (error.response && error.response.status >= 400 && error.response.status < 500) {
          throw error;
        }

        // Wait before retrying (exponential backoff)
        if (attempt < maxRetries - 1) {
          const delay = Math.min(1000 * Math.pow(2, attempt), 5000);
          console.warn(`⏳ Retry attempt ${attempt + 1} after ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    throw lastError;
  },

  /**
   * Get fallback images pool
   */
  getFallbackImages() {
    return [
      'https://cdn2.thecatapi.com/images/MTYwMjMwMQ.jpg',
      'https://cdn2.thecatapi.com/images/9j5.jpg',
      'https://cdn2.thecatapi.com/images/a4h.jpg',
      'https://cdn2.thecatapi.com/images/4lE.jpg',
      'https://cdn2.thecatapi.com/images/3Ti.jpg',
      'https://cdn2.thecatapi.com/images/40f.jpg',
      'https://cdn2.thecatapi.com/images/j7.jpg',
      'https://cdn2.thecatapi.com/images/a3c.jpg',
      'https://cdn2.thecatapi.com/images/bz0.jpg',
      'https://cdn2.thecatapi.com/images/8hv.jpg',
      'https://cdn2.thecatapi.com/images/4lV.jpg',
      'https://cdn2.thecatapi.com/images/ML.jpg',
      'https://cdn2.thecatapi.com/images/14o.jpg',
      'https://cdn2.thecatapi.com/images/k1.jpg',
      'https://cdn2.thecatapi.com/images/15i.jpg'
    ];
  },

  /**
   * Clear all caches
   */
  clearCache() {
    cacheService.clearAll();
    console.log('🗑️ Cache cleared');
  },

  /**
   * Get cache statistics
   */
  getCacheStats() {
    return {
      ...cacheService.getStats(),
      breedsValid: cacheService.isValid(CACHE_KEYS.BREEDS, CACHE_EXPIRY.BREEDS),
      imagesValid: cacheService.isValid(CACHE_KEYS.IMAGES, CACHE_EXPIRY.IMAGES)
    };
  }
};