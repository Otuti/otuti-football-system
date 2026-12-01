/**
 * DAYSTAR UNITED FC - SYSTEM INTEGRITY & REGRESSION VERIFICATION SUITE
 * Run with: node tests/verify_integrity.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const frontendDir = path.join(root, 'frontend');
const backendDir = path.join(root, 'backend');

const failures = [];
function assert(cond, msg) {
  if (!cond) failures.push(msg);
}

const htmlFiles = ['index.html', 'news.html', 'fixtures.html', 'standings.html', 'squad.html', 'academy.html', 'portal.html', '404.html'];
for (const file of htmlFiles) {
  const fullPath = path.join(frontendDir, file);
  assert(fs.existsSync(fullPath), `Missing frontend HTML file: ${file}`);
  const html = fs.readFileSync(fullPath, 'utf8');
  assert(!html.includes('via.placeholder.com'), `${file} still contains external via.placeholder.com fallback`);
  assert(!html.includes('javascript:void(0)'), `${file} still contains inaccessible javascript:void(0) href`);
  assert(html.includes('config.js'), `${file} must load config.js`);
  assert(html.includes('manifest.json'), `${file} must link manifest.json`);
}

const publicJs = fs.readFileSync(path.join(frontendDir, 'public.js'), 'utf8');
const appJs = fs.readFileSync(path.join(frontendDir, 'app.js'), 'utf8');

assert(!publicJs.includes("'daystar_db'"), 'public.js must use daystar_fc_db_v2 instead of stale daystar_db key');
assert(publicJs.includes('daystar_fc_db_v2'), 'public.js must sync with daystar_fc_db_v2');
assert(publicJs.includes('daystar_supporter_registrations'), 'public.js must queue supporter registrations');
assert(publicJs.includes('daystar_contact_inquiries'), 'public.js must persist contact inquiries');
assert(publicJs.includes('safeUrl('), 'public.js must use safeUrl sanitization');
assert(publicJs.includes("serviceWorker.register('./sw.js')"), 'public.js must register sw.js');

assert(appJs.includes('viewerDashboardHTML'), 'app.js must isolate Viewer role into viewerDashboardHTML');
assert(appJs.includes('inquiriesHTML'), 'app.js must include Public Inquiries inbox view');
assert(appJs.includes('let newStory = null;'), 'app.js openStoryModal must declare newStory in outer scope');
assert(appJs.includes('...parsed,'), 'app.js loadPublicContent must preserve full parsed CMS schema');
assert(appJs.includes('safeUrl('), 'app.js must use safeUrl sanitization');

const swJs = fs.readFileSync(path.join(frontendDir, 'sw.js'), 'utf8');
assert(swJs.includes('CACHE_NAME'), 'sw.js must define CACHE_NAME');

const academyCtrl = fs.readFileSync(path.join(backendDir, 'app/Http/Controllers/AcademyController.php'), 'utf8');
assert(!academyCtrl.includes("'jersey_number'"), 'AcademyController::promote must use Player schema column jersey');
assert(!academyCtrl.includes("'user' =>"), 'AcademyController must use username/full_name/user_id on ActivityLog');

const articleCtrl = fs.readFileSync(path.join(backendDir, 'app/Http/Controllers/ArticleController.php'), 'utf8');
assert(!articleCtrl.includes("'user' =>"), 'ArticleController must use username/full_name/user_id on ActivityLog');

const apiRoutes = fs.readFileSync(path.join(backendDir, 'routes/api.php'), 'utf8');
assert(apiRoutes.includes('/public/supporters'), 'api.php must expose public supporter registration route');
assert(apiRoutes.includes('/me/password'), 'api.php must expose self-service password change route');

// Verify Laravel bootstrap & AWS deployment files
const requiredFiles = [
  'backend/artisan',
  'backend/bootstrap/app.php',
  'backend/bootstrap/providers.php',
  'backend/public/index.php',
  'backend/config/app.php',
  'backend/config/auth.php',
  'backend/config/database.php',
  'backend/config/sanctum.php',
  'backend/Dockerfile',
  'amplify.yml',
  'deploy/aws-ec2-setup.sh',
  'deploy/nginx-aws-ec2.conf',
  'docker-compose.yml'
];
for (const rel of requiredFiles) {
  assert(fs.existsSync(path.join(root, rel)), `Missing required deployment/bootstrap file: ${rel}`);
}

if (failures.length) {
  console.error('❌ Verification failed:\n' + failures.map(f => '  - ' + f).join('\n'));
  process.exit(1);
}

console.log(`✅ All ${htmlFiles.length} HTML pages, frontend JS sync/security checks, PWA assets, and Laravel API schema checks passed.`);
