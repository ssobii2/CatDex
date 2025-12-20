// Cache service for managing localStorage with expiry
const CACHE_VERSION = '1.0';
const CACHE_PREFIX = 'catdex_';

export const cacheService = {
    /**
     * Get cached data if it exists and is valid
     * @param {string} key - Cache key
     * @param {number} expiryHours - Hours until cache expires (default: 24)
     * @returns {any|null} Cached data or null if expired/missing
     */
    get(key, expiryHours = 24) {
        try {
            const cacheKey = `${CACHE_PREFIX}${key}`;
            const cached = localStorage.getItem(cacheKey);

            if (!cached) {
                return null;
            }

            const { data, timestamp, version } = JSON.parse(cached);

            // Check version
            if (version !== CACHE_VERSION) {
                this.remove(key);
                return null;
            }

            // Check expiry
            const now = Date.now();
            const expiryMs = expiryHours * 60 * 60 * 1000;

            if (now - timestamp > expiryMs) {
                this.remove(key);
                return null;
            }

            return data;
        } catch (error) {
            console.warn('Cache get error:', error);
            return null;
        }
    },

    /**
     * Set data in cache with timestamp
     * @param {string} key - Cache key
     * @param {any} data - Data to cache
     * @returns {boolean} Success status
     */
    set(key, data) {
        try {
            const cacheKey = `${CACHE_PREFIX}${key}`;
            const cacheData = {
                data,
                timestamp: Date.now(),
                version: CACHE_VERSION
            };

            localStorage.setItem(cacheKey, JSON.stringify(cacheData));
            return true;
        } catch (error) {
            console.warn('Cache set error:', error);
            // Handle quota exceeded
            if (error.name === 'QuotaExceededError') {
                this.clearOldest();
                // Try again
                try {
                    const cacheKey = `${CACHE_PREFIX}${key}`;
                    const cacheData = {
                        data,
                        timestamp: Date.now(),
                        version: CACHE_VERSION
                    };
                    localStorage.setItem(cacheKey, JSON.stringify(cacheData));
                    return true;
                } catch (retryError) {
                    console.error('Cache set failed after cleanup:', retryError);
                    return false;
                }
            }
            return false;
        }
    },

    /**
     * Check if cache is valid without retrieving data
     * @param {string} key - Cache key
     * @param {number} expiryHours - Hours until cache expires
     * @returns {boolean} Whether cache is valid
     */
    isValid(key, expiryHours = 24) {
        try {
            const cacheKey = `${CACHE_PREFIX}${key}`;
            const cached = localStorage.getItem(cacheKey);

            if (!cached) {
                return false;
            }

            const { timestamp, version } = JSON.parse(cached);

            if (version !== CACHE_VERSION) {
                return false;
            }

            const now = Date.now();
            const expiryMs = expiryHours * 60 * 60 * 1000;

            return now - timestamp <= expiryMs;
        } catch (error) {
            return false;
        }
    },

    /**
     * Remove specific cache entry
     * @param {string} key - Cache key to remove
     */
    remove(key) {
        try {
            const cacheKey = `${CACHE_PREFIX}${key}`;
            localStorage.removeItem(cacheKey);
        } catch (error) {
            console.warn('Cache remove error:', error);
        }
    },

    /**
     * Clear all cache entries
     */
    clearAll() {
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith(CACHE_PREFIX)) {
                    localStorage.removeItem(key);
                }
            });
        } catch (error) {
            console.warn('Cache clear error:', error);
        }
    },

    /**
     * Clear oldest cache entries to free up space
     */
    clearOldest() {
        try {
            const keys = Object.keys(localStorage);
            const cacheEntries = [];

            keys.forEach(key => {
                if (key.startsWith(CACHE_PREFIX)) {
                    try {
                        const cached = JSON.parse(localStorage.getItem(key));
                        cacheEntries.push({
                            key,
                            timestamp: cached.timestamp || 0
                        });
                    } catch (e) {
                        // Invalid entry, remove it
                        localStorage.removeItem(key);
                    }
                }
            });

            // Sort by timestamp and remove oldest 25%
            cacheEntries.sort((a, b) => a.timestamp - b.timestamp);
            const removeCount = Math.ceil(cacheEntries.length * 0.25);

            for (let i = 0; i < removeCount; i++) {
                localStorage.removeItem(cacheEntries[i].key);
            }
        } catch (error) {
            console.warn('Cache cleanup error:', error);
        }
    },

    /**
     * Get cache statistics
     * @returns {object} Cache stats
     */
    getStats() {
        try {
            const keys = Object.keys(localStorage);
            const cacheKeys = keys.filter(key => key.startsWith(CACHE_PREFIX));

            let totalSize = 0;
            cacheKeys.forEach(key => {
                const item = localStorage.getItem(key);
                totalSize += item.length;
            });

            return {
                entries: cacheKeys.length,
                sizeKB: (totalSize / 1024).toFixed(2),
                version: CACHE_VERSION
            };
        } catch (error) {
            return { entries: 0, sizeKB: 0, version: CACHE_VERSION };
        }
    }
};
