// Utility functions for cat data processing
import { cacheService } from '../services/cacheService';

export const catUtils = {
  // Calculate rarity based on breed characteristics
  calculateRarity(breed) {
    let rarityScore = 1;

    if (breed.rare) rarityScore += 2;
    if (breed.experimental) rarityScore += 1;
    if (breed.hairless) rarityScore += 1;
    if (breed.suppressed_tail) rarityScore += 1;
    if (breed.short_legs) rarityScore += 1;
    if (breed.natural) rarityScore -= 1;

    const rarity = rarityScore >= 4 ? 'legendary' :
      rarityScore >= 3 ? 'epic' :
        rarityScore >= 2 ? 'rare' :
          rarityScore >= 1 ? 'uncommon' : 'common';

    return rarity;
  },

  // Generate personality description based on breed traits
  generatePersonality(breed) {
    const personalities = [];

    if (breed.temperament) {
      personalities.push(...breed.temperament.split(', ').slice(0, 2));
    }

    if (breed.affection_level >= 4) personalities.push('Extremely affectionate');
    else if (breed.affection_level <= 2) personalities.push('Independent');
    else personalities.push('Moderately affectionate');

    if (breed.energy_level >= 4) personalities.push('High energy');
    else if (breed.energy_level <= 2) personalities.push('Low energy');
    else personalities.push('Moderate energy');

    return personalities.slice(0, 3).join(', ');
  },

  // Convert level number to display text
  getLevelDisplay(level) {
    const levelMap = {
      1: 'Very Low',
      2: 'Low',
      3: 'Medium',
      4: 'High',
      5: 'Very High'
    };
    return levelMap[level] || 'Medium';
  },

  // Get random cat emoji
  getCatEmoji() {
    const catEmojis = ['🐱', '😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿', '😾'];
    return catEmojis[Math.floor(Math.random() * catEmojis.length)];
  },

  // Generate cat data from breed information
  generateCatData(breed) {
    if (!breed.id || !breed.name) {
      return null;
    }

    return {
      id: breed.id,
      name: breed.name,
      breed: breed.name,
      breedData: breed,
      imageUrl: catUtils.getFallbackImage(),
      personality: catUtils.generatePersonality(breed),
      rarity: catUtils.calculateRarity(breed),
      temperament: breed.temperament ? breed.temperament.split(', ') : [],
      origin: breed.origin,
      lifeSpan: breed.life_span,
      weight: breed.weight ? `${breed.weight.imperial} lbs` : null,
      description: breed.description,
      affectionLevel: breed.affection_level,
      energyLevel: breed.energy_level,
      intelligence: breed.intelligence,
      socialNeeds: breed.social_needs,
      strangerFriendly: breed.stranger_friendly,
      childFriendly: breed.child_friendly,
      dogFriendly: breed.dog_friendly,
      grooming: breed.grooming,
      healthIssues: breed.health_issues,
      sheddingLevel: breed.shedding_level,
      vocalisation: breed.vocalisation,
      experimental: breed.experimental,
      hairless: breed.hairless,
      natural: breed.natural,
      rare: breed.rare,
      suppressedTail: breed.suppressed_tail,
      shortLegs: breed.short_legs,
      wikipediaUrl: breed.wikipedia_url,
      hypoallergenic: breed.hypoallergenic,
      adaptability: breed.adaptability
    };
  },

  // Get fallback image from pool
  getFallbackImage() {
    const fallbackImages = [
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
    return fallbackImages[Math.floor(Math.random() * fallbackImages.length)];
  },

  // Apply images to cats with consistent assignment
  applyImagesToCats(cats, images) {
    if (!images || images.length === 0) {
      return cats;
    }

    return cats.map((cat, index) => {
      const imageIndex = index % images.length;
      if (images[imageIndex] && images[imageIndex].url) {
        return {
          ...cat,
          imageUrl: images[imageIndex].url
        };
      }
      return cat;
    });
  },

  // Shuffle array for randomization
  shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  },

  // Debounce function for search
  debounce(func, delay) {
    let timeoutId;
    return function (...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
  },

  // Get rarity class name for styling
  getRarityClass(rarity) {
    return `rarity-${rarity}`;
  },

  // Get rarity display text
  getRarityDisplay(rarity) {
    return rarity.charAt(0).toUpperCase() + rarity.slice(1);
  },

  // Format collection data for export
  formatCollectionForExport(collectedCats, totalCats) {
    return {
      collectedCats: Array.from(collectedCats),
      totalCats: totalCats,
      collectionDate: new Date().toISOString()
    };
  },

  // Validate collection data on import
  validateImportData(data) {
    try {
      const parsed = typeof data === 'string' ? JSON.parse(data) : data;
      return parsed.collectedCats && Array.isArray(parsed.collectedCats);
    } catch (error) {
      console.error('Invalid import data:', error);
      return false;
    }
  },

  // Cache management utilities
  getCachedData(key, expiryHours = 24) {
    return cacheService.get(key, expiryHours);
  },

  setCachedData(key, data) {
    return cacheService.set(key, data);
  },

  isCacheValid(key, expiryHours = 24) {
    return cacheService.isValid(key, expiryHours);
  },

  clearCache() {
    cacheService.clearAll();
  },

  // Build breed image URL from reference ID
  buildBreedImageUrl(referenceImageId) {
    if (!referenceImageId) {
      return null;
    }
    return `https://cdn2.thecatapi.com/images/${referenceImageId}.jpg`;
  },

  // Preload single image
  preloadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(url);
      img.onerror = () => reject(new Error(`Failed to load: ${url}`));
      img.src = url;
    });
  },

  // Preload multiple images in batches
  async preloadImages(urls, batchSize = 5) {
    const results = [];

    for (let i = 0; i < urls.length; i += batchSize) {
      const batch = urls.slice(i, i + batchSize);
      const batchPromises = batch.map(url =>
        this.preloadImage(url).catch(() => null)
      );

      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults.filter(Boolean));
    }

    return results;
  }
};