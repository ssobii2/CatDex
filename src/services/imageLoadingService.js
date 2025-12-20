// Image loading service for optimized image handling
export const imageLoadingService = {
    // Track loaded images
    loadedImages: new Set(),
    loadingImages: new Map(),

    /**
     * Preload a single image
     * @param {string} url - Image URL to preload
     * @returns {Promise<string>} Promise that resolves with URL when loaded
     */
    preloadImage(url) {
        // Return existing promise if already loading
        if (this.loadingImages.has(url)) {
            return this.loadingImages.get(url);
        }

        // Return resolved promise if already loaded
        if (this.loadedImages.has(url)) {
            return Promise.resolve(url);
        }

        // Create new loading promise
        const promise = new Promise((resolve, reject) => {
            const img = new Image();

            img.onload = () => {
                this.loadedImages.add(url);
                this.loadingImages.delete(url);
                resolve(url);
            };

            img.onerror = () => {
                this.loadingImages.delete(url);
                reject(new Error(`Failed to load image: ${url}`));
            };

            img.src = url;
        });

        this.loadingImages.set(url, promise);
        return promise;
    },

    /**
     * Preload multiple images in batches
     * @param {string[]} urls - Array of image URLs
     * @param {number} batchSize - Number of images to load concurrently
     * @returns {Promise<string[]>} Promise that resolves with loaded URLs
     */
    async preloadImages(urls, batchSize = 5) {
        const results = [];

        for (let i = 0; i < urls.length; i += batchSize) {
            const batch = urls.slice(i, i + batchSize);
            const batchPromises = batch.map(url =>
                this.preloadImage(url).catch(err => {
                    console.warn('Image preload failed:', err);
                    return null;
                })
            );

            const batchResults = await Promise.all(batchPromises);
            results.push(...batchResults.filter(Boolean));
        }

        return results;
    },

    /**
     * Preload priority images (visible first)
     * @param {string[]} urls - Array of image URLs
     * @param {number} priorityCount - Number of priority images to load first
     * @returns {Promise<object>} Object with priority and remaining results
     */
    async preloadPriority(urls, priorityCount = 10) {
        const priorityUrls = urls.slice(0, priorityCount);
        const remainingUrls = urls.slice(priorityCount);

        // Load priority images first
        const priorityResults = await this.preloadImages(priorityUrls, 5);

        // Load remaining images in background
        const remainingPromise = this.preloadImages(remainingUrls, 3);

        return {
            priority: priorityResults,
            remaining: remainingPromise
        };
    },

    /**
     * Check if image is loaded
     * @param {string} url - Image URL
     * @returns {boolean} Whether image is loaded
     */
    isLoaded(url) {
        return this.loadedImages.has(url);
    },

    /**
     * Clear loaded images cache
     */
    clearCache() {
        this.loadedImages.clear();
        this.loadingImages.clear();
    },

    /**
     * Get loading statistics
     * @returns {object} Loading stats
     */
    getStats() {
        return {
            loaded: this.loadedImages.size,
            loading: this.loadingImages.size
        };
    }
};
