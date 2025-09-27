// SIMPLE WORKING DIRECTUS API
export const postsAPI = {
  async getAllPosts() {
    console.log('Fetching posts...');
    
    const response = await fetch('https://teachermeet-directus-cms.onrender.com/items/posts');
    const data = await response.json();
    
    console.log('Posts data:', data);
    
    return data.data.map(post => ({
      id: post.id,
      content: post.content,
      author_id: post.educator_id,
      educator_id: post.educator_id,
      likes_count: post.likes_count || 0,
      comments_count: post.comments_count || 0,
      created_at: post.created_at
    }));
  }
};

export const likesAPI = {
  async getUserLikes() { return []; },
  async addLike() { return true; },
  async removeLike() { return true; }
};
