// CRA substitutes this non-secret API URL at build time.
const configuredUrl = process.env.REACT_APP_API_URL;
if (!configuredUrl) {
  throw new Error('Set REACT_APP_API_URL before starting or building JobPortal.');
}
export const API = configuredUrl.replace(/\/$/, '');