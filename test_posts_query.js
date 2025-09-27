import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://zcoyhczoajqkqwksmlet.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpjb3loY3pvYWpxa3F3a3NtbGV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMDk3NDIsImV4cCI6MjA2OTU4NTc0Mn0.1fS7Z-5E5cValnk1Glb_J8HJ-buSrjX53VJ2lY5ZO6E'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testQuery() {
  console.log('Testing the exact query from postsProxy...')
  
  // Test the exact query that's failing
  try {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        author:educators(id, first_name, last_name, title, institution, subjects)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.log('Query failed with error:', error)
    } else {
      console.log('Query successful! Found', data?.length || 0, 'posts')
      if (data?.length > 0) {
        console.log('Sample post with author:', JSON.stringify(data[0], null, 2))
      }
    }
  } catch (error) {
    console.log('Query threw exception:', error.message)
  }
}

testQuery()
