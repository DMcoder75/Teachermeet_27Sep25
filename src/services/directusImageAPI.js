// Enhanced Image API Service using ImageStorageService
import imageStorageService from './imageStorageService';

class DirectusImageAPI {
  constructor() {
    this.storageService = imageStorageService;
  }

  // Upload profile photo
  async uploadProfilePhoto(userId, blob) {
    try {
      console.log('Uploading profile photo...');
      const result = await this.storageService.saveImage(userId, blob, 'profile');
      
      if (result.success) {
        console.log('Profile photo uploaded successfully');
        return {
          success: true,
          url: result.url,
          imageId: result.imageId
        };
      } else {
        throw new Error('Failed to save profile photo');
      }
    } catch (error) {
      console.error('Error uploading profile photo:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Upload cover photo
  async uploadCoverPhoto(userId, blob) {
    try {
      console.log('Uploading cover photo...');
      const result = await this.storageService.saveImage(userId, blob, 'cover');
      
      if (result.success) {
        console.log('Cover photo uploaded successfully');
        return {
          success: true,
          url: result.url,
          imageId: result.imageId
        };
      } else {
        throw new Error('Failed to save cover photo');
      }
    } catch (error) {
      console.error('Error uploading cover photo:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get user profile photo
  getUserProfilePhoto(userId, type = 'profile') {
    try {
      return this.storageService.getUserImage(userId, type);
    } catch (error) {
      console.error('Error getting user profile photo:', error);
      return null;
    }
  }

  // Update user profile photo URL (for compatibility)
  async updateUserProfilePhoto(userId, photoUrl, type = 'profile') {
    try {
      // This method is for compatibility - the actual saving is done in upload methods
      console.log(`User ${type} photo updated:`, photoUrl ? 'Yes' : 'No');
      return { success: true };
    } catch (error) {
      console.error('Error updating user profile photo:', error);
      return { success: false, error: error.message };
    }
  }

  // Delete user photo
  async deleteUserPhoto(userId, type = 'profile') {
    try {
      return this.storageService.deleteUserImage(userId, type);
    } catch (error) {
      console.error('Error deleting user photo:', error);
      return { success: false, error: error.message };
    }
  }

  // Get all user images
  getUserImages(userId) {
    try {
      return this.storageService.getUserImages(userId);
    } catch (error) {
      console.error('Error getting user images:', error);
      return {};
    }
  }

  // Get storage statistics
  getStorageStats() {
    return this.storageService.getStorageStats();
  }

  // Clear all user images
  clearUserImages(userId) {
    return this.storageService.clearUserImages(userId);
  }
}

// Export singleton instance
const directusImageAPI = new DirectusImageAPI();
export default directusImageAPI;
