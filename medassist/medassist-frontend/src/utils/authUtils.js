// JWT Token Management Utilities

export const getToken = () => {
  return localStorage.getItem("token");
};

export const setToken = (token) => {
  localStorage.setItem("token", token);
};

export const removeToken = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("userRole"); // Also remove user role
  localStorage.removeItem("doctorId");
};

export const getUserRole = () => {
  return localStorage.getItem("userRole");
};

export const setUserRole = (role) => {
  localStorage.setItem("userRole", role);
};

export const isTokenExpired = (token) => {
  if (!token) return true;
  
  try {
    const decoded = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    return decoded.exp < currentTime;
  } catch (error) {
    return true; // If token is invalid, consider it expired
  }
};

export const isTokenValid = () => {
  const token = getToken();
  const userRole = getUserRole();
  
  // Check if token exists and is not expired
  if (!token || isTokenExpired(token)) {
    return false;
  }
  
  // For doctor dashboard, specifically check for doctor role
  if (userRole === 'doctor') {
    return token && !isTokenExpired(token);
  }
  
  // For regular dashboard, any valid token works
  return token && !isTokenExpired(token);
};

export const getAuthHeaders = () => {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};
