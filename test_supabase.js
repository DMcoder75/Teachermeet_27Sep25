import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://zcoyhczoajqkqwksmlet.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpjb3loY3pvYWpxa3F3a3NtbGV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMDk3NDIsImV4cCI6MjA2OTU4NTc0Mn0.1fS7Z-5E5cValnk1Glb_J8HJ-buSrjX53VJ2lY5ZO6E'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function checkDatabase() {
  console.log('Checking Supabase database...')
  
  // Check posts table
  try {
    const { data: posts, error: postsError } = await supabase
      .from('posts')
      .select('*')
      .limit(5)
    
    if (postsError) {
      console.log('Posts table error:', postsError.message)
    } else {
      console.log('Posts table found:', posts?.length || 0, 'posts')
      if (posts?.length > 0) {
        console.log('Sample post:', posts[0])
      }
    }
  } catch (error) {
    console.log('Posts table check failed:', error.message)
  }
  
  // Check educators table
  try {
    const { data: educators, error: educatorsError } = await supabase
      .from('educators')
      .select('*')
      .limit(5)
    
    if (educatorsError) {
      console.log('Educators table error:', educatorsError.message)
    } else {
      console.log('Educators table found:', educators?.length || 0, 'educators')
    }
  } catch (error) {
    console.log('Educators table check failed:', error.message)
  }
}

checkDatabase()
