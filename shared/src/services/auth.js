// Simple auth logic - in production, this would call your backend
export const authService = {
  login: async (email, password) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Extract username (before @) and domain (after @)
    const [username, domain] = email.toLowerCase().split('@');
    
    if (!username || !domain) {
      throw new Error('Invalid email format');
    }
    
    // Simple role mapping based on domain
    let role, userId;
    if (domain.includes('edu') || domain.includes('college') || domain.includes('university')) {
      role = 'ADMIN';
      userId = `institution-${username}`;
    } else if (domain.includes('company') || domain.includes('corp') || domain.includes('org')) {
      role = 'VERIFIER';
      userId = `verifier-${username}`;
    } else {
      // Default to verifier for other domains
      role = 'VERIFIER';
      userId = `verifier-${username}`;
    }
    
    // Store auth info
    localStorage.setItem('userId', userId);
    localStorage.setItem('userRole', role);
    localStorage.setItem('userEmail', email);
    localStorage.setItem('username', username);
    
    return { role, userId, email, username };
  },
  
  logout: () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('username');
  },
  
  isAuthenticated: () => {
    return !!(localStorage.getItem('userId') && localStorage.getItem('userRole'));
  },
  
  getCurrentUser: () => {
    if (!authService.isAuthenticated()) return null;
    return {
      userId: localStorage.getItem('userId'),
      userRole: localStorage.getItem('userRole'),
      email: localStorage.getItem('userEmail'),
      username: localStorage.getItem('username')
    };
  }
};
