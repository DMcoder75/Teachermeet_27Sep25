import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://zcoyhczoajqkqwksmlet.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpjb3loY3pvYWpxa3F3a3NtbGV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMDk3NDIsImV4cCI6MjA2OTU4NTc0Mn0.1fS7Z-5E5cValnk1Glb_J8HJ-buSrjX53VJ2lY5ZO6E'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function checkUserPostRelation() {
  console.log('Checking user-post relationships...')
  
  // Check what educators exist
  try {
    const { data: educators, error } = await supabase
      .from('educators')
      .select('*')
    
    if (error) {
      console.log('Educators error:', error.message)
    } else {
      console.log('Educators found:', educators?.length || 0)
      educators?.forEach(edu => {
        console.log(`- ID: ${edu.id}, Name: ${edu.first_name} ${edu.last_name}, Email: ${edu.email}`)
      })
    }
  } catch (error) {
    console.log('Educators check failed:', error.message)
  }
  
  // Check posts and their relationships
  try {
    const { data: posts, error } = await supabase
      .from('posts')
      .select('id, educator_id, author_id, content, created_at')
    
    if (error) {
      console.log('Posts error:', error.message)
    } else {
      console.log('Posts found:', posts?.length || 0)
      posts?.forEach(post => {
        console.log(`- Post ID: ${post.id}, Educator ID: ${post.educator_id}, Author ID: ${post.author_id}`)
      })
    }
  } catch (error) {
    console.log('Posts check failed:', error.message)
  }
}

checkUserPostRelation()
