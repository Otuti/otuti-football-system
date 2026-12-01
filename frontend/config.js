/**
 * DAYSTAR UNITED FC - RUNTIME DEPLOYMENT CONFIGURATION
 *
 * When hosting the frontend separately from the Laravel backend API
 * (e.g., Netlify/Vercel/cPanel for frontend + VPS/Render/Railway for backend),
 * set DAYSTAR_API_BASE to your live backend API URL (without trailing slash).
 *
 * Example:
 *   window.DAYSTAR_API_BASE = 'https://api.daystarunitedfc.org/api';
 *
 * Leave as null to auto-detect:
 *   - On localhost / 127.0.0.1 -> http://localhost:8000/api
 *   - On production domain     -> <current-origin>/api
 */
window.DAYSTAR_API_BASE = window.DAYSTAR_API_BASE || null;
