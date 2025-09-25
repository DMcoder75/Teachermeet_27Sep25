// Simple Authentication Service for Testing
class AuthService {
  constructor() {
    this.currentUser = null;
    this.listeners = [];
  }

  // Check if user is logged in
  getCurrentUser() {
    // Check localStorage for saved session
    const savedUser = localStorage.getItem('teachermeet_user');
    if (savedUser) {
      this.currentUser = JSON.parse(savedUser);
    }
    return this.currentUser;
  }

  // Login with test credentials
  async login(email, password) {
    // For testing, accept the specific credentials
    if (email === 'james.miller@harvard.edu' && password === 'password123') {
      const user = {
        id: 'test-user-123',
        email: 'james.miller@harvard.edu',
        user_metadata: {
          first_name: 'James',
          last_name: 'Miller',
          institution: 'Harvard University'
        },
        created_at: new Date().toISOString()
      };

      this.currentUser = user;
      localStorage.setItem('teachermeet_user', JSON.stringify(user));
      
      // Notify listeners
      this.listeners.forEach(callback => callback('SIGNED_IN', user));
      
      return { user, error: null };
    } else {
      return { user: null, error: { message: 'Invalid login credentials' } };
    }
  }

  // Logout
  async logout() {
    this.currentUser = null;
    localStorage.removeItem('teachermeet_user');
    
    // Notify listeners
    this.listeners.forEach(callback => callback('SIGNED_OUT', null));
    
    return { error: null };
  }

  // Listen for auth changes
  onAuthStateChange(callback) {
    this.listeners.push(callback);
    
    // Return unsubscribe function
    return {
      unsubscribe: () => {
        const index = this.listeners.indexOf(callback);
        if (index > -1) {
          this.listeners.splice(index, 1);
        }
      }
    };
  }

  // Initialize auth state
  initialize() {
    const user = this.getCurrentUser();
    if (user) {
      // Notify listeners of existing session
      setTimeout(() => {
        this.listeners.forEach(callback => callback('SIGNED_IN', user));
      }, 100);
    }
  }
}

// Export singleton instance
const authService = new AuthService();
export default authService;
