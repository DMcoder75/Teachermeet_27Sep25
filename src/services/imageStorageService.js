// Image Storage Service - Works with Firebase hosting
class ImageStorageService {
  constructor() {
    this.storageKey = 'teachermeet_images';
    this.userStorageKey = 'teachermeet_user_images';
  }

  // Convert blob to base64
  async blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  // Generate unique image ID
  generateImageId(userId, type) {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `${type}_${userId}_${timestamp}_${random}`;
  }

  // Save image to localStorage
  async saveImage(userId, blob, type = 'profile') {
    try {
      console.log(`Saving ${type} image for user:`, userId);

      // Convert blob to base64
      const base64 = await this.blobToBase64(blob);
      const imageId = this.generateImageId(userId, type);

      // Save to general images storage
      const allImages = this.getAllImages();
      allImages[imageId] = {
        id: imageId,
        userId: userId,
        type: type,
        data: base64,
        createdAt: new Date().toISOString(),
        size: blob.size
      };
      localStorage.setItem(this.storageKey, JSON.stringify(allImages));

      // Save to user-specific storage for quick access
      const userImages = this.getUserImages(userId);
      userImages[type] = {
        imageId: imageId,
        url: base64,
        createdAt: new Date().toISOString()
      };
      localStorage.setItem(`${this.userStorageKey}_${userId}`, JSON.stringify(userImages));

      console.log(`${type} image saved successfully:`, imageId);
      return {
        success: true,
        imageId: imageId,
        url: base64,
        type: type
      };

    } catch (error) {
      console.error('Error saving image:', error);
      throw new Error('Failed to save image');
    }
  }

  // Get all images from storage
  getAllImages() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.error('Error getting all images:', error);
      return {};
    }
  }

  // Get user-specific images
  getUserImages(userId) {
    try {
      const stored = localStorage.getItem(`${this.userStorageKey}_${userId}`);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.error('Error getting user images:', error);
      return {};
    }
  }

  // Get specific user image
  getUserImage(userId, type = 'profile') {
    try {
      const userImages = this.getUserImages(userId);
      return userImages[type]?.url || null;
    } catch (error) {
      console.error('Error getting user image:', error);
      return null;
    }
  }

  // Update user image
  async updateUserImage(userId, blob, type = 'profile') {
    return await this.saveImage(userId, blob, type);
  }

  // Delete user image
  deleteUserImage(userId, type = 'profile') {
    try {
      // Remove from user storage
      const userImages = this.getUserImages(userId);
      const imageInfo = userImages[type];
      
      if (imageInfo) {
        delete userImages[type];
        localStorage.setItem(`${this.userStorageKey}_${userId}`, JSON.stringify(userImages));

        // Remove from general storage
        const allImages = this.getAllImages();
        if (allImages[imageInfo.imageId]) {
          delete allImages[imageInfo.imageId];
          localStorage.setItem(this.storageKey, JSON.stringify(allImages));
        }

        console.log(`${type} image deleted for user:`, userId);
        return { success: true };
      }

      return { success: false, error: 'Image not found' };
    } catch (error) {
      console.error('Error deleting image:', error);
      return { success: false, error: error.message };
    }
  }

  // Get storage stats
  getStorageStats() {
    try {
      const allImages = this.getAllImages();
      const imageCount = Object.keys(allImages).length;
      
      let totalSize = 0;
      Object.values(allImages).forEach(img => {
        totalSize += img.size || 0;
      });

      return {
        imageCount,
        totalSize,
        totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2)
      };
    } catch (error) {
      console.error('Error getting storage stats:', error);
      return { imageCount: 0, totalSize: 0, totalSizeMB: '0.00' };
    }
  }

  // Clear all images for a user
  clearUserImages(userId) {
    try {
      const userImages = this.getUserImages(userId);
      const allImages = this.getAllImages();

      // Remove user images from general storage
      Object.values(userImages).forEach(imageInfo => {
        if (imageInfo.imageId && allImages[imageInfo.imageId]) {
          delete allImages[imageInfo.imageId];
        }
      });

      // Save updated general storage
      localStorage.setItem(this.storageKey, JSON.stringify(allImages));

      // Clear user storage
      localStorage.removeItem(`${this.userStorageKey}_${userId}`);

      console.log('All images cleared for user:', userId);
      return { success: true };
    } catch (error) {
      console.error('Error clearing user images:', error);
      return { success: false, error: error.message };
    }
  }

  // Cleanup old images (older than 30 days)
  cleanupOldImages() {
    try {
      const allImages = this.getAllImages();
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      let cleanedCount = 0;
      Object.entries(allImages).forEach(([imageId, imageData]) => {
        const createdAt = new Date(imageData.createdAt);
        if (createdAt < thirtyDaysAgo) {
          delete allImages[imageId];
          cleanedCount++;
        }
      });

      if (cleanedCount > 0) {
        localStorage.setItem(this.storageKey, JSON.stringify(allImages));
        console.log(`Cleaned up ${cleanedCount} old images`);
      }

      return { success: true, cleanedCount };
    } catch (error) {
      console.error('Error cleaning up images:', error);
      return { success: false, error: error.message };
    }
  }
}

// Export singleton instance
const imageStorageService = new ImageStorageService();
export default imageStorageService;
