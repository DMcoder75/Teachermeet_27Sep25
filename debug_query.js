import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://zcoyhczoajqkqwksmlet.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpjb3loY3pvYWpxa3F3a3NtbGV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwMDk3NDIsImV4cCI6MjA2OTU4NTc0Mn0.1fS7Z-5E5cValnk1Glb_J8HJ-buSrjX53VJ2lY5ZO6E'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function debugQuery() {
  console.log('Testing current failing query...')
  
  // This is the query that's currently failing
  try {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        author:educators(id, first_name, last_name, title, institution, subjects)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.log('❌ Current query failed:', error.message)
      console.log('Error details:', error)
    } else {
      console.log('✅ Current query worked! Posts:', data?.length)
    }
  } catch (error) {
    console.log('❌ Query threw exception:', error.message)
  }

  console.log('\nTesting with specific foreign key...')
  
  // Test with the specific foreign key we identified
  try {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        author:educators!posts_educator_id_fkey(id, first_name, last_name, title, institution, subjects)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.log('❌ Specific FK query failed:', error.message)
    } else {
      console.log('✅ Specific FK query worked! Posts:', data?.length)
    }
  } catch (error) {
    console.log('❌ Specific FK query threw exception:', error.message)
  }

  console.log('\nTesting alternative approach...')
  
  // Test the alternative approach
  try {
    const { data: posts, error: postsError } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (postsError) {
      console.log('❌ Posts query failed:', postsError.message)
    } else {
      console.log('✅ Posts query worked! Posts:', posts?.length)
      
      const { data: educators, error: educatorsError } = await supabase
        .from('educators')
        .select('id, first_name, last_name, title, institution, subjects');

      if (educatorsError) {
        console.log('❌ Educators query failed:', educatorsError.message)
      } else {
        console.log('✅ Educators query worked! Educators:', educators?.length)
        console.log('✅ Alternative approach should work!')
      }
    }
  } catch (error) {
    console.log('❌ Alternative approach threw exception:', error.message)
  }
}

debugQuery()
