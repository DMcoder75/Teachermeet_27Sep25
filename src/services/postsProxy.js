// Posts Proxy Service - Working approach with proper error handling
import { supabase } from '../supabaseClient';

export const postsProxy = {
  async getAllPosts() {
    try {
      console.log('🔍 Fetching posts from Supabase...');
      
      // Use the working alternative approach (separate queries)
      const posts = await this.getPostsAlternative();
      
      if (posts && posts.length > 0) {
        console.log('✅ Posts fetched successfully:', posts.length);
        return posts;
      }
      
      console.log('⚠️ No posts returned from database');
      return [];
    } catch (error) {
      console.error('❌ Error in postsProxy.getAllPosts:', error);
      return [];
    }
  },

  async getPostsAlternative() {
    try {
      console.log('🔄 Using alternative posts fetching approach...');
      
      // Fetch posts and educators separately
      const { data: posts, error: postsError } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

      if (postsError) {
        console.error('❌ Error fetching posts:', postsError);
        return [];
      }

      const { data: educators, error: educatorsError } = await supabase
        .from('educators')
        .select('id, name, title, profile_photo_url');

      if (educatorsError) {
        console.error('❌ Error fetching educators:', educatorsError);
        // Return posts without educator info but with validation
        return (posts || []).map(post => ({
          ...post,
          educators: null,
          author: null
        }));
      }

      // Manually join the data
      const postsWithEducators = (posts || []).map(post => {
        const educator = educators?.find(edu => edu.id === post.educator_id);
        return {
          ...post,
          educators: educator || null,
          author: educator ? {
            id: educator.id,
            first_name: educator.name?.split(' ')[0] || '',
            last_name: educator.name?.split(' ').slice(1).join(' ') || '',
            title: educator.title,
            profile_photo_url: educator.profile_photo_url
          } : null
        };
      });

      console.log('✅ Alternative approach successful:', postsWithEducators.length, 'posts');
      return postsWithEducators;
      
    } catch (error) {
      console.error('❌ Error in alternative approach:', error);
      return [];
    }
  },

  async createPost(postData) {
    try {
      console.log('📝 Creating post...', postData);
      
      const { data, error } = await supabase
        .from('posts')
        .insert([{
          ...postData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          status: 'published'
        }])
        .select()
        .single();

      if (error) {
        console.error('❌ Error creating post:', error);
        throw error;
      }

      console.log('✅ Post created successfully:', data);
      return data;
    } catch (error) {
      console.error('❌ Error in postsProxy.createPost:', error);
      throw error;
    }
  }
};

// Export as default for easy importing
export default postsProxy;
