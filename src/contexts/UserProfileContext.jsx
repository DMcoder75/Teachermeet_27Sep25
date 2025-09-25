import React, { createContext, useContext, useState, useEffect } from 'react';
import directusImageAPI from '../services/directusImageAPI';

const UserProfileContext = createContext();

export const useUserProfile = () => {
  const context = useContext(UserProfileContext);
  if (!context) {
    throw new Error('useUserProfile must be used within a UserProfileProvider');
  }
  return context;
};

export const UserProfileProvider = ({ children, user }) => {
  const [profileImages, setProfileImages] = useState({
    profile_photo_url: null,
    cover_photo_url: null
  });
  
  const [isLoading, setIsLoading] = useState(true);

  // Load saved images when user changes
  useEffect(() => {
    const loadUserImages = async () => {
      if (user?.id) {
        try {
          setIsLoading(true);
          
          // Load saved images from storage
          const savedProfilePhoto = directusImageAPI.getUserProfilePhoto(user.id, 'profile');
          const savedCoverPhoto = directusImageAPI.getUserProfilePhoto(user.id, 'cover');
          
          setProfileImages({
            profile_photo_url: savedProfilePhoto,
            cover_photo_url: savedCoverPhoto
          });
          
          console.log('User images loaded:', {
            profile: savedProfilePhoto ? 'Yes' : 'No',
            cover: savedCoverPhoto ? 'Yes' : 'No'
          });
          
        } catch (error) {
          console.error('Error loading user images:', error);
          setProfileImages({
            profile_photo_url: null,
            cover_photo_url: null
          });
        } finally {
          setIsLoading(false);
        }
      } else {
        setProfileImages({
          profile_photo_url: null,
          cover_photo_url: null
        });
        setIsLoading(false);
      }
    };

    loadUserImages();
  }, [user?.id]);

  // Update profile image
  const updateProfileImage = async (imageType, imageUrl) => {
    try {
      console.log(`Updating ${imageType} image in context:`, imageUrl ? 'Yes' : 'No');
      
      setProfileImages(prev => ({
        ...prev,
        [`${imageType}_photo_url`]: imageUrl
      }));

      // Trigger a re-render by updating the context
      return { success: true };
    } catch (error) {
      console.error('Error updating profile image in context:', error);
      return { success: false, error: error.message };
    }
  };

  // Get user avatar (profile photo with fallback)
  const getUserAvatar = (userId) => {
    // If userId is provided, load from localStorage directly
    if (userId) {
      const savedPhoto = directusImageAPI.getUserProfilePhoto(userId, 'profile');
      if (savedPhoto) {
        return savedPhoto;
      }
    }
    
    // Use context images
    if (profileImages.profile_photo_url) {
      return profileImages.profile_photo_url;
    }
    
    return null;
  };

  // Get user display name
  const getUserDisplayName = () => {
    if (user?.user_metadata?.first_name) {
      return `${user.user_metadata.first_name} ${user.user_metadata.last_name || ''}`.trim();
    }
    return user?.email?.split('@')[0] || 'User';
  };

  // Get user initials
  const getUserInitials = (userId) => {
    if (user?.user_metadata?.first_name) {
      const first = user.user_metadata.first_name.charAt(0).toUpperCase();
      const last = user.user_metadata?.last_name?.charAt(0).toUpperCase() || '';
      return first + last;
    }
    
    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }
    
    return 'JM'; // Default for James Miller
  };

  // Refresh images from storage
  const refreshImages = async () => {
    if (user?.id) {
      const savedProfilePhoto = directusImageAPI.getUserProfilePhoto(user.id, 'profile');
      const savedCoverPhoto = directusImageAPI.getUserProfilePhoto(user.id, 'cover');
      
      setProfileImages({
        profile_photo_url: savedProfilePhoto,
        cover_photo_url: savedCoverPhoto
      });
      
      console.log('Images refreshed from storage');
    }
  };

  // Clear all user images
  const clearUserImages = async () => {
    try {
      if (user?.id) {
        await directusImageAPI.clearUserImages(user.id);
        setProfileImages({
          profile_photo_url: null,
          cover_photo_url: null
        });
        console.log('All user images cleared');
        return { success: true };
      }
      return { success: false, error: 'No user ID' };
    } catch (error) {
      console.error('Error clearing user images:', error);
      return { success: false, error: error.message };
    }
  };

  // Get user cover image
  const getUserCoverImage = (userId) => {
    // If userId is provided, load from localStorage directly
    if (userId) {
      const savedCover = directusImageAPI.getUserProfilePhoto(userId, 'cover');
      if (savedCover) {
        return savedCover;
      }
    }
    
    // Use context images
    if (profileImages.cover_photo_url) {
      return profileImages.cover_photo_url;
    }
    
    return null;
  };

  const value = {
    profileImages,
    updateProfileImage,
    getUserAvatar,
    getUserCoverImage,
    getUserDisplayName,
    getUserInitials,
    refreshImages,
    clearUserImages,
    isLoading,
    user
  };

  return (
    <UserProfileContext.Provider value={value}>
      {children}
    </UserProfileContext.Provider>
  );
};

export default UserProfileContext;
