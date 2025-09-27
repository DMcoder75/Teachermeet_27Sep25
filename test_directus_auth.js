import { Directus } from '@directus/sdk';

async function testDirectusAuth() {
    try {
        const directus = new Directus('http://localhost:8055');
        
        // Login with admin credentials
        await directus.auth.login({
            email: 'admin@example.com',
            password: 'adminpassword'
        });
        
        console.log('✅ Login successful');
        
        // Try to fetch posts
        const posts = await directus.items('posts').readByQuery({
            limit: 5,
            fields: ['*']
        });
        
        console.log('✅ Posts fetched successfully:', posts.data.length, 'posts');
        console.log('First post:', JSON.stringify(posts.data[0], null, 2));
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

testDirectusAuth();
