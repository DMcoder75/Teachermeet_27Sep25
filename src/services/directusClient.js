// Working Directus client using the exact working API URL
const DIRECTUS_URL = 'https://teachermeet-directus-cms.onrender.com';

// Posts API functions
export const postsAPI = {
  async getAllPosts() {
    try {
      console.log('📝 Fetching posts from working Directus API...');
      
      // Use the exact working URL
      const response = await fetch(`${DIRECTUS_URL}/items/posts`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('🎯 API Response received:', data);
      
      const posts = data.data || [];
      console.log(`✅ Got ${posts.length} posts from Directus`);
      
      if (posts.length > 0) {
        console.log('📊 First post:', posts[0]);
      }
      
      // Map to expected format for React app
      const mappedPosts = posts.map(post => ({
        id: post.id,
        content: post.content,
        author_id: post.educator_id,
        educator_id: post.educator_id,
        post_type: post.post_type,
        media_url: post.media_url,
        likes_count: post.likes_count || 0,
        comments_count: post.comments_count || 0,
        shares_count: post.shares_count || 0,
        views_count: post.views_count || 0,
        created_at: post.created_at,
        updated_at: post.updated_at,
        status: post.status,
        title: post.title,
        tags: post.tags
      }));
      
      console.log(`🎯 Returning ${mappedPosts.length} mapped posts to React app`);
      return mappedPosts;
      
    } catch (error) {
      console.error('❌ Error fetching posts:', error);
      return [];
    }
  },

  async createPost(postData) {
    try {
      // For creating posts, we might need authentication
      const response = await fetch(`${DIRECTUS_URL}/items/posts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(postData)
      });
      
      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Error creating post:', error);
      throw error;
    }
  },

  async getPostsByEducator(educatorId) {
    try {
      const response = await fetch(`${DIRECTUS_URL}/items/posts?filter[educator_id][_eq]=${educatorId}`);
      const data = await response.json();
      return data.data || [];
    } catch (error) {
      console.error('Error fetching posts by educator:', error);
      return [];
    }
  }
};

// Likes API functions
export const likesAPI = {
  async getPostLikes(postId) {
    try {
      const response = await fetch(`${DIRECTUS_URL}/items/post_likes?filter[post_id][_eq]=${postId}`);
      const data = await response.json();
      return data.data || [];
    } catch (error) {
      console.error('Error fetching likes:', error);
      return [];
    }
  },

  async getUserLikes(userId) {
    try {
      const response = await fetch(`${DIRECTUS_URL}/items/post_likes?filter[user_id][_eq]=${userId}&fields=post_id`);
      const data = await response.json();
      return data.data || [];
    } catch (error) {
      console.error('Error fetching user likes:', error);
      return [];
    }
  },

  async addLike(postId, userId) {
    try {
      const response = await fetch(`${DIRECTUS_URL}/items/post_likes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          post_id: postId,
          user_id: userId
        })
      });
      
      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Error adding like:', error);
      throw error;
    }
  },

  async removeLike(postId, userId) {
    try {
      // First find the like
      const likes = await this.getPostLikes(postId);
      const userLike = likes.find(like => like.user_id === userId);
      
      if (userLike) {
        await fetch(`${DIRECTUS_URL}/items/post_likes/${userLike.id}`, {
          method: 'DELETE'
        });
      }
    } catch (error) {
      console.error('Error removing like:', error);
      throw error;
    }
  }
};

// Comments API functions
export const commentsAPI = {
  async getPostComments(postId) {
    try {
      const response = await fetch(`${DIRECTUS_URL}/items/post_comments?filter[post_id][_eq]=${postId}&sort=-created_at`);
      const data = await response.json();
      return data.data || [];
    } catch (error) {
      console.error('Error fetching comments:', error);
      return [];
    }
  },

  async addComment(postId, userId, content) {
    try {
      const response = await fetch(`${DIRECTUS_URL}/items/post_comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          post_id: postId,
          user_id: userId,
          content: content
        })
      });
      
      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Error adding comment:', error);
      throw error;
    }
  }
};

// Views API functions
export const viewsAPI = {
  async addView(postId, userId) {
    try {
      const response = await fetch(`${DIRECTUS_URL}/items/post_views`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          post_id: postId,
          user_id: userId
        })
      });
      
      const data = await response.json();
      return data.data;
    } catch (error) {
      console.error('Error adding view:', error);
      throw error;
    }
  }
};
