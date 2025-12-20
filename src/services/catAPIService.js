import axios from 'axios';
import { cacheService } from './cacheService';

const API_BASE_URL = 'https://api.thecatapi.com/v1';
const API_KEY = 'live_aQwJTOutBj8nCtbE3TXAIqgJKOmyBXiWvfbwzMNscAGon0AxbfpS47oNm6jKgYNM';

// Cache keys
const CACHE_KEYS = {
  BREEDS: 'cat_breeds',
  BREED_IMAGES: 'cat_breed_images', // Cache for breed-specific image pools
  IMAGE_POOL: 'cat_image_pool'
};

// Cache expiry (24 hours for breeds, 12 hours for breed images)
const CACHE_EXPIRY = {
  BREEDS: 24,
  BREED_IMAGES: 12,
  IMAGE_POOL: 12
};

// Number of images to fetch per breed for variety
const IMAGES_PER_BREED = 4;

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
   * Fetch multiple breed-specific images for a breed
   * This provides variety while maintaining breed accuracy
   */
  async fetchBreedImages(breedId, limit = IMAGES_PER_BREED) {
    try {
      const response = await this.retryRequest(() =>
        apiClient.get(`/images/search?breed_ids=${breedId}&limit=${limit}&size=med`)
      );
      return response.data;
    } catch (error) {
      console.error(`Error fetching images for breed ${breedId}:`, error);
      return [];
    }
  },

  /**
   * Fetch image pools for multiple breeds in parallel
   * This creates variety pools for each breed
   */
  async fetchBreedImagePools(breeds) {
    try {
      // Check cache first
      const cachedPools = cacheService.get(CACHE_KEYS.BREED_IMAGES, CACHE_EXPIRY.BREED_IMAGES);
      if (cachedPools) {
        console.log('📦 Using cached breed image pools');
        return cachedPools;
      }

      console.log(`🎨 Fetching image pools for ${breeds.length} breeds (${IMAGES_PER_BREED} images each)...`);
      const startTime = performance.now();

      // Fetch images for all breeds in parallel (in batches to avoid overwhelming the API)
      const BATCH_SIZE = 10; // Process 10 breeds at a time
      const imagePools = {};

      for (let i = 0; i < breeds.length; i += BATCH_SIZE) {
        const batch = breeds.slice(i, i + BATCH_SIZE);
        const batchPromises = batch.map(async breed => {
          const images = await this.fetchBreedImages(breed.id, IMAGES_PER_BREED);
          return { breedId: breed.id, images };
        });

        const batchResults = await Promise.all(batchPromises);

        // Store results
        batchResults.forEach(({ breedId, images }) => {
          if (images && images.length > 0) {
            imagePools[breedId] = images.map(img => img.url);
          }
        });

        // Small delay between batches to be nice to the API
        if (i + BATCH_SIZE < breeds.length) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      const endTime = performance.now();
      const duration = ((endTime - startTime) / 1000).toFixed(2);

      const poolCount = Object.keys(imagePools).length;
      console.log(`✅ Fetched image pools for ${poolCount} breeds in ${duration}s`);

      // Cache the image pools
      cacheService.set(CACHE_KEYS.BREED_IMAGES, imagePools);

      return imagePools;
    } catch (error) {
      console.error('Error fetching breed image pools:', error);

      // Try to return stale cache
      const staleCache = cacheService.get(CACHE_KEYS.BREED_IMAGES, 24 * 7);
      if (staleCache) {
        console.warn('⚠️ Using stale image pools cache');
        return staleCache;
      }

      return {};
    }
  },

  /**
   * Get a random image from a breed's image pool
   */
  getRandomBreedImage(imagePools, breedId) {
    const pool = imagePools[breedId];
    if (!pool || pool.length === 0) {
      return null;
    }
    return pool[Math.floor(Math.random() * pool.length)];
  },

  /**
   * Get cached image pools without fetching (for checking if we have variety available)
   */
  getCachedImagePools() {
    return cacheService.get(CACHE_KEYS.BREED_IMAGES, CACHE_EXPIRY.BREED_IMAGES);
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
   * Fetch all data with breed-specific image pools
   * This is the main optimization - parallel requests with breed variety
   */
  async fetchAllData() {
    try {
      console.log('🚀 Starting parallel data fetch with breed image pools...');
      const startTime = performance.now();

      // Fetch breeds (will use cache if available)
      const breeds = await this.fetchBreeds();

      // Fetch image pools for all breeds (will use cache if available)
      const imagePools = await this.fetchBreedImagePools(breeds);

      const endTime = performance.now();
      const duration = ((endTime - startTime) / 1000).toFixed(2);
      console.log(`✨ Data fetch completed in ${duration}s`);

      return {
        breeds,
        imagePools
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
      breedImagesValid: cacheService.isValid(CACHE_KEYS.BREED_IMAGES, CACHE_EXPIRY.BREED_IMAGES),
      imagesPerBreed: IMAGES_PER_BREED
    };
  }
};