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
assert(publicJs.includes('DEFAULT_TEAM_LOGOS'), 'public.js must define DEFAULT_TEAM_LOGOS');
assert(publicJs.includes('resolveTeamCrest('), 'public.js must resolve team logos via resolveTeamCrest');
assert(publicJs.includes('renderArsenalFixtureCard('), 'public.js must render Arsenal-style fixture cards');
assert(publicJs.includes('renderFullLeagueScheduleFromFixtures('), 'public.js must render full league schedule from CMS/PDF fixtures');
assert(publicJs.includes('refreshPublicViewFromStorage('), 'public.js must auto-refresh public pages on storage updates');
assert(publicJs.includes("serviceWorker.register('./sw.js')"), 'public.js must register sw.js');
assert(publicJs.includes('getPortalPlayerPhoto'), 'public.js must resolve uploaded player portraits from portal DB');
assert(publicJs.includes('buildPublicArsenalProfileHtml'), 'public.js must render Arsenal-style player profile view');
assert(publicJs.includes('getMergedSquadRoster'), 'public.js must merge Admin-managed portal player profiles');
assert(publicJs.includes('fetchPublicArticlesFromApi'), 'public.js must sync published articles & hero photo from API');
assert(publicJs.includes('fetchPublicPlayersFromApi'), 'public.js must sync player profiles & photos from API');
assert(publicJs.includes('applyHeroBannerBackground'), 'public.js must apply fallback-safe hero banner background');

const publicStyle = fs.readFileSync(path.join(frontendDir, 'public-style.css'), 'utf8');
assert(!publicStyle.includes('photo-1508098682722-e99c43a406b2'), 'public-style.css must not use broken Unsplash hero image');
assert(publicStyle.includes('@media (max-width: 1024px)'), 'public-style.css must include tablet responsive breakpoint');

const portalHtml = fs.readFileSync(path.join(frontendDir, 'portal.html'), 'utf8');
assert(portalHtml.includes('mobileSidebarToggle'), 'portal.html must include mobile sidebar toggle button');
assert(portalHtml.includes('portalSidebar'), 'portal.html must include portalSidebar drawer id');
assert(portalHtml.includes('sidebarBackdrop'), 'portal.html must include sidebarBackdrop overlay');
assert(portalHtml.includes('mobileSidebarClose'), 'portal.html must include mobileSidebarClose button');

assert(appJs.includes('initMobileSidebar'), 'app.js must wire mobile sidebar drawer controls');
assert(appJs.includes('adminDashboardPlayersSectionHTML'), 'app.js must render player profiles & photos on Admin dashboard');
assert(appJs.includes('adminDashboardManagementSectionHTML'), 'app.js must render management & staff profiles & photos on Admin dashboard');
assert(appJs.includes('renderArsenalPlayerProfileHTML'), 'app.js must render Arsenal-style player profile preview in Admin dashboard');
assert(appJs.includes('syncPortalPlayersToPublicContent'), 'app.js must sync Admin player edits live to public squad content');
assert(appJs.includes('readPlayerPhotoAsDataUrl'), 'app.js must support resizing uploaded player and management profile photos');
assert(appJs.includes('readStoryImageAsDataUrl'), 'app.js must resize and compress uploaded story/hero photos');
assert(appJs.includes('syncAllLocalStoriesToBackend'), 'app.js must support syncing local CMS stories to backend API');

assert(appJs.includes('viewerDashboardHTML'), 'app.js must isolate Viewer role into viewerDashboardHTML');
assert(appJs.includes('inquiriesHTML'), 'app.js must include Public Inquiries inbox view');
assert(appJs.includes('let newStory = null;'), 'app.js openStoryModal must declare newStory in outer scope');
assert(appJs.includes('...parsed,'), 'app.js loadPublicContent must preserve full parsed CMS schema');
assert(appJs.includes('safeUrl('), 'app.js must use safeUrl sanitization');
assert(appJs.includes('ROLE_TEMPLATES'), 'app.js must define ROLE_TEMPLATES for non-hardcoded official accounts');
assert(appJs.includes('getUserAccessConfig'), 'app.js must resolve role permissions via getUserAccessConfig');
assert(appJs.includes('syncUserAccountFromRecord'), 'app.js must sync Management & Users records to login accounts');
assert(appJs.includes('openTeamLogoModal'), 'app.js must include Admin Team Logo Library manager');
assert(appJs.includes('requisitionsHTML'), 'app.js must include Treasury Matchday Requisitions module');
assert(appJs.includes('buildApprovalStampSvg'), 'app.js must generate official approval stamp/logo');
assert(appJs.includes('downloadRequisitionPDF'), 'app.js must generate and download requisition PDFs');
assert(appJs.includes('requisitionApprovalStatusCardHTML'), 'app.js must show requisition approval status and alarms on dashboards');
assert(appJs.includes('drawApprovalStampOnCanvas'), 'app.js must render taint-safe Canvas approval seal for PDF exports');
assert(appJs.includes('markContributionPaid'), 'app.js must support 1-click contribution payment linking');
assert(appJs.includes('markSponsorReceived'), 'app.js must support 1-click sponsor cash income linking');
assert(appJs.includes('openFixturesPdfImportModal'), 'app.js must support uploading fixtures/results/standings PDFs');
assert(appJs.includes('normalizePdfLineForParsing'), 'app.js must normalize pipe-delimited and kerning-spaced ADFA fixture PDFs');
assert(appJs.includes('recalculateStandingsFromPlayedMatches'), 'app.js must auto-calculate league standings from played matches');
assert(appJs.includes('syncAllFixtureSectionsAndStandings'), 'app.js must auto-sync fixtures across Match Center, Portal, and Standings');
assert(appJs.includes('syncPortalMatchesToPublicContent'), 'app.js must auto-sync Portal match edits into public fixtures and standings');

const swJs = fs.readFileSync(path.join(frontendDir, 'sw.js'), 'utf8');
assert(swJs.includes('CACHE_NAME'), 'sw.js must define CACHE_NAME');

const academyCtrl = fs.readFileSync(path.join(backendDir, 'app/Http/Controllers/AcademyController.php'), 'utf8');
assert(!academyCtrl.includes("'jersey_number'"), 'AcademyController::promote must use Player schema column jersey');
assert(!academyCtrl.includes("'user' =>"), 'AcademyController must use username/full_name/user_id on ActivityLog');

const articleCtrl = fs.readFileSync(path.join(backendDir, 'app/Http/Controllers/ArticleController.php'), 'utf8');
assert(!articleCtrl.includes("'user' =>"), 'ArticleController must use username/full_name/user_id on ActivityLog');

const playerCtrl = fs.readFileSync(path.join(backendDir, 'app/Http/Controllers/PlayerController.php'), 'utf8');
assert(playerCtrl.includes("'photo'"), 'PlayerController must validate player photo field');
assert(playerCtrl.includes('isAdmin('), 'PlayerController must restrict player photo updates to Admin authority');

const staffCtrl = fs.readFileSync(path.join(backendDir, 'app/Http/Controllers/StaffController.php'), 'utf8');
assert(staffCtrl.includes("'photo'"), 'StaffController must validate staff photo field');
assert(staffCtrl.includes('isAdmin()'), 'StaffController must restrict staff photo updates to Admin authority');

const userCtrl = fs.readFileSync(path.join(backendDir, 'app/Http/Controllers/UserController.php'), 'utf8');
assert(userCtrl.includes("'photo'"), 'UserController must validate and return management user photo field');

const apiRoutes = fs.readFileSync(path.join(backendDir, 'routes/api.php'), 'utf8');
assert(apiRoutes.includes('/public/supporters'), 'api.php must expose public supporter registration route');
assert(apiRoutes.includes('/me/password'), 'api.php must expose self-service password change route');
assert(apiRoutes.includes("Route::put('/users/{user}'"), 'api.php must expose user update route');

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
