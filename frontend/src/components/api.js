// Keep the existing Spring Boot contract. A deployment may override the base URL.
export const API = (process.env.REACT_APP_API_URL || 'http://localhost:8080').replace(/\/$/, '');
