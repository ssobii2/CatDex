import axios from 'axios';

const API_BASE_URL = 'https://api.thecatapi.com/v1';
const API_KEY = 'live_aQwJTOutBj8nCtbE3TXAIqgJKOmyBXiWvfbwzMNscAGon0AxbfpS47oNm6jKgYNM';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'x-api-key': API_KEY,
  },
});

export const catAPIService = {
  // Fetch all cat breeds
  async fetchBreeds() {
    try {
      const response = await apiClient.get('/breeds');
      return response.data;
    } catch (error) {
      console.error('Error fetching breeds:', error);
      throw error;
    }
  },

  // Fetch random cat images
  async fetchRandomImages(limit = 25) {
    try {
      const response = await apiClient.get(`/images/search?limit=${limit}&size=med`);
      return response.data;
    } catch (error) {
      console.error('Error fetching random images:', error);
      throw error;
    }
  },

  // Fetch breed-specific images (if needed in future)
  async fetchBreedImages(breedId, limit = 10) {
    try {
      const response = await apiClient.get(`/images/search?breed_ids=${breedId}&limit=${limit}&size=med`);
      return response.data;
    } catch (error) {
      console.error('Error fetching breed images:', error);
      throw error;
    }
  },

  // Get fallback images pool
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

  // Batch fetch images efficiently
  async fetchImagesInBatches(totalCats) {
    const BATCH_SIZE = 100; // API limit per request
    const batches = Math.ceil(totalCats / BATCH_SIZE);

    try {
      const imagePromises = [];
      for (let i = 0; i < batches; i++) {
        const remainingCats = Math.min(BATCH_SIZE, totalCats - (i * BATCH_SIZE));
        imagePromises.push(this.fetchRandomImages(remainingCats));
      }

      const imageBatches = await Promise.all(imagePromises);
      return imageBatches.flat();
    } catch (error) {
      console.warn('Error fetching images in batches, using fallback images:', error);
      return this.getFallbackImages();
    }
  }
};