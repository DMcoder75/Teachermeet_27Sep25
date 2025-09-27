import { createDirectus, rest, authentication, readItems } from '@directus/sdk';

// Create Directus client pointing to local instance
const directus = createDirectus('http://localhost:8055')
  .with(authentication())
  .with(rest());

async function testDirectusLocal() {
  try {
    console.log('Testing local Directus connection...');
    
    // Login to Directus
    await directus.login('admin@example.com', 'adminpassword');
    console.log('Login successful!');
    
    // Try to fetch posts
    const posts = await directus.request(readItems('posts', {
      fields: ['*'],
      sort: ['-created_at'],
      limit: 5
    }));
    
    console.log('Posts fetched from Directus:', posts?.length || 0);
    if (posts?.length > 0) {
      console.log('Sample post:', posts[0]);
    }
    
  } catch (error) {
    console.error('Directus test failed:', error.message);
  }
}

testDirectusLocal()
