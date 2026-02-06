/**
 * API Integration Guide and Examples
 * This file provides examples and utilities for connecting to the StyleAI backend
 */

// =============================================================================
// BASIC API SETUP
// =============================================================================

/**
 * Create a service file: src/services/apiService.js
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class StyleAIAPI {
  /**
   * Analyze styling preferences
   * @param {File} imageFile - Uploaded image file
   * @param {string} gender - User's gender preference
   * @param {string} dressCode - Dress code preference
   * @returns {Promise<Object>} Analysis results
   */
  static async analyzeStyle(imageFile, gender, dressCode) {
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('gender', gender);
    formData.append('dressCode', dressCode);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/analyze-styling`,
        {
          method: 'POST',
          body: formData,
          headers: {
            // Don't set Content-Type for FormData - browser handles it
            'Accept': 'application/json',
          }
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || `HTTP Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  /**
   * Get skin tone information
   * @param {string} skinTone - Detected skin tone
   * @returns {Promise<Object>} Skin tone details
   */
  static async getSkinToneInfo(skinTone) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/skin-tone/${skinTone}`,
        { method: 'GET' }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch skin tone info: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Skin Tone API Error:', error);
      throw error;
    }
  }

  /**
   * Get shopping recommendations
   * @param {Object} filters - Filter options (skinTone, gender, priceRange, etc.)
   * @returns {Promise<Array>} Array of product recommendations
   */
  static async getShoppingRecommendations(filters = {}) {
    try {
      const queryString = new URLSearchParams(filters).toString();
      const response = await fetch(
        `${API_BASE_URL}/api/shopping/recommendations?${queryString}`,
        { method: 'GET' }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch recommendations: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Shopping API Error:', error);
      throw error;
    }
  }
}

export default StyleAIAPI;

// =============================================================================
// USAGE IN REACT COMPONENTS
// =============================================================================

/**
 * Example usage in App.jsx:
 */

/**
import StyleAIAPI from './services/apiService'

// In handlePreferencesSubmit function:
const handlePreferencesSubmit = async () => {
  if (!gender || !dressCode) {
    setError('Please select both gender and dress code')
    return
  }

  setLoading(true)
  setError(null)

  try {
    const results = await StyleAIAPI.analyzeStyle(
      uploadedImage.file,
      gender,
      dressCode
    )
    
    setAnalysisResults(results)
    setCurrentStep('results')
  } catch (err) {
    setError(err.message || 'Failed to analyze styling')
  } finally {
    setLoading(false)
  }
}
*/

// =============================================================================
// ENVIRONMENT VARIABLES
// =============================================================================

/**
 * Create .env.local file in project root:
 * 
 * Development:
 * VITE_API_URL=http://localhost:8000
 * 
 * Production:
 * VITE_API_URL=https://api.styleai.com
 * 
 * Access in code:
 * const apiUrl = import.meta.env.VITE_API_URL
 */

// =============================================================================
// ERROR HANDLING BEST PRACTICES
// =============================================================================

const handleApiError = (error) => {
  if (error instanceof TypeError) {
    // Network error
    return 'Network error. Please check your connection.';
  }
  
  if (error.message.includes('HTTP Error')) {
    // HTTP error
    if (error.message.includes('400')) {
      return 'Invalid input. Please check your data.';
    }
    if (error.message.includes('401')) {
      return 'Unauthorized. Please log in again.';
    }
    if (error.message.includes('500')) {
      return 'Server error. Please try again later.';
    }
  }
  
  return error.message || 'An unexpected error occurred.';
};

// =============================================================================
// MOCK DATA FOR TESTING
// =============================================================================

/**
 * Mock API response for development/testing
 * Use when backend is not ready
 */

const mockAnalysisResponse = {
  skinTone: 'medium',
  colorPalette: {
    primary: '#d4a574',
    secondary: '#8b6f47',
    accent: '#e8a87c',
    neutral: '#a69584',
    background: '#faf6f1'
  },
  outfitRecommendations: {
    overall: 'Balance warm tones with earthy textures for a sophisticated look',
    tops: [
      'Warm cream colored blouses',
      'Burnt orange sweaters',
      'Gold-toned metallic tops',
      'Warm beige structured shirts'
    ],
    bottoms: [
      'Chocolate brown tailored trousers',
      'Warm tan chinos',
      'Terracotta colored pants',
      'Khaki skirts'
    ],
    footwear: [
      'Camel colored loafers',
      'Brown leather shoes',
      'Tan ankle boots',
      'Cognac colored heels'
    ]
  },
  hairstyleSuggestions: 'Warm honey highlights would complement your skin tone beautifully. Consider warm-toned hair colors like caramel, honey blonde, or warm auburn.',
  accessories: [
    'Gold jewelry over silver',
    'Warm-toned scarves (oranges, browns, golds)',
    'Leather bags in warm browns',
    'Tortoiseshell sunglasses',
    'Copper-toned belts'
  ],
  shoppingLinks: [
    {
      name: 'Warm Toned Formal Blazer',
      category: 'Formal Wear',
      price: 4999,
      platform: 'Amazon',
      url: 'https://www.amazon.in/search',
      imageUrl: 'https://via.placeholder.com/200'
    },
    {
      name:' Terracotta Casual Shirt',
      category: 'Casual Wear',
      price: 1999,
      platform: 'Flipkart',
      url: 'https://www.flipkart.com',
      imageUrl: 'https://via.placeholder.com/200'
    },
    {
      name: 'Gold Statement Earrings',
      category: 'Accessories',
      price: 899,
      platform: 'Amazon',
      url: 'https://www.amazon.in',
      imageUrl: 'https://via.placeholder.com/200'
    }
  ]
};

// =============================================================================
// RETRY LOGIC FOR FAILED REQUESTS
// =============================================================================

/**
 * Retry API call with exponential backoff
 */
const retryApiCall = async (
  apiFunction,
  maxRetries = 3,
  delayMs = 1000
) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await apiFunction();
    } catch (error) {
      if (attempt === maxRetries) {
        throw error;
      }
      
      const delay = delayMs * Math.pow(2, attempt - 1);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

// Usage:
/**
const results = await retryApiCall(
  () => StyleAIAPI.analyzeStyle(image, gender, dressCode),
  3,
  1000
);
*/

// =============================================================================
// CACHING STRATEGY
// =============================================================================

/**
 * Simple cache for API responses
 */
class APICache {
  constructor(ttl = 3600000) { // 1 hour default
    this.cache = new Map();
    this.ttl = ttl;
  }

  set(key, value) {
    this.cache.set(key, {
      value,
      timestamp: Date.now()
    });
  }

  get(key) {
    const item = this.cache.get(key);
    
    if (!item) return null;
    
    if (Date.now() - item.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return item.value;
  }

  clear() {
    this.cache.clear();
  }
}

const apiCache = new APICache();

// =============================================================================
// REQUEST TIMEOUT HANDLING
// =============================================================================

/**
 * Fetch with timeout
 */
const fetchWithTimeout = (url, options = {}, timeoutMs = 30000) => {
  return Promise.race([
    fetch(url, options),
    new Promise((_, reject) =>
      setTimeout(
        () => reject(new Error('Request timeout')),
        timeoutMs
      )
    )
  ]);
};

// =============================================================================
// RATE LIMITING (Client-side)
// =============================================================================

/**
 * Simple rate limiter
 */
class RateLimiter {
  constructor(maxRequests = 10, windowMs = 60000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.requests = [];
  }

  async checkLimit() {
    const now = Date.now();
    
    // Remove old requests outside the window
    this.requests = this.requests.filter(
      time => now - time < this.windowMs
    );
    
    if (this.requests.length >= this.maxRequests) {
      const oldestRequest = this.requests[0];
      const waitTime = this.windowMs - (now - oldestRequest);
      throw new Error(
        `Rate limit exceeded. Wait ${Math.ceil(waitTime / 1000)}s`
      );
    }
    
    this.requests.push(now);
  }
}

const rateLimiter = new RateLimiter(10, 60000); // 10 requests per minute

// =============================================================================
// MONITORING & LOGGING
// =============================================================================

/**
 * API call logger
 */
const logApiCall = (method, endpoint, status, duration) => {
  console.log(
    `[API] ${method} ${endpoint} - ${status} (${duration}ms)`
  );
  
  // Send to analytics/monitoring service
  if (window.analyticsEvent) {
    window.analyticsEvent('api_call', {
      method,
      endpoint,
      status,
      duration
    });
  }
};

// =============================================================================
// EXPORT ALL UTILITIES
// =============================================================================

export {
  StyleAIAPI,
  handleApiError,
  retryApiCall,
  APICache,
  fetchWithTimeout,
  RateLimiter,
  logApiCall,
  mockAnalysisResponse,
  apiCache,
  rateLimiter
};
