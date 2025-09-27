// Directus API Client for Teacher-meet Community Portal
// Shows ALL public posts from all educators with proper avatars

const DIRECTUS_URL = 'https://teachermeet-directus-cms.onrender.com';

// James Miller's teacher credentials for API access
const TEACHER_EMAIL = 'james.miller@harvard.edu';
const TEACHER_PASSWORD = 'password123';

class DirectusAPI {
  constructor() {
    this.baseURL = DIRECTUS_URL;
    this.token = null;
    this.authenticated = false;
    this.educatorsCache = new Map(); // Cache for educator profiles
  }

  async authenticate() {
    if (this.authenticated && this.token) {
      return this.token;
    }

    try {
      console.log('🔐 Authenticating with Directus...');
      
      const response = await fetch(`${this.baseURL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: TEACHER_EMAIL,
          password: TEACHER_PASSWORD
        })
      });

      if (!response.ok) {
        throw new Error(`Authentication failed: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.data && data.data.access_token) {
        this.token = data.data.access_token;
        this.authenticated = true;
        console.log('✅ Authenticated successfully with Directus');
        return this.token;
      } else {
        throw new Error('No access token received');
      }
    } catch (error) {
      console.error('❌ Directus authentication failed:', error);
      this.authenticated = false;
      this.token = null;
      throw error;
    }
  }

  async makeAuthenticatedRequest(endpoint, options = {}) {
    try {
      // Ensure we're authenticated
      await this.authenticate();

      const response = await fetch(`${this.baseURL}${endpoint}`, {
        ...options,
        headers: {
          'Authorization': `Bearer ${this.token}`,
          'Content-Type': 'application/json',
          ...options.headers
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired, re-authenticate
          this.authenticated = false;
          this.token = null;
          await this.authenticate();
          
          // Retry the request
          return this.makeAuthenticatedRequest(endpoint, options);
        }
        throw new Error(`Request failed: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Fetch educator profiles with avatars
  async getEducatorProfiles() {
    try {
      console.log('👥 Fetching educator profiles...');
      
      // Try to get from Supabase first (where profile pictures are stored)
      const supabaseResponse = await fetch('https://zcoyhczoajqkqwksmlet.supabase.co/rest/v1/educators?select=*', {
        headers: {
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpjb3loY3pvYWpxa3F3a3NtbGV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMDk3NDIsImV4cCI6MjA2OTU4NTc0Mn0.1fS7Z-5E5cValnk1Glb_J8HJ-buSrjX53VJ2lY5ZO6E',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpjb3loY3pvYWpxa3F3a3NtbGV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMDk3NDIsImV4cCI6MjA2OTU4NTc0Mn0.1fS7Z-5E5cValnk1Glb_J8HJ-buSrjX53VJ2lY5ZO6E'
        }
      });

      if (supabaseResponse.ok) {
        const educators = await supabaseResponse.json();
        console.log(`✅ Fetched ${educators.length} educator profiles from Supabase`);
        
        // Cache educator profiles
        educators.forEach(educator => {
          this.educatorsCache.set(educator.id, {
            id: educator.id,
            name: educator.name || `${educator.first_name || ''} ${educator.last_name || ''}`.trim(),
            email: educator.email,
            avatar_url: educator.profile_picture_url || educator.avatar_url,
            title: educator.title || 'Professional Educator',
            institution: educator.institution
          });
        });

        return educators;
      }
    } catch (error) {
      console.error('Error fetching educator profiles:', error);
    }

    // Fallback: create default profiles
    return this.createDefaultEducatorProfiles();
  }

  createDefaultEducatorProfiles() {
    const defaultEducators = [
      { id: 1, name: 'Dr. Sarah Johnson', title: 'Mathematics Professor', avatar_url: null },
      { id: 2, name: 'Michael Chen', title: 'Computer Science Teacher', avatar_url: null },
      { id: 3, name: 'Emily Rodriguez', title: 'English Literature Instructor', avatar_url: null },
      { id: 4, name: 'David Thompson', title: 'Engineering Professor', avatar_url: null },
      { id: 5, name: 'Lisa Wang', title: 'Physics Teacher', avatar_url: null },
      { id: 6, name: 'James Miller', title: 'Professional Educator', avatar_url: null },
      { id: 7, name: 'Maria Garcia', title: 'History Teacher', avatar_url: null },
      { id: 8, name: 'Robert Kim', title: 'Chemistry Professor', avatar_url: null },
      { id: 9, name: 'Jennifer Brown', title: 'Biology Instructor', avatar_url: null },
      { id: 10, name: 'Thomas Wilson', title: 'Art Teacher', avatar_url: null }
    ];

    defaultEducators.forEach(educator => {
      this.educatorsCache.set(educator.id, educator);
    });

    return defaultEducators;
  }

  // Get educator info by ID
  getEducatorById(educatorId) {
    return this.educatorsCache.get(educatorId) || {
      id: educatorId,
      name: `Educator ${educatorId}`,
      title: 'Professional Educator',
      avatar_url: null
    };
  }

  // Posts API - Fetch posts incrementally (only new/updated posts)
  async getNewPosts(lastFetchTime = null) {
    try {
      console.log('🔄 Fetching new posts since:', lastFetchTime || 'beginning');
      
      // First, load educator profiles
      await this.getEducatorProfiles();
      
      // Build query with timestamp filter if provided
      let query = '/items/posts?sort=-created_at&limit=20';
      if (lastFetchTime) {
        // Fetch posts created or updated after the last fetch time
        const filterDate = new Date(lastFetchTime).toISOString();
        query += `&filter[_or][0][created_at][_gt]=${filterDate}&filter[_or][1][updated_at][_gt]=${filterDate}`;
      }
      
      const data = await this.makeAuthenticatedRequest(query);
      
      if (data && data.data && data.data.length > 0) {
        console.log(`✅ Fetched ${data.data.length} new/updated posts from Directus`);
        
        // Transform posts with proper educator info and avatars
        const transformedPosts = data.data.map(post => {
          const educator = this.getEducatorById(post.educator_id || post.author_id);
          
          return {
            id: post.id,
            title: post.title || '',
            content: post.content || '',
            author_id: post.educator_id || post.author_id,
            author_name: educator.name,
            author_title: educator.title,
            author_avatar: educator.avatar_url,
            educator_id: post.educator_id,
            post_type: post.post_type || 'text',
            media_url: post.media_url,
            likes_count: post.likes_count || 0,
            comments_count: post.comments_count || 0,
            shares_count: post.shares_count || 0,
            views_count: post.views_count || 0,
            created_at: post.created_at,
            updated_at: post.updated_at,
            status: post.status || 'published',
            tags: post.tags || []
          };
        });

        return transformedPosts;
      }

      console.log('📭 No new posts found');
      return [];
    } catch (error) {
      console.error('❌ Error fetching new posts:', error);
      return [];
    }
  }

  // Posts API - Fetch ALL community posts (initial load only)
  async getAllPosts() {
    try {
      console.log('📚 Fetching ALL community posts from Directus...');
      
      // First, load educator profiles
      await this.getEducatorProfiles();
      
      // Fetch all posts (not filtered by user)
      const data = await this.makeAuthenticatedRequest('/items/posts?sort=-created_at&limit=50');
      
      if (data && data.data && data.data.length > 0) {
        console.log(`✅ Fetched ${data.data.length} community posts from Directus`);
        
        // Transform posts with proper educator info and avatars
        const transformedPosts = data.data.map(post => {
          const educator = this.getEducatorById(post.educator_id || post.author_id);
          
          return {
            id: post.id,
            title: post.title || '',
            content: post.content || '',
            author_id: post.educator_id || post.author_id,
            author_name: educator.name,
            author_title: educator.title,
            author_avatar: educator.avatar_url,
            educator_id: post.educator_id,
            post_type: post.post_type || 'text',
            media_url: post.media_url,
            likes_count: post.likes_count || 0,
            comments_count: post.comments_count || 0,
            shares_count: post.shares_count || 0,
            views_count: post.views_count || 0,
            created_at: post.created_at,
            updated_at: post.updated_at,
            status: post.status || 'published',
            tags: post.tags || []
          };
        });

        return transformedPosts;
      } else {
        console.log('No posts data received from Directus, using sample posts');
        return this.getSampleCommunityPosts();
      }
    } catch (error) {
      console.error('Error fetching posts from Directus:', error);
      
      // Return sample community posts as fallback
      return this.getSampleCommunityPosts();
    }
  }

  async createPost(postData) {
    try {
      console.log('📝 Creating post in Directus...');
      
      const data = await this.makeAuthenticatedRequest('/items/posts', {
        method: 'POST',
        body: JSON.stringify({
          title: postData.title,
          content: postData.content,
          educator_id: postData.educator_id || 6, // James Miller's educator ID
          post_type: postData.post_type || 'text',
          media_url: postData.media_url,
          status: 'published',
          created_at: new Date().toISOString()
        })
      });

      console.log('✅ Post created successfully');
      return data.data;
    } catch (error) {
      console.error('Error creating post:', error);
      throw error;
    }
  }

  // Sample community posts from different educators
  getSampleCommunityPosts() {
    // Ensure educator profiles are loaded
    this.createDefaultEducatorProfiles();
    
    return [
      {
        id: 1,
        title: "Innovative Teaching Strategies for Remote Learning",
        content: "I've been experimenting with new approaches to engage students in virtual classrooms. Here are some techniques that have worked well:\n\n1) Interactive breakout rooms for small group discussions\n2) Digital whiteboards for collaborative problem-solving\n3) Gamification elements to maintain engagement\n\nWould love to hear what strategies have worked for other educators!",
        author_id: 6,
        author_name: "James Miller",
        author_title: "Professional Educator",
        author_avatar: null,
        educator_id: 6,
        post_type: "teaching_tip",
        media_url: null,
        likes_count: 24,
        comments_count: 8,
        shares_count: 12,
        views_count: 156,
        created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        status: "published",
        tags: ["remote-learning", "engagement", "technology"]
      },
      {
        id: 2,
        title: "New Mathematics Curriculum Implementation",
        content: "We've successfully rolled out our new mathematics curriculum focusing on real-world applications. The students are showing remarkable improvement in problem-solving skills and mathematical reasoning. Key changes include:\n\n• Project-based learning modules\n• Integration with technology tools\n• Collaborative problem-solving sessions\n\nThe feedback from both students and parents has been overwhelmingly positive!",
        author_id: 1,
        author_name: "Dr. Sarah Johnson",
        author_title: "Mathematics Professor",
        author_avatar: null,
        educator_id: 1,
        post_type: "custom",
        media_url: null,
        likes_count: 42,
        comments_count: 15,
        shares_count: 8,
        views_count: 203,
        created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        status: "published",
        tags: ["mathematics", "curriculum", "implementation"]
      },
      {
        id: 3,
        title: "Question: Best Coding Platforms for Beginners?",
        content: "I'm looking for recommendations on coding platforms that work well for introducing programming concepts to middle school students. We want something that's:\n\n• Visual and engaging\n• Age-appropriate\n• Supports multiple programming languages\n• Has good classroom management features\n\nWhat platforms have worked well in your experience?",
        author_id: 2,
        author_name: "Michael Chen",
        author_title: "Computer Science Teacher",
        author_avatar: null,
        educator_id: 2,
        post_type: "question",
        media_url: null,
        likes_count: 18,
        comments_count: 23,
        shares_count: 5,
        views_count: 127,
        created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        status: "published",
        tags: ["question", "coding", "programming", "middle-school"]
      },
      {
        id: 4,
        title: "Creative Writing Workshop Success",
        content: "Just wrapped up our semester-long creative writing workshop and I'm amazed by the growth I've seen in my students! 📚✨\n\nHighlights from this semester:\n• Students published their own class anthology\n• Improved confidence in self-expression\n• Development of critical thinking through peer reviews\n• Integration of multimedia storytelling\n\nSeeing students discover their voice through writing never gets old. What creative projects have inspired your students lately?",
        author_id: 3,
        author_name: "Emily Rodriguez",
        author_title: "English Literature Instructor",
        author_avatar: null,
        educator_id: 3,
        post_type: "achievement",
        media_url: null,
        likes_count: 67,
        comments_count: 12,
        shares_count: 18,
        views_count: 298,
        created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        status: "published",
        tags: ["creative-writing", "achievement", "student-success"]
      },
      {
        id: 5,
        title: "Resource Share: Free Engineering Design Tools",
        content: "Sharing some excellent free tools I've discovered for teaching engineering design principles:\n\n🔧 **Tinkercad** - 3D design and electronics simulation\n🔧 **Fusion 360** - Professional CAD (free for education)\n🔧 **Arduino IDE** - Programming microcontrollers\n🔧 **KiCad** - PCB design software\n🔧 **OpenSCAD** - Script-based 3D modeling\n\nAll of these have educational licenses or are completely free. They've transformed how my students approach design thinking and prototyping. Which tools do you use in your engineering courses?",
        author_id: 4,
        author_name: "David Thompson",
        author_title: "Engineering Professor",
        author_avatar: null,
        educator_id: 4,
        post_type: "resource_share",
        media_url: null,
        likes_count: 89,
        comments_count: 31,
        shares_count: 45,
        views_count: 445,
        created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        status: "published",
        tags: ["resources", "engineering", "design-tools", "free-software"]
      },
      {
        id: 6,
        title: "Physics Lab Experiments Go Virtual",
        content: "Transitioning our physics labs to virtual experiments has been challenging but rewarding! Using PhET simulations and virtual lab platforms, students can now:\n\n⚡ Conduct experiments safely from home\n⚡ Repeat trials easily for better data collection\n⚡ Visualize concepts that are hard to demonstrate physically\n⚡ Access expensive equipment virtually\n\nThe data quality has actually improved, and students are more engaged with the interactive elements. How are you adapting lab work in your science classes?",
        author_id: 5,
        author_name: "Lisa Wang",
        author_title: "Physics Teacher",
        author_avatar: null,
        educator_id: 5,
        post_type: "teaching_tip",
        media_url: null,
        likes_count: 34,
        comments_count: 19,
        shares_count: 11,
        views_count: 178,
        created_at: new Date(Date.now() - 16 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date(Date.now() - 16 * 60 * 60 * 1000).toISOString(),
        status: "published",
        tags: ["physics", "virtual-labs", "remote-learning", "simulations"]
      }
    ];
  }
}

// Create singleton instance
const directusAPI = new DirectusAPI();

// Export APIs
export const postsAPI = {
  getAllPosts: () => directusAPI.getAllPosts(),
  createPost: (postData) => directusAPI.createPost(postData)
};

export const likesAPI = {
  async getUserLikes() { 
    return [1, 3, 5]; // Sample liked posts
  },
  async addLike(postId) { 
    console.log('👍 Like added to post:', postId);
    return true; 
  },
  async removeLike(postId) { 
    console.log('👎 Like removed from post:', postId);
    return true; 
  }
};
