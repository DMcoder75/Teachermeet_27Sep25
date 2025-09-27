import React, { useState, useEffect } from 'react';
import { postsAPI, likesAPI } from '../services/directusAPI';
import PostCreationModal from './PostCreationModal';
import PostInteractions from './PostInteractions';
import { useUserProfile } from '../contexts/UserProfileContext';
import AppHeader from './AppHeader';
import UserProfileSidebar from './UserProfileSidebar';
import { 
  Video,
  Image,
  FileText,
  Plus
} from 'lucide-react';

function DashboardPage({ user, onLogout, onNavigateToProfile, onNavigateToMessaging, onNavigateToClasses, onNavigateToHome, onNavigateToConnects, onNavigateToOpenings, currentPage = 'home' }) {
  const { getUserAvatar, getUserCoverImage, getUserInitials } = useUserProfile();
  const [educatorProfile, setEducatorProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // CMS state variables
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [lastFetchTime, setLastFetchTime] = useState(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [showPostModal, setShowPostModal] = useState(false);
  const [likedPosts, setLikedPosts] = useState(new Set());
  const [showComments, setShowComments] = useState({});
  const [newComment, setNewComment] = useState({});
  const [comments, setComments] = useState({});

  // Helper function to get avatar initials
  const getAvatarInitials = (profile) => {
    if (!profile?.name) return 'JM';
    return profile.name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  // Load educator profile
  useEffect(() => {
    const loadEducatorProfile = async () => {
      try {
        if (user?.id) {
          // For now, use user data directly since we're transitioning to Directus
          setEducatorProfile({
            id: user.id,
            name: user.email?.split('@')[0] || 'Educator',
            email: user.email
          });
        }
      } catch (error) {
        console.error('Error loading educator profile:', error);
      } finally {
        setLoading(false);
      }
    };

    loadEducatorProfile();
  }, [user]);

  // Initial posts load
  useEffect(() => {
    const loadInitialPosts = async () => {
      if (!isInitialLoad) return;
      
      try {
        setPostsLoading(true);
        const fetchedPosts = await postsAPI.getAllPosts();
        setPosts(fetchedPosts || []);
        setLastFetchTime(new Date().toISOString());
        setIsInitialLoad(false);
        
        // Load liked posts for current user
        if (user?.id) {
          const userLikes = await likesAPI.getUserLikes(user.id);
          setLikedPosts(new Set(userLikes.map(like => like.post_id)));
        }
      } catch (error) {
        console.error('Error loading initial posts:', error);
        setPosts([]);
      } finally {
        setPostsLoading(false);
      }
    };

    loadInitialPosts();
  }, [user, isInitialLoad]);

  // Incremental posts loading (check for new posts every 30 seconds)
  useEffect(() => {
    if (isInitialLoad || !lastFetchTime) return;

    const checkForNewPosts = async () => {
      try {
        // Silently fetch new posts without showing loading indicator
        const newPosts = await postsAPI.getNewPosts(lastFetchTime);
        
        if (newPosts && newPosts.length > 0) {
          console.log(`🆕 Found ${newPosts.length} new posts, adding to top`);
          
          // Add new posts to the top of the existing posts
          setPosts(prevPosts => {
            // Remove duplicates and merge
            const existingIds = new Set(prevPosts.map(p => p.id));
            const uniqueNewPosts = newPosts.filter(p => !existingIds.has(p.id));
            return [...uniqueNewPosts, ...prevPosts];
          });
          
          // Update last fetch time
          setLastFetchTime(new Date().toISOString());
        }
      } catch (error) {
        console.error('Error checking for new posts:', error);
      }
    };

    // Check immediately, then every 30 seconds
    checkForNewPosts();
    const interval = setInterval(checkForNewPosts, 30000);

    return () => clearInterval(interval);
  }, [lastFetchTime, isInitialLoad]);

  const handleCreatePost = () => {
    setShowPostModal(true);
  };

  const handlePostCreated = async (newPost) => {
    try {
      // Instead of fetching all posts, just add the new post to the top
      if (newPost) {
        setPosts(prevPosts => [newPost, ...prevPosts]);
        setLastFetchTime(new Date().toISOString());
      }
      setShowPostModal(false);
    } catch (error) {
      console.error('Error adding new post:', error);
    }
  };

  const handleLike = async (postId) => {
    try {
      if (likedPosts.has(postId)) {
        await likesAPI.removeLike(postId, user.id);
        setLikedPosts(prev => {
          const newSet = new Set(prev);
          newSet.delete(postId);
          return newSet;
        });
      } else {
        await likesAPI.addLike(postId, user.id);
        setLikedPosts(prev => new Set([...prev, postId]));
      }
      
      // Refresh posts to get updated like counts
      const refreshedPosts = await postsAPI.getAllPosts();
      setPosts(refreshedPosts || []);
    } catch (error) {
      console.error('Error handling like:', error);
    }
  };

  const handleComment = async (postId, commentText) => {
    try {
      await commentsAPI.addComment(postId, user.id, commentText);
      
      // Refresh comments for this post
      const postComments = await commentsAPI.getPostComments(postId);
      setComments(prev => ({
        ...prev,
        [postId]: postComments
      }));
      
      // Clear the comment input
      setNewComment(prev => ({
        ...prev,
        [postId]: ''
      }));
      
      // Refresh posts to get updated comment counts
      const refreshedPosts = await postsProxy.getAllPosts();
      setPosts(refreshedPosts || []);
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const toggleComments = async (postId) => {
    if (showComments[postId]) {
      setShowComments(prev => ({
        ...prev,
        [postId]: false
      }));
    } else {
      try {
        const postComments = await commentsAPI.getPostComments(postId);
        setComments(prev => ({
          ...prev,
          [postId]: postComments
        }));
        setShowComments(prev => ({
          ...prev,
          [postId]: true
        }));
      } catch (error) {
        console.error('Error loading comments:', error);
      }
    }
  };

  const handleView = async (postId) => {
    try {
      await viewsAPI.addView(postId, user.id);
    } catch (error) {
      console.error('Error recording view:', error);
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#fff8f0' }}>
      <AppHeader 
        user={user}
        onNavigateToHome={onNavigateToHome}
        onNavigateToConnects={onNavigateToConnects}
        onNavigateToOpenings={onNavigateToOpenings}
        onNavigateToClasses={onNavigateToClasses}
        onNavigateToMessaging={onNavigateToMessaging}
        onNavigateToProfile={onNavigateToProfile}
        onLogout={onLogout}
        currentPage={currentPage}
      />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Left Sidebar */}
          <UserProfileSidebar user={user} />

          {/* Center Feed */}
          <div className="col-span-6 space-y-4">
            {/* Create Post */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center overflow-hidden">
                  {getUserAvatar(user?.id) ? (
                    <img 
                      src={getUserAvatar(user?.id)} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-white font-medium">
                      {getUserInitials(user?.id) || getAvatarInitials(educatorProfile)}
                    </span>
                  )}
                </div>
                <button 
                  onClick={handleCreatePost}
                  className="flex-1 text-left px-4 py-3 bg-gray-100 rounded-full text-gray-600 hover:bg-gray-200 transition-colors"
                >
                  Share your teaching experience...
                </button>
              </div>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                <button className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                  <Video className="h-5 w-5 text-blue-600" />
                  <span>Video</span>
                </button>
                <button className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                  <Image className="h-5 w-5 text-green-600" />
                  <span>Photo</span>
                </button>
                <button className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                  <FileText className="h-5 w-5 text-orange-600" />
                  <span>Article</span>
                </button>
              </div>
            </div>

            {/* Posts Feed */}
            {postsLoading && isInitialLoad ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 mt-4">Loading posts...</p>
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600">No posts yet. Be the first to share something!</p>
              </div>
            ) : (
              posts.map((post) => (
                <PostInteractions
                  key={post.id}
                  post={post}
                  user={user}
                  isLiked={likedPosts.has(post.id)}
                  onLike={() => handleLike(post.id)}
                  onComment={(commentText) => handleComment(post.id, commentText)}
                  onView={() => handleView(post.id)}
                  showComments={showComments[post.id] || false}
                  onToggleComments={() => toggleComments(post.id)}
                  comments={comments[post.id] || []}
                  newComment={newComment[post.id] || ''}
                  onCommentChange={(text) => setNewComment(prev => ({ ...prev, [post.id]: text }))}
                />
              ))
            )}
          </div>

          {/* Right Sidebar */}
          <div className="col-span-3 space-y-4">
            {/* Teacher-meet News */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <h4 className="font-semibold text-gray-900 mb-3">Teacher-meet News</h4>
              <div className="space-y-3">
                <div className="pb-3 border-b border-gray-100 last:border-b-0">
                  <h5 className="text-sm font-medium text-gray-900 mb-1">New funding for STEM education</h5>
                  <p className="text-xs text-gray-500">2h ago • 1,234 readers</p>
                </div>
                <div className="pb-3 border-b border-gray-100 last:border-b-0">
                  <h5 className="text-sm font-medium text-gray-900 mb-1">Remote learning best practices</h5>
                  <p className="text-xs text-gray-500">5h ago • 892 readers</p>
                </div>
                <div className="pb-3 border-b border-gray-100 last:border-b-0">
                  <h5 className="text-sm font-medium text-gray-900 mb-1">Teacher wellness programs expand</h5>
                  <p className="text-xs text-gray-500">8h ago • 567 readers</p>
                </div>
                <div className="pb-3 border-b border-gray-100 last:border-b-0">
                  <h5 className="text-sm font-medium text-gray-900 mb-1">AI tools in classroom settings</h5>
                  <p className="text-xs text-gray-500">12h ago • 2,145 readers</p>
                </div>
              </div>
              <button className="text-sm text-blue-600 hover:text-blue-700 mt-3">Show more</button>
            </div>

            {/* Professional Development */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <h4 className="font-semibold text-gray-900 mb-3">Professional Development</h4>
              <div className="space-y-3">
                <div className="pb-3 border-b border-gray-100 last:border-b-0">
                  <h5 className="text-sm font-medium text-gray-900 mb-1">Advanced Pedagogy Workshop</h5>
                  <p className="text-xs text-gray-500">March 15, 2025 • Online</p>
                </div>
                <div className="pb-3 border-b border-gray-100 last:border-b-0">
                  <h5 className="text-sm font-medium text-gray-900 mb-1">Educational Technology Certification</h5>
                  <p className="text-xs text-gray-500">March 22, 2025 • Hybrid</p>
                </div>
                <div className="pb-3 border-b border-gray-100 last:border-b-0">
                  <h5 className="text-sm font-medium text-gray-900 mb-1">Collaborative Learning Summit</h5>
                  <p className="text-xs text-gray-500">April 5, 2025 • In-person</p>
                </div>
              </div>
            </div>

            {/* Trending in Education */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <h4 className="font-semibold text-gray-900 mb-3">Trending in Education</h4>
              <div className="space-y-2">
                <div className="text-sm text-blue-600 hover:text-blue-700 cursor-pointer">#DigitalLearning</div>
                <div className="text-sm text-blue-600 hover:text-blue-700 cursor-pointer">#TeacherWellness</div>
                <div className="text-sm text-blue-600 hover:text-blue-700 cursor-pointer">#STEMEducation</div>
                <div className="text-sm text-blue-600 hover:text-blue-700 cursor-pointer">#InclusiveClassroom</div>
                <div className="text-sm text-blue-600 hover:text-blue-700 cursor-pointer">#EdTech</div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Post Creation Modal */}
      <PostCreationModal
        isOpen={showPostModal}
        onClose={() => setShowPostModal(false)}
        onPostCreated={handlePostCreated}
        user={user}
      />
    </div>
  );
}

export default DashboardPage;
