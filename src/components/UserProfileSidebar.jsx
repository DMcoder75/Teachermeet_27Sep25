import React, { useState, useEffect } from 'react';
import { useUserProfile } from '../contexts/UserProfileContext';
import profileAPI from '../services/profileAPI';
import { 
  Users, 
  BookOpen, 
  Calendar, 
  MessageSquare 
} from 'lucide-react';

function UserProfileSidebar({ user }) {
  const { getUserAvatar, getUserCoverImage, getUserInitials } = useUserProfile();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load profile data from database
  useEffect(() => {
    const loadProfileData = async () => {
      if (user?.id) {
        try {
          setLoading(true);
          const data = await profileAPI.getUserProfile(user.id);
          setProfileData(data);
        } catch (error) {
          console.error('Error loading profile data:', error);
          setProfileData(null);
        } finally {
          setLoading(false);
        }
      }
    };

    loadProfileData();
  }, [user?.id]);

  return (
    <div className="col-span-3 space-y-4">
      {/* User Profile Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="h-16 relative overflow-hidden">
          {profileData?.cover_photo_url || getUserCoverImage(user?.id) ? (
            <img 
              src={profileData?.cover_photo_url || getUserCoverImage(user?.id)} 
              alt="Cover" 
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-blue-500 to-purple-600"></div>
          )}
        </div>
        <div className="px-4 pb-4 -mt-8 relative z-10">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center border-4 border-white overflow-hidden relative z-20">
            {profileData?.profile_photo_url || getUserAvatar(user?.id) ? (
              <img 
                src={profileData?.profile_photo_url || getUserAvatar(user?.id)} 
                alt="Profile" 
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-white text-lg font-medium">
                {getUserInitials(user?.id) || profileData?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'JM'}
              </span>
            )}
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mt-2">
            {profileData?.name || 
             (user?.user_metadata?.first_name ? 
               `${user.user_metadata.first_name} ${user.user_metadata.last_name || ''}`.trim() : 
               'James Miller')}
          </h3>
          <p className="text-sm text-gray-600">
            {profileData?.title || profileData?.job_title || 'Professional Educator'}
          </p>
          
          {/* Profile Summary */}
          {(profileData?.bio || profileData?.summary) && (
            <p className="text-sm text-gray-600 mt-2 line-clamp-2">
              {profileData.bio || profileData.summary}
            </p>
          )}
          
          <div className="flex justify-between text-sm text-gray-500 mt-3">
            <div>
              <span className="text-gray-700 font-medium">
                {profileData?.profile_analytics?.[0]?.profile_views || 
                 profileData?.profile_views || 
                 '42'}
              </span>
              <p>Profile viewers</p>
            </div>
            <div>
              <span className="text-gray-700 font-medium">
                {profileData?.profile_analytics?.[0]?.post_impressions || 
                 profileData?.post_impressions || 
                 '1,234'}
              </span>
              <p>Post impressions</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <h4 className="font-semibold text-gray-900 mb-3">Quick Actions</h4>
        <div className="space-y-2">
          <a href="#" className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
            <div className="w-8 h-8 bg-orange-100 rounded flex items-center justify-center">
              <Users className="h-4 w-4 text-orange-600" />
            </div>
            <span className="text-sm text-gray-700">Find Colleagues</span>
          </a>
          <a href="#" className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
            <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
              <BookOpen className="h-4 w-4 text-blue-600" />
            </div>
            <span className="text-sm text-gray-700">Share Resources</span>
          </a>
          <a href="#" className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
            <div className="w-8 h-8 bg-red-100 rounded flex items-center justify-center">
              <Calendar className="h-4 w-4 text-red-600" />
            </div>
            <span className="text-sm text-gray-700">Join Events</span>
          </a>
          <a href="#" className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
            <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
              <MessageSquare className="h-4 w-4 text-blue-600" />
            </div>
            <span className="text-sm text-gray-700">Discussion Forums</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export default UserProfileSidebar;
