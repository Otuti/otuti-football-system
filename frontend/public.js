/**
 * DAYSTAR UNITED FC - PUBLIC MULTI-PAGE ENGINE
 * Powers all public pages:
 * - index.html (Homepage)
 * - news.html (Dedicated News & Match Reports Hub)
 * - fixtures.html (Dedicated Fixtures, Results & Match Center)
 * - standings.html (Dedicated West Nile Regional League Standings)
 * - squad.html (Dedicated First Team Squad & Technical Staff)
 * - academy.html (Dedicated Youth Football Academy & Parent Enrollment)
 * 
 * Synchronized with Management Portal CMS (daystar_public_content)
 */

const PUBLIC_CONTENT_KEY = 'daystar_public_content';
const PUBLIC_API_BASE = (typeof window !== 'undefined' && window.DAYSTAR_API_BASE) || (
  typeof window !== 'undefined' && window.location.protocol.startsWith('http') && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1'
    ? `${window.location.origin}/api`
    : 'http://localhost:8000/api'
);
const LOCAL_PORTAL_DB_KEY = 'daystar_fc_db_v2';
const SUPPORTER_QUEUE_KEY = 'daystar_supporter_registrations';
const CONTACT_INQUIRIES_KEY = 'daystar_contact_inquiries';
let countdownTimerId = null;

function safeUrl(url, fallback = 'assets/daystar-crest.svg') {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (/^(https?:\/\/|\/|\.\/|assets\/|data:image\/(png|jpeg|jpg|gif|webp|svg\+xml);(base64,|utf8,))/i.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

const DEFAULT_TEAM_LOGOS = [
  { id: 'team_daystar', name: 'Daystar United', abbr: 'DU', color: '#071d3b', logo: 'assets/daystar-logo.png', aliases: ['Daystar United FC', 'Daystar FC', 'Daystar'] },
  { id: 'team_mvara', name: 'Mvara Boys', abbr: 'MB', color: '#b91c1c', logo: '', aliases: [] },
  { id: 'team_cloud9', name: 'Cloud 9', abbr: 'C9', color: '#0284c7', logo: '', aliases: [] },
  { id: 'team_abizardi', name: 'Abi-Zardi FC', abbr: 'AZ', color: '#15803d', logo: '', aliases: [] },
  { id: 'team_tanganyika', name: 'Tanganyika FC', abbr: 'TN', color: '#b45309', logo: '', aliases: ['Tanganyika'] },
  { id: 'team_ediofe', name: 'Ediofe FC', abbr: 'ED', color: '#6d28d9', logo: '', aliases: [] },
  { id: 'team_nyayia', name: 'Nyayia FC', abbr: 'NY', color: '#0f766e', logo: '', aliases: [] },
  { id: 'team_elite', name: 'Elite Soccer', abbr: 'ES', color: '#1d4ed8', logo: '', aliases: ['Elite SC'] },
  { id: 'team_ombaci', name: 'Ombaci SC', abbr: 'OM', color: '#be123c', logo: '', aliases: [] },
  { id: 'team_aruahill', name: 'Arua Hill Youth', abbr: 'AHY', color: '#111827', logo: '', aliases: ['Arua Hill Youth FC'] },
  { id: 'team_nebbi', name: 'Nebbi Central FC', abbr: 'NC', color: '#0369a1', logo: '', aliases: ['Nebbi Central'] },
  { id: 'team_onduparaka', name: 'Onduparaka Junior', abbr: 'OJ', color: '#166534', logo: '', aliases: ['Onduparaka Junior Team'] },
  { id: 'team_paidha', name: 'Paidha Black Angels Dev', abbr: 'PBA', color: '#334155', logo: '', aliases: [] },
  { id: 'team_moyo', name: 'Moyo Town Council', abbr: 'MTC', color: '#9a3412', logo: '', aliases: [] }
];

function buildTeamCrestSvgDataUrl(teamName = 'FC', abbr = '', accentColor = '#071d3b') {
  const letters = (String(abbr || '').trim() || String(teamName || 'FC')
    .replace(/\b(fc|sc|united|youth|dev|club)\b/gi, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0])
    .join('') || String(teamName || 'FC').slice(0, 2)).toUpperCase().slice(0, 3);
  const safeColor = /^#[0-9a-f]{3,8}$/i.test(String(accentColor || '')) ? accentColor : '#071d3b';
  const safeText = letters.replace(/[^A-Z0-9]/g, '') || 'FC';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M32 4 L56 12 V30 C56 46 44 56 32 60 C20 56 8 46 8 30 V12 Z" fill="${safeColor}" stroke="#e2e8f0" stroke-width="2.5"/><path d="M32 9 L51 15.5 V29.5 C51 42.5 41.5 51 32 54.5 C22.5 51 13 42.5 13 29.5 V15.5 Z" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.5"/><text x="32" y="38" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="${safeText.length > 2 ? '15' : '18'}" fill="#ffffff">${safeText}</text></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function normalizeTeamKey(name) {
  return String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function resolveTeamCrest(teamName, teamLogos = [], explicitLogo = '') {
  if (explicitLogo) {
    const safe = safeUrl(explicitLogo, '');
    if (safe) return { name: teamName, logo: safe, abbr: '', color: '#071d3b' };
  }
  const list = Array.isArray(teamLogos) && teamLogos.length ? teamLogos : DEFAULT_TEAM_LOGOS;
  const target = normalizeTeamKey(teamName);
  const match = list.find(t => {
    if (normalizeTeamKey(t.name) === target) return true;
    const aliases = Array.isArray(t.aliases) ? t.aliases : [];
    return aliases.some(a => normalizeTeamKey(a) === target);
  }) || list.find(t => target && (target.includes(normalizeTeamKey(t.name)) || normalizeTeamKey(t.name).includes(target)));

  if (match) {
    const customLogo = match.logo ? safeUrl(match.logo, '') : '';
    return {
      ...match,
      logo: customLogo || buildTeamCrestSvgDataUrl(match.name, match.abbr, match.color)
    };
  }
  if (target.includes('daystar')) {
    return { name: teamName, abbr: 'DU', color: '#071d3b', logo: 'assets/daystar-logo.png' };
  }
  return {
    name: teamName,
    abbr: '',
    color: '#1e293b',
    logo: buildTeamCrestSvgDataUrl(teamName, '', '#1e293b')
  };
}

function showPublicToast(message, type = 'info') {
  let root = document.getElementById('publicToastRoot');
  if (!root) {
    root = document.createElement('div');
    root.id = 'publicToastRoot';
    root.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:9999;display:grid;gap:8px;max-width:360px;';
    document.body.appendChild(root);
  }
  const el = document.createElement('div');
  const bg = type === 'success' ? '#15803d' : type === 'error' ? '#b91c1c' : '#071d3b';
  el.style.cssText = `background:${bg};color:#fff;padding:12px 16px;border-radius:8px;font-size:12.5px;font-weight:600;box-shadow:0 10px 25px rgba(0,0,0,0.22);border-left:4px solid #f2c94c;`;
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => el.remove(), 4000);
}

const DEFAULT_HERO_IMAGE = 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=1400&auto=format&fit=crop';
const BROKEN_HERO_IMAGE_PATTERN = /photo-1508098682722-e99c43a406b2/i;

function normalizeStoryImageUrl(url, fallback = DEFAULT_HERO_IMAGE) {
  const safe = safeUrl(url, fallback);
  return BROKEN_HERO_IMAGE_PATTERN.test(safe) ? fallback : safe;
}

const DEFAULT_PUBLIC_CONTENT = {
  stories: [
    {
      id: 'story_hero',
      isHero: true,
      tag: 'FEATURED STORY · MATCHDAY PREVIEW',
      badgeClass: 'match',
      category: 'Match Report',
      date: 'Saturday, November 14, 2026',
      author: 'Daystar Media Team',
      location: 'Alua Primary School Playground, Oluko Subcounty, Arua City',
      title: 'DAYSTAR UNITED GEAR UP FOR CRUNCH REGIONAL DERBY AT ALUA PRIMARY SCHOOL PLAYGROUND THIS SATURDAY',
      image: DEFAULT_HERO_IMAGE,
      excerpt: 'The Stars are putting the finishing touches to intensive training sessions under Coach Otuti Ronald. With momentum surging after their dramatic 2-1 victory over Nebbi Central, Daystar United FC welcome rival contenders Arua Hill Youth FC in a mouthwatering encounter that promises sparks, passion, and electric community support in Ayivu East.',
      paragraphs: [
        "The atmosphere across Oluko Subcounty and the wider Ayivu East Constituency is electric as Daystar United FC complete preparations for Saturday's high-stakes West Nile Regional League fixture against Arua Hill Youth FC at the Alua Primary School Playground.",
        "Following an exhilarating 2-1 comeback victory over Nebbi Central FC last weekend, the Stars head into this weekend's encounter with momentum on their side and the top spot on the league standings firmly within their grasp.",
        "Head Coach Otuti Ronald put the squad through intensive tactical drills on Thursday morning, focusing on defensive compactness, swift transitions through midfield dynamo Emmanuel Drani, and clinical finishing from top scorer Denis Aliga.",
        "Speaking during the pre-match press conference at the Alua training base, Coach Otuti expressed supreme confidence in the boys while urging utmost focus and discipline:",
        "\"Every game at Alua is a festival of football for our community. We know Arua Hill Youth possess great pace, but our boys have built unmatched stamina and mental fortitude. Our motto is 'NEVER GIVE UP' — regardless of whether we score first or have to dig deep. We invite every supporter across Arua City to paint Alua Navy and Red this Saturday.\"",
        "Club Captain and midfield anchor Ronald Otuti also emphasized the special connection between the players and local supporters:",
        "\"When we step onto the pitch at Alua, we are not just playing for three points; we are playing for the pride of our families, our elders, and every child in Oluko dreaming of a brighter future. We urge everyone to turn up in large numbers and cheer the Stars from the opening whistle to the final whistle.\"",
        "Gates open at 2:00 PM EAT, with kickoff officially scheduled for 4:00 PM EAT. Admission is completely free for local community members."
      ]
    },
    {
      id: 'story_nebbi',
      isHero: false,
      tag: 'MATCH REPORT · FULL TIME',
      badgeClass: 'match',
      category: 'Match Report',
      date: 'Nov 10, 2026',
      author: 'Staff Reporter',
      location: 'Alua Primary School Playground',
      title: 'Thrilling Comeback: Daystar United Edge Out Nebbi Central 2-1 in Nail-Biting Clash',
      image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=1200&auto=format&fit=crop',
      excerpt: 'Two stunning second-half strikes from forward Denis Aliga and midfielder Emmanuel Drani overturned an early deficit to secure maximum points for the home side at Alua Playground.',
      paragraphs: [
        "Daystar United FC demonstrated tremendous grit, character, and tactical resilience to overturn a one-goal deficit and defeat Nebbi Central FC 2-1 in front of a capacity crowd at Alua Playground.",
        "The visitors had taken the lead against the run of play in the 31st minute through Patrick Orombi's glancing header from a set-piece. Nebbi Central subsequently defended deep, attempting to frustrate the Stars throughout the first half.",
        "However, a tactical reshuffle at halftime by the Daystar technical team transformed the contest. The introduction of fresh wingers stretched the Nebbi backline, opening up pockets of space in the attacking third.",
        "In the 74th minute, winger Denis Aliga brought the stadium to its feet with an unstoppable 22-yard curling effort that nestled into the top right corner. The equalizer sent the home supporters into raptures.",
        "With momentum firmly on their side, Daystar poured forward in search of the winner. The breakthrough arrived in the 88th minute when midfielder Emmanuel Drani pounced on a loose ball inside the penalty box following a goalmouth scramble, slotting home with composure.",
        "The referee blew the final whistle after five minutes of stoppage time, securing all three points for Daystar United FC and sending them clear at the summit of the table with 33 points from 14 matches."
      ]
    },
    {
      id: 'story_tech',
      isHero: false,
      tag: 'CLUB ANNOUNCEMENT',
      badgeClass: 'club',
      category: 'Club Announcement',
      date: 'Nov 8, 2026',
      author: 'Club Secretariat',
      location: 'Arua City, Uganda',
      title: 'Daystar United FC Expands Technical Bench & Appoints Youth Development Lead',
      image: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?q=80&w=1200&auto=format&fit=crop',
      excerpt: 'The Executive Committee has formally bolstered the club\'s technical staff to oversee structured grassroots talent identification across Oluko Subcounty and the wider Ayivu East Constituency.',
      paragraphs: [
        "The Executive Committee of Daystar United Football Club is pleased to announce strategic additions to our technical bench and youth development department ahead of the critical mid-season campaign.",
        "In line with our founding mission as a Community-Based Organisation (CBO) committed to youth empowerment, the club has appointed a dedicated Youth Conditioning and Academy Lead to oversee player development across our junior age categories (U-14, U-17, and developmental reserves).",
        "Club Secretary affirmed that structured training methods, sports science fundamentals, and academic tracking will be integrated into the youth program to ensure young athletes thrive both on the field and in the classroom.",
        "\"Daystar United FC is built on five core pillars: Discipline, Teamwork, Development, Community, and Excellence. Expanding our technical staff gives our talented youngsters from Oluko and Ayivu East the professional coaching framework they deserve.\"",
        "The new coaching staff have already commenced work and will oversee weekend training sessions at Alua Primary School Playground."
      ]
    },
    {
      id: 'story_clinic',
      isHero: false,
      tag: 'COMMUNITY & YOUTH INITIATIVE',
      badgeClass: 'community',
      category: 'Community & Youth',
      date: 'Nov 5, 2026',
      author: 'Community Outreach Desk',
      location: 'Alua Primary School, Ayivu East',
      title: 'Grassroots Outreach: Over 120 Youths Participate in Daystar Football Clinic at Alua',
      image: 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?q=80&w=1200&auto=format&fit=crop',
      excerpt: 'Inspiring the next generation through sports discipline: Daystar senior players and coaches hosted an uplifting football and life skills clinic for primary pupils in Ayivu East.',
      paragraphs: [
        "More than 120 boys and girls gathered at Alua Primary School Playground on Saturday for a day filled with football instruction, teamwork drills, and leadership mentoring, conducted by Daystar United FC players and officials.",
        "The outreach initiative was organized under the club's Community Social Responsibility (CSR) program, designed to harness the power of football in keeping youths engaged in positive community activities, avoiding antisocial vices, and developing discipline.",
        "Participants were grouped by age brackets and guided through basic dribbling, passing, ball control, and goalkeeping fundamentals. Senior club figures gave motivational talks on perseverance, time management, and the value of education.",
        "In addition to on-pitch coaching, Daystar United FC donated footballs, training bibs, and school exercise books to participating pupils from Alua Primary School and neighboring schools in Oluko.",
        "\"Our club belongs to the community. Every child here has potential, and by investing our time and resources into them today, we are building the leaders and football stars of tomorrow,\" noted the club's community liaison."
      ]
    },
    {
      id: 'story_captain',
      isHero: false,
      tag: 'SQUAD SPOTLIGHT · INTERVIEW',
      badgeClass: 'squad',
      category: 'Squad Spotlight',
      date: 'Nov 2, 2026',
      author: 'Daystar Media Team',
      location: 'Daystar Training Base',
      title: 'Captain\'s Corner: "Our Motto is \'Never Give Up\' — And We Live It Every Single Match"',
      image: 'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?q=80&w=1200&auto=format&fit=crop',
      excerpt: 'Skipper Ronald Otuti shares insights on squad brotherhood, tactical preparation, mental fortitude, and why playing for Daystar United FC is a badge of community pride.',
      paragraphs: [
        "In an intimate sit-down interview, Daystar United FC team captain Ronald Otuti reflected on the journey of the club, the unity inside the dressing room, and their ambitions for the current season.",
        "\"When you look around our dressing room, you see hunger, commitment, and genuine brotherhood. None of us takes the Daystar badge for granted. Many of our boys walk long distances to be on the pitch every single morning because we believe in where this club is heading.\"",
        "Asked about the origins of the club's motto — 'NEVER GIVE UP' — the captain shared a touching perspective on the club's grassroots beginnings in Oluko:",
        "\"We started with very little — just passion, a football, and a bare pitch at Alua. There were times when transport was difficult, or when kit was scarce. But our elders and supporters stood by us. We made a pact that no matter how hard things get, whether we are down a goal or facing life's hardships, Daystar never yields. That mentality defines who we are.\"",
        "The captain concluded with a message to the supporters: \"To our incredible fans across Arua City, we hear your drums, we hear your songs. Keep standing with us, and we will give everything on that pitch to bring honors home.\""
      ]
    },
    {
      id: 'story_paidha',
      isHero: false,
      tag: 'MATCH REPORT · AWAY DAY',
      badgeClass: 'match',
      category: 'Match Report',
      date: 'Oct 28, 2026',
      author: 'Matchday Reporter',
      location: 'Zombo District',
      title: 'Resilient Defense & Clean Sheet Seals Crucial Away Points at Paidha',
      image: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=1200&auto=format&fit=crop',
      excerpt: 'A disciplined tactical showcase saw the Stars repel relentless pressure to emerge 1-0 victors in Zombo district, cementing our position atop the regional standings.',
      paragraphs: [
        "A resolute defensive display propelled Daystar United FC to a hard-fought 1-0 away victory against Paidha Black Angels Dev in a tense West Nile Regional League encounter.",
        "Goalkeeper Alex Koma produced three world-class saves in the first half to keep the hosts at bay amidst fierce pressure and heavy underfoot conditions.",
        "The decisive moment arrived shortly after the restart when midfielder Emmanuel Drani threaded a defense-splitting through pass to Ronald Otuti, who finished with clinical composure past the advancing goalkeeper.",
        "The back four held firm through eight minutes of injury time to claim a memorable clean sheet and all three points on the road, earning widespread praise from travelling supporters."
      ]
    },
    {
      id: 'story_membership',
      isHero: false,
      tag: 'CLUB ANNOUNCEMENT',
      badgeClass: 'club',
      category: 'Club Announcement',
      date: 'Oct 22, 2026',
      author: 'Club Secretariat',
      location: 'Oluko, Arua City',
      title: '2026/2027 Official Fans Membership & Supporters Drive Officially Launched',
      image: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?q=80&w=1200&auto=format&fit=crop',
      excerpt: 'Fans across Arua City, West Nile, and the diaspora can now officially register as members, participate in club assemblies, and contribute towards our community sports complex vision.',
      paragraphs: [
        "Daystar United Football Club is thrilled to invite all fans, alumni, business partners, and well-wishers to become officially registered members of the club for the 2026/2027 season.",
        "As a registered Community-Based Organisation, club members enjoy voting privileges at annual general assemblies, receive exclusive club merchandise discounts, and directly support the youth sports academy and equipment fund.",
        "Membership categories have been tailored to cater for every supporter, including Ordinary Supporter, Silver Member, Gold Benefactor, and Corporate Community Patron.",
        "Registration forms and payment details can be obtained at the club secretariat in Oluko or by reaching out to the club's executive committee through official channels."
      ]
    }
  ],

  matchCenter: {
    badge: 'MATCH DAY 1',
    competition: 'ADFA Arua City Zone 5th Division · 2026/27',
    homeTeam: 'Daystar United',
    homeCrest: 'assets/daystar-logo.png',
    awayTeam: 'Mvara Boys',
    awayAbbr: 'MB',
    venue: 'Alua Primary School Playground (Alua P/S)',
    venueSub: 'Oluko Subcounty, Ayivu East, Arua City',
    dateLabel: 'Tuesday, Dec 08, 2026 · 4:00 PM EAT',
    targetDate: '2026-12-08T16:00:00'
  },

  latestResult: {
    homeTeam: 'Daystar United FC',
    homeScore: '2',
    awayTeam: 'Nebbi Central FC',
    awayScore: '1',
    scorers: 'Pre-Season Friendly · D. Aliga 74\', E. Drani 88\''
  },

  fixtures: [
    { id: 'fix_1', teamGroup: 'men', date: '08/12/2026 · 4:00 PM', isoDate: '2026-12-08', time: '16:00', homeTeam: 'DAYSTAR UNITED', awayTeam: 'MVARA BOYS', venue: 'ALUA P/S (Home)', comp: 'ADFA 5th Division · Match Day 1 (S/No 2)', status: 'Upcoming', infoNote: 'Free community admission at Alua Primary School Playground. Gates open at 2:30 PM EAT.' },
    { id: 'fix_2', teamGroup: 'men', date: '11/12/2026 · 4:00 PM', isoDate: '2026-12-11', time: '16:00', homeTeam: 'CLOUD 9', awayTeam: 'DAYSTAR UNITED', venue: 'ARUA P/S (Away)', comp: 'ADFA 5th Division · Match Day 2 (S/No 7)', status: 'Upcoming' },
    { id: 'fix_3', teamGroup: 'men', date: '15/12/2026 · 4:00 PM', isoDate: '2026-12-15', time: '16:00', homeTeam: 'DAYSTAR UNITED', awayTeam: 'ABI-ZARDI FC', venue: 'ALUA P/S (Home)', comp: 'ADFA 5th Division · Match Day 3 (S/No 12)', status: 'Upcoming', infoNote: 'Free entry for Oluko & Ayivu East supporters. Arrive early for academy curtain-raiser.' },
    { id: 'fix_4', teamGroup: 'men', date: '18/12/2026 · 4:00 PM', isoDate: '2026-12-18', time: '16:00', homeTeam: 'TANGANYIKA FC', awayTeam: 'DAYSTAR UNITED', venue: 'BARIFA (Away)', comp: 'ADFA 5th Division · Match Day 4 (S/No 16)', status: 'Upcoming' },
    { id: 'fix_5', teamGroup: 'men', date: '22/12/2026 · 4:00 PM', isoDate: '2026-12-22', time: '16:00', homeTeam: 'DAYSTAR UNITED', awayTeam: 'EDIOFE FC', venue: 'ALUA P/S (Home)', comp: 'ADFA 5th Division · Match Day 5 (S/No 19)', status: 'Upcoming', infoNote: 'Festive community matchday at Alua P/S. Supporter club registration open pitchside.' },
    { id: 'fix_6', teamGroup: 'men', date: '05/01/2027 · 4:00 PM', isoDate: '2027-01-05', time: '16:00', homeTeam: 'NYAYIA FC', awayTeam: 'DAYSTAR UNITED', venue: 'JIAKO P/S (Away)', comp: 'ADFA 5th Division · Match Day 6 (S/No 22)', status: 'Upcoming' },
    { id: 'fix_7', teamGroup: 'men', date: '08/01/2027 · 4:00 PM', isoDate: '2027-01-08', time: '16:00', homeTeam: 'DAYSTAR UNITED', awayTeam: 'ELITE SOCCER', venue: 'ALUA P/S (Home)', comp: 'ADFA 5th Division · Match Day 7 (S/No 25)', status: 'Upcoming', infoNote: 'Free admission at Alua P/S.' },
    { id: 'fix_8', teamGroup: 'men', date: '15/01/2027 · 4:00 PM', isoDate: '2027-01-15', time: '16:00', homeTeam: 'OMBACI SC', awayTeam: 'DAYSTAR UNITED', venue: 'ALIBA P/S (Away)', comp: 'ADFA 5th Division · Match Day 9 (S/No 33)', status: 'Upcoming' },
    { id: 'res_dec_1', teamGroup: 'men', date: '03/12/2026', isoDate: '2026-12-03', time: '16:00', homeTeam: 'DAYSTAR UNITED', awayTeam: 'ARUA HILL YOUTH', score: '2 - 0', venue: 'ALUA P/S (Home)', comp: 'Club Friendly', status: 'Played', scorers: 'D. Aliga 28\', R. Otuti 79\'' },
    { id: 'res_nov_1', teamGroup: 'men', date: 'Nov 10, 2026', isoDate: '2026-11-10', time: '16:00', homeTeam: 'DAYSTAR UNITED', awayTeam: 'NEBBI CENTRAL FC', score: '2 - 1', venue: 'ALUA P/S (Home)', comp: 'West Nile Regional League', status: 'Played', scorers: 'D. Aliga 74\', E. Drani 88\'' },
    { id: 'res_nov_2', teamGroup: 'men', date: 'Nov 03, 2026', isoDate: '2026-11-03', time: '16:00', homeTeam: 'PAIDHA BLACK ANGELS DEV', awayTeam: 'DAYSTAR UNITED', score: '0 - 1', venue: 'Zombo District Ground', comp: 'West Nile Regional League', status: 'Played', scorers: 'R. Otuti 52\'' },
    { id: 'res_oct_1', teamGroup: 'men', date: 'Oct 15, 2026', isoDate: '2026-10-15', time: '16:00', homeTeam: 'DAYSTAR UNITED', awayTeam: 'MOYO TOWN COUNCIL', score: '3 - 0', venue: 'ALUA P/S (Home)', comp: 'West Nile Regional League', status: 'Played', scorers: 'D. Aliga 14\', 68\', R. Otuti 81\'' }
  ],

  teamLogos: DEFAULT_TEAM_LOGOS,

  venueAdmission: {
    title: '🏟️ Match Venue & Supporter Admission',
    venueName: 'Alua Primary School Playground (Alua P/S)',
    location: 'Oluko Subcounty, Ayivu East Constituency, Arua City',
    description: 'All Daystar United FC home matches in the ADFA Arua City Zone 5th Division 2026-2027 Season are hosted at Alua Primary School Playground (Alua P/S) at 4:00 PM EAT. General admission is free for local community members.'
  },

  standings: [
    { pos: 1, name: '⭐ DAYSTAR UNITED', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: '+0', pts: 0, isHighlight: true, form: [] },
    { pos: 2, name: 'ABI-ZARDI FC', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: '+0', pts: 0, isHighlight: false, form: [] },
    { pos: 3, name: 'CLOUD 9', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: '+0', pts: 0, isHighlight: false, form: [] },
    { pos: 4, name: 'EDIOFE FC', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: '+0', pts: 0, isHighlight: false, form: [] },
    { pos: 5, name: 'ELITE SC', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: '+0', pts: 0, isHighlight: false, form: [] },
    { pos: 6, name: 'MVARA BOYS', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: '+0', pts: 0, isHighlight: false, form: [] },
    { pos: 7, name: 'NYAYIA FC', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: '+0', pts: 0, isHighlight: false, form: [] },
    { pos: 8, name: 'OMBACI SC', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: '+0', pts: 0, isHighlight: false, form: [] },
    { pos: 9, name: 'TANGANYIKA FC', played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: '+0', pts: 0, isHighlight: false, form: [] }
  ],

  squad: {
    goalkeepers: [
      { name: 'Alex Koma', number: '1', role: 'First Choice Goalkeeper', age: 24, appearances: 14, cleanSheets: 8, initials: 'AK', bg: '#fef3c7', color: '#d97706' },
      { name: 'David Andama', number: '18', role: 'Goalkeeper', age: 21, appearances: 2, cleanSheets: 1, initials: 'DA', bg: '#e0f2fe', color: '#0284c7' }
    ],
    defenders: [
      { name: 'Rashid Ezama', number: '3', role: 'Center Back (Vice Captain)', age: 26, appearances: 14, cleanSheets: 8, initials: 'RE', bg: '#fee2e2', color: '#dc2626' },
      { name: 'Geoffrey Bada', number: '4', role: 'Center Back / Stopper', age: 23, appearances: 13, cleanSheets: 7, initials: 'GB', bg: '#071d3b', color: '#fff' },
      { name: 'Derrick Draniku', number: '2', role: 'Right Back (Academy Graduate)', age: 19, appearances: 11, cleanSheets: 6, initials: 'DD', bg: '#dcfce7', color: '#16a34a' },
      { name: 'Innocent Candia', number: '5', role: 'Left Back', age: 22, appearances: 12, cleanSheets: 6, initials: 'IC', bg: '#f1f5f9', color: '#071d3b' }
    ],
    midfielders: [
      { name: 'Emmanuel Drani', number: '8', role: 'Central Midfielder / Playmaker', age: 22, appearances: 14, goals: 6, initials: 'ED', bg: '#e0f2fe', color: '#0284c7' },
      { name: 'Denis Aliga', number: '7', role: 'Attacking Winger / Vice Captain', age: 23, appearances: 14, goals: 8, initials: 'DA', bg: '#fee2e2', color: '#dc2626' },
      { name: 'Patrick Anguyo', number: '6', role: 'Defensive Midfielder / Anchor', age: 25, appearances: 13, goals: 1, initials: 'PA', bg: '#fef3c7', color: '#d97706' },
      { name: 'Stephen Mundua', number: '16', role: 'Attacking Midfielder', age: 20, appearances: 9, goals: 3, initials: 'SM', bg: '#071d3b', color: '#fff' }
    ],
    forwards: [
      { name: 'Otuti Ronald', number: '10', role: 'Forward / Club Captain', age: 25, appearances: 14, goals: 11, initials: 'RO', bg: '#071d3b', color: '#fff' },
      { name: 'Samuel Draniku', number: '9', role: 'Center Forward / Striker', age: 22, appearances: 12, goals: 7, initials: 'SD', bg: '#fee2e2', color: '#dc2626' },
      { name: 'Ronald Otuti Junior', number: '19', role: 'Forward (Academy Scholar)', age: 19, appearances: 8, goals: 4, initials: 'RJ', bg: '#dcfce7', color: '#16a34a' }
    ],
    technicalStaff: [
      { name: 'Otuti Ronald', role: 'Head Coach & Team Manager' },
      { name: 'Coach Denis Aliga', role: 'Assistant Coach & Conditioning Lead' },
      { name: 'Dr. Michael Dralega', role: 'Team Medical Officer / Physiotherapist' },
      { name: 'Moses Bada', role: 'Equipment & Logistics Manager' }
    ]
  },

  sponsors: [
    '🏛️ Oluko Subcounty Sports Committee',
    '🌾 Ayivu East Farmers & Business Initiative',
    '🏫 Alua Community Education Fund',
    '⚽ West Nile Football Association'
  ],

  donationAccounts: {
    heading: 'Support Daystar United FC Grassroots Football & Academy',
    subheading: 'Daystar United FC is a registered community-based organisation driving youth empowerment, football development, and discipline in Oluko Subcounty, Ayivu East Constituency, Arua City. Your contributions directly fund youth equipment, player transport across West Nile, and academic scholarships.',
    treasurerName: 'Club Treasurer / Secretariat',
    treasurerPhone: '+256 772 123 456',
    treasurerEmail: 'support@daystarunitedfc.org',
    banks: [
      {
        bankName: 'Centenary Bank Uganda',
        accountName: 'Daystar United Football Club',
        accountNumber: '31000987654',
        branch: 'Arua Branch',
        currency: 'UGX',
        swift: 'CERBUGKA'
      },
      {
        bankName: 'Stanbic Bank Uganda',
        accountName: 'Daystar United Football Club',
        accountNumber: '9030018273645',
        branch: 'Arua Branch',
        currency: 'UGX / USD',
        swift: 'SBICUGKX'
      }
    ],
    mobileMoney: [
      {
        provider: 'MTN Mobile Money',
        accountName: 'Daystar United FC / Otuti Ronald',
        number: '0772 123 456',
        merchantCode: '654321',
        instructions: 'MoMoPay Merchant: 654321 or Send Money to 0772 123 456'
      },
      {
        provider: 'Airtel Money',
        accountName: 'Daystar United FC / Otuti Ronald',
        number: '0701 987 654',
        merchantCode: '123456',
        instructions: 'AirtelPay Merchant: 123456 or Send Money to 0701 987 654'
      }
    ]
  },

  socialChannels: {
    facebook: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: 'DAYSTAR UNITED FC OLUKO',
      url: 'https://www.facebook.com/share/g/1DiT8HZDSH/',
      directGroupUrl: 'https://www.facebook.com/share/g/1DiT8HZDSH/',
      directPageUrl: 'https://www.facebook.com/share/g/1DiT8HZDSH/',
      desc: 'Official Facebook Group and Page for DAYSTAR UNITED FC OLUKO. High-definition match photos from Alua Playground, official announcements, and community discussions.'
    },
    whatsappGroup: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: 'DAYSTAR UNITED FC OLUKO (Fans Group)',
      url: 'https://chat.whatsapp.com/KKgrq2TVrYV92dT6dgmdLQ?s=sh&p=a&iam=2',
      fallbackJoinUrl: 'https://chat.whatsapp.com/KKgrq2TVrYV92dT6dgmdLQ?s=sh&p=a&iam=2',
      desc: 'Interactive supporters and community group. Starting XI reactions, matchday travel coordination, fan debates, and youth academy discussions.'
    },
    whatsappChannel: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: 'DAYSTAR UNITED FC OLUKO (Official Channel)',
      url: 'https://whatsapp.com/channel/0029Vb7FBv2F6smuWt0nRB1V',
      fallbackJoinUrl: 'https://whatsapp.com/channel/0029Vb7FBv2F6smuWt0nRB1V',
      desc: 'Official 1-way verified broadcast channel. Instant breaking news, confirmed lineups, live score alerts, and club press bulletins directly on WhatsApp.'
    },
    youtube: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: '@daystarunitedfcoluko8716',
      url: 'https://youtube.com/@daystarunitedfcoluko8716?si=MFIQadNdad23oqTX',
      searchUrl: 'https://youtube.com/@daystarunitedfcoluko8716?si=MFIQadNdad23oqTX',
      desc: 'Watch full-length match highlights, goal replays, Coach Otuti Ronald tactical interviews, and youth academy skill development series.'
    },
    twitter: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: '@DaystarFC_Arua',
      url: 'https://twitter.com/DaystarFC_Arua',
      desc: 'Live minute-by-minute matchday commentary, half-time and full-time scores, and regional league table alerts.'
    },
    instagram: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: '@DaystarUnitedFC',
      url: 'https://instagram.com/DaystarUnitedFC',
      desc: 'Matchday photo albums, squad training reels, and behind-the-scenes celebrations from Alua Playground.'
    },
    tiktok: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: '@DaystarUnitedFC',
      url: 'https://tiktok.com/@DaystarUnitedFC',
      desc: 'Viral grassroots skills, trick shots, matchday celebrations, and youth academy highlights from Ayivu East.'
    },
    webhook: {
      url: '',
      autoSyndicate: true
    }
  },

  bulletins: [
    {
      id: 'bulletin_1',
      pinned: true,
      category: 'Executive Statement',
      badgeClass: 'club',
      title: 'Daystar United FC 2026/2027 Season Membership & Community Drive Officially Launched',
      author: 'Executive Secretariat',
      date: 'November 2026',
      summary: 'The Executive Board of Daystar United FC announces the commencement of official supporter registrations across Oluko Subcounty, Ayivu East, and Arua City. Registered members receive personalized digital membership passes, voting rights at general club assemblies, and priority admission.',
      actionText: 'Join Supporters Club →',
      actionType: 'supporterModal'
    },
    {
      id: 'bulletin_2',
      pinned: false,
      category: 'Matchday Advisory',
      badgeClass: 'match',
      title: 'Supporter Guidelines & Parking Arrangements for Matchday 15 at Alua Primary Playground',
      author: 'Grounds & Security Committee',
      date: 'Matchday 15 · Nov 2026',
      summary: 'Gates open at 2:00 PM ahead of the 4:00 PM kickoff against Arua Hill Youth FC. Spectator admission is 100% free for all community members. Designate parking areas along the lower field perimeters with local stewards and security personnel on duty.',
      actionText: 'View Match Venue Info →',
      actionType: 'contactModal'
    },
    {
      id: 'bulletin_3',
      pinned: false,
      category: 'Youth Academy Desk',
      badgeClass: 'academy',
      title: 'Grassroots Talent Scouting: Saturday Free Trials for Ages 8–18 at Alua Ground',
      author: 'Youth Development Desk',
      date: 'Every Saturday Morning',
      summary: 'Under the guidance of licensed coaches, Daystar Youth Football Academy holds weekly talent evaluation sessions every Saturday from 8:00 AM to 11:30 AM. Parents and guardians across West Nile are invited to register their children free of charge.',
      actionText: 'Academy Trials Info →',
      actionType: 'academyLink'
    }
  ]
};

let apiStoriesCache = null;
let apiStoriesLoaded = false;
let apiPlayersCache = null;
let apiMatchesCache = null;

function normalizeStoriesList(list) {
  if (!Array.isArray(list)) return [];
  return list.map(s => ({
    ...s,
    image: normalizeStoryImageUrl(s?.image, DEFAULT_HERO_IMAGE)
  }));
}

function getPublicContent() {
  try {
    const raw = localStorage.getItem(PUBLIC_CONTENT_KEY);
    if (!raw) {
      try {
        localStorage.setItem(PUBLIC_CONTENT_KEY, JSON.stringify(DEFAULT_PUBLIC_CONTENT));
      } catch (storageErr) {}
      return {
        ...DEFAULT_PUBLIC_CONTENT,
        stories: apiStoriesLoaded ? apiStoriesCache : DEFAULT_PUBLIC_CONTENT.stories,
        fixtures: apiMatchesCache && apiMatchesCache.length ? apiMatchesCache : DEFAULT_PUBLIC_CONTENT.fixtures
      };
    }
    const parsed = JSON.parse(raw);
    const localStories = parsed.stories && parsed.stories.length ? normalizeStoriesList(parsed.stories) : DEFAULT_PUBLIC_CONTENT.stories;
    const stories = apiStoriesLoaded ? apiStoriesCache : localStories;
    const fixtures = (apiMatchesCache && apiMatchesCache.length) ? apiMatchesCache : (parsed.fixtures || DEFAULT_PUBLIC_CONTENT.fixtures);
    return {
      stories,
      matchCenter: parsed.matchCenter || DEFAULT_PUBLIC_CONTENT.matchCenter,
      latestResult: parsed.latestResult || DEFAULT_PUBLIC_CONTENT.latestResult,
      fixtures,
      teamLogos: (Array.isArray(parsed.teamLogos) && parsed.teamLogos.length) ? parsed.teamLogos : DEFAULT_PUBLIC_CONTENT.teamLogos,
      venueAdmission: parsed.venueAdmission || DEFAULT_PUBLIC_CONTENT.venueAdmission,
      standings: parsed.standings || DEFAULT_PUBLIC_CONTENT.standings,
      squad: parsed.squad || DEFAULT_PUBLIC_CONTENT.squad,
      sponsors: parsed.sponsors || DEFAULT_PUBLIC_CONTENT.sponsors,
      donationAccounts: parsed.donationAccounts || DEFAULT_PUBLIC_CONTENT.donationAccounts,
      socialChannels: (() => {
        const sc = parsed.socialChannels ? { ...DEFAULT_PUBLIC_CONTENT.socialChannels, ...parsed.socialChannels } : { ...DEFAULT_PUBLIC_CONTENT.socialChannels };
        if (!sc.youtube || !sc.youtube.url || sc.youtube.url.includes('@DaystarUnitedFCOluko')) {
          sc.youtube = { ...DEFAULT_PUBLIC_CONTENT.socialChannels.youtube };
        }
        if (!sc.whatsappChannel || !sc.whatsappChannel.url || sc.whatsappChannel.url.includes('DaystarUnitedFCOluko')) {
          sc.whatsappChannel = { ...DEFAULT_PUBLIC_CONTENT.socialChannels.whatsappChannel };
        }
        if (!sc.whatsappGroup || !sc.whatsappGroup.url || sc.whatsappGroup.url.includes('DaystarUnitedFCOluko')) {
          sc.whatsappGroup = { ...DEFAULT_PUBLIC_CONTENT.socialChannels.whatsappGroup };
        }
        if (!sc.facebook || !sc.facebook.url || sc.facebook.url.includes('search/groups') || sc.facebook.url.includes('daystarunitedfcoluko')) {
          sc.facebook = { ...DEFAULT_PUBLIC_CONTENT.socialChannels.facebook };
        }
        return sc;
      })(),
      bulletins: (parsed.bulletins && parsed.bulletins.length) ? parsed.bulletins : DEFAULT_PUBLIC_CONTENT.bulletins,
      brandIdentity: parsed.brandIdentity || null
    };
  } catch (e) {
    return DEFAULT_PUBLIC_CONTENT;
  }
}

function applyHeroBannerBackground(heroEl, imageUrl) {
  if (!heroEl) return;
  const resolvedImg = normalizeStoryImageUrl(imageUrl, DEFAULT_HERO_IMAGE);
  const paintBg = (img) => {
    heroEl.style.background = `linear-gradient(180deg, rgba(7, 29, 59, 0.42) 0%, rgba(4, 18, 38, 0.94) 100%), url('${img}') center/cover no-repeat, url('assets/daystar-logo.png') center/180px no-repeat #071d3b`;
  };
  paintBg(resolvedImg);

  if (resolvedImg && !resolvedImg.startsWith('data:') && resolvedImg !== 'assets/daystar-logo.png' && resolvedImg !== 'assets/daystar-crest.svg') {
    const probe = new Image();
    probe.onerror = () => {
      if (resolvedImg !== DEFAULT_HERO_IMAGE) {
        const fb = new Image();
        fb.onerror = () => paintBg('assets/daystar-logo.png');
        fb.onload = () => paintBg(DEFAULT_HERO_IMAGE);
        fb.src = DEFAULT_HERO_IMAGE;
      } else {
        paintBg('assets/daystar-logo.png');
      }
    };
    probe.src = resolvedImg;
  }
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * 1. Homepage Rendering (index.html)
 */
function renderHomePage() {
  const data = getPublicContent();

  // Hero Story
  const heroStory = data.stories.find(s => s.isHero) || data.stories[0];
  const heroEl = document.getElementById('homeHeroBanner');
  if (heroEl && heroStory) {
    applyHeroBannerBackground(heroEl, heroStory.image);
    heroEl.innerHTML = `
      <div>
        <span class="hero-tag">${escapeHtml(heroStory.tag || 'FEATURED STORY · BREAKING NEWS')}</span>
        <h2 class="hero-title">${escapeHtml(heroStory.title)}</h2>
        <div class="hero-meta">
          <span>📅 ${escapeHtml(heroStory.date)}</span>
          <span>✍️ ${escapeHtml(heroStory.author || 'Daystar Media')}</span>
          <span>📍 ${escapeHtml(heroStory.location || 'Alua Primary Playground')}</span>
        </div>
        <p class="hero-excerpt">${escapeHtml(heroStory.excerpt)}</p>
        <div class="hero-actions-row">
          <button type="button" class="hero-btn" onclick="openStory('${escapeHtml(heroStory.id)}')">
            <span>Read Full Story</span>
            <span>→</span>
          </button>
          <button type="button" class="hero-btn-secondary" onclick="openDonationModal()" title="Support Daystar United FC via Bank or Mobile Money">
            <span>💛 Support Club</span>
          </button>
        </div>
      </div>
    `;
  }

  // Home News Preview (Top 4 stories)
  const homeNewsGrid = document.getElementById('homeNewsCards');
  if (homeNewsGrid) {
    const previewStories = data.stories.slice(0, 4);
    homeNewsGrid.innerHTML = previewStories.map(story => `
      <article class="news-card">
        <img src="${normalizeStoryImageUrl(story.image, DEFAULT_HERO_IMAGE)}" alt="${escapeHtml(story.title)}" class="news-card-img" loading="lazy" onerror="this.onerror=null;this.src='assets/daystar-crest.svg'">
        <div class="news-card-body">
          <div class="news-card-meta">
            <span class="category-badge ${story.badgeClass || 'match'}">${escapeHtml(story.category)}</span>
            <span class="news-card-date">${escapeHtml(story.date)}</span>
          </div>
          <h3 class="news-card-title">${escapeHtml(story.title)}</h3>
          <p class="news-card-excerpt">${escapeHtml(story.excerpt)}</p>
          <span class="news-card-link" onclick="openStory('${escapeHtml(story.id)}')">Read Story →</span>
        </div>
      </article>
    `).join('');
  }

  // Home Donation Feature Banner
  const don = data.donationAccounts || DEFAULT_PUBLIC_CONTENT.donationAccounts;
  const donHeading = document.getElementById('homeDonationHeading');
  if (donHeading && don && don.heading) donHeading.textContent = don.heading;

  const donSub = document.getElementById('homeDonationSubheading');
  if (donSub && don && don.subheading) donSub.textContent = don.subheading;

  const donBadges = document.getElementById('homeDonationBadges');
  if (donBadges && don) {
    const momoBadges = (don.mobileMoney || []).map(m => `
      <span class="donation-badge-item">
        <span>📱</span> <span>${escapeHtml(m.provider)}:</span> <b>${escapeHtml(m.number || m.merchantCode)}</b>
      </span>
    `).join('');
    const bankBadges = (don.banks || []).map(b => `
      <span class="donation-badge-item">
        <span>🏦</span> <span>${escapeHtml(b.bankName)}:</span> <b>${escapeHtml(b.accountNumber)}</b>
      </span>
    `).join('');
    donBadges.innerHTML = momoBadges + bankBadges;
  }

  renderBulletinsSection(data);
  renderSharedWidgets(data);
}

/**
 * 2. Dedicated News Page Rendering (news.html)
 */
function renderNewsPage() {
  const data = getPublicContent();

  // News Hero
  const heroStory = data.stories.find(s => s.isHero) || data.stories[0];
  const newsHero = document.getElementById('newsHeroBanner');
  if (newsHero && heroStory) {
    applyHeroBannerBackground(newsHero, heroStory.image);
    newsHero.innerHTML = `
      <div>
        <span class="hero-tag">${escapeHtml(heroStory.tag || 'BREAKING STORY')}</span>
        <h2 class="hero-title">${escapeHtml(heroStory.title)}</h2>
        <div class="hero-meta">
          <span>📅 ${escapeHtml(heroStory.date)}</span>
          <span>✍️ ${escapeHtml(heroStory.author || 'Daystar Media')}</span>
          <span>📍 ${escapeHtml(heroStory.location || 'Alua Playground')}</span>
        </div>
        <p class="hero-excerpt">${escapeHtml(heroStory.excerpt)}</p>
        <div class="hero-actions-row">
          <button type="button" class="hero-btn" onclick="openStory('${escapeHtml(heroStory.id)}')">
            <span>Read Full Story</span>
            <span>→</span>
          </button>
        </div>
      </div>
    `;
  }

  // All News Cards Feed
  const cardsContainer = document.getElementById('newsCardsContainer');
  if (cardsContainer) {
    cardsContainer.innerHTML = data.stories.map(story => {
      const catSlug = getCategorySlug(story.category);
      return `
        <article class="news-card" data-category="${catSlug}">
          <img src="${normalizeStoryImageUrl(story.image, DEFAULT_HERO_IMAGE)}" alt="${escapeHtml(story.title)}" class="news-card-img" loading="lazy" onerror="this.onerror=null;this.src='assets/daystar-crest.svg'">
          <div class="news-card-body">
            <div class="news-card-meta">
              <span class="category-badge ${story.badgeClass || 'match'}">${escapeHtml(story.category)}</span>
              <span class="news-card-date">${escapeHtml(story.date)}</span>
            </div>
            <h3 class="news-card-title">${escapeHtml(story.title)}</h3>
            <p class="news-card-excerpt">${escapeHtml(story.excerpt)}</p>
            <span class="news-card-link" onclick="openStory('${escapeHtml(story.id)}')">Read Story →</span>
          </div>
        </article>
      `;
    }).join('');
  }

  initCategoryFiltering();
  renderSharedWidgets(data);
}

/**
 * 3. Dedicated Fixtures & Results Page (fixtures.html — Arsenal-Style Layout)
 */
const ARS_MONTH_NAMES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const ARS_WEEKDAY_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

const arsFixturesState = {
  teamGroup: 'men',
  viewMode: 'list',
  selectedTeam: 'daystar',
  selectedComp: 'all',
  selectedSeason: '2026/2027',
  selectedMonth: null, // { year, month, mode: 'fixtures' | 'results' | 'all' }
  mobileFiltersOpen: false,
  openPopoverId: null,
  zoneFixturesLoaded: false,
  zoneFixtures: []
};

function parseFixtureDateMeta(f) {
  let dObj = null;
  if (f?.isoDate && /^\d{4}-\d{2}-\d{2}$/.test(f.isoDate)) {
    const [y, m, d] = f.isoDate.split('-').map(Number);
    dObj = new Date(y, m - 1, d);
  } else {
    const raw = String(f?.date || '').trim();
    const datePart = raw.split('·')[0].trim();
    const dmy = datePart.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (dmy) {
      dObj = new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]));
    } else {
      const parsed = Date.parse(datePart);
      if (!isNaN(parsed)) dObj = new Date(parsed);
    }
  }

  let time24 = f?.time || '';
  if (!time24) {
    const tm = String(f?.date || '').match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    if (tm) {
      let hh = parseInt(tm[1], 10);
      const mm = tm[2];
      const ap = (tm[3] || '').toUpperCase();
      if (ap === 'PM' && hh < 12) hh += 12;
      if (ap === 'AM' && hh === 12) hh = 0;
      time24 = `${String(hh).padStart(2, '0')}:${mm}`;
    } else {
      time24 = '16:00';
    }
  }

  if (!dObj || isNaN(dObj.getTime())) {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      day: now.getDate(),
      isoDate: '',
      time24,
      headerDateLabel: String(f?.date || 'TBD').toUpperCase(),
      sortKey: 0
    };
  }

  const year = dObj.getFullYear();
  const month = dObj.getMonth();
  const day = dObj.getDate();
  const isoDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const headerDateLabel = `${ARS_WEEKDAY_NAMES[dObj.getDay()]} ${ARS_MONTH_NAMES[month]} ${day}`;
  return {
    year,
    month,
    day,
    isoDate,
    time24,
    headerDateLabel,
    sortKey: dObj.getTime()
  };
}

function getCompetitionBadgeSvg(comp) {
  const c = String(comp || '').toLowerCase();
  if (c.includes('friendly')) {
    return `<svg viewBox="0 0 36 28" aria-label="Club Friendly"><circle cx="18" cy="14" r="11" fill="#071d3b" stroke="#c8001a" stroke-width="2"/><text x="18" y="17.5" text-anchor="middle" font-size="8.5" font-weight="900" fill="#ffffff" font-family="Inter,Arial,sans-serif">CF</text></svg>`;
  }
  if (c.includes('cup')) {
    return `<svg viewBox="0 0 36 28" aria-label="Cup Competition"><path d="M10 5 H26 V12 C26 17 22.5 20.5 18 21.5 C13.5 20.5 10 17 10 12 Z" fill="#c8001a"/><rect x="16" y="21" width="4" height="3" fill="#111111"/><rect x="12" y="24" width="12" height="2.5" rx="1" fill="#111111"/></svg>`;
  }
  return `<svg viewBox="0 0 36 28" aria-label="ADFA League"><path d="M18 2 L31 6.5 V14.5 C31 20.5 25 25 18 26.5 C11 25 5 20.5 5 14.5 V6.5 Z" fill="#111111"/><path d="M18 5 L27.5 8.5 V14.5 C27.5 18.8 23 22 18 23.3 C13 22 8.5 18.8 8.5 14.5 V8.5 Z" fill="#c8001a"/><circle cx="18" cy="14" r="4.2" fill="#ffffff"/></svg>`;
}

function getActiveMonthList(allMatches) {
  const now = new Date();
  const curY = now.getFullYear();
  const curM = now.getMonth();

  // Base season timeline around current month (matches Arsenal's SEP..MAY with split current month)
  const baseMonths = [
    { year: 2026, month: 8 },
    { year: 2026, month: 9 },
    { year: 2026, month: 10 },
    { year: 2026, month: 11 },
    { year: 2027, month: 0 },
    { year: 2027, month: 1 },
    { year: 2027, month: 2 },
    { year: 2027, month: 3 },
    { year: 2027, month: 4 }
  ];

  const seenYm = new Set(baseMonths.map(x => `${x.year}-${x.month}`));
  allMatches.forEach(m => {
    const key = `${m._meta.year}-${m._meta.month}`;
    if (!seenYm.has(key)) {
      seenYm.add(key);
      baseMonths.push({ year: m._meta.year, month: m._meta.month });
    }
  });
  baseMonths.sort((a, b) => (a.year * 12 + a.month) - (b.year * 12 + b.month));

  const tabs = [];
  baseMonths.forEach(({ year, month }) => {
    if (year === curY && month === curM) {
      tabs.push({ year, month, mode: 'results', labelTop: ARS_MONTH_NAMES[month], labelBottom: 'Results', isSplit: true });
      tabs.push({ year, month, mode: 'fixtures', labelTop: ARS_MONTH_NAMES[month], labelBottom: 'Fixtures', isSplit: true });
    } else {
      tabs.push({ year, month, mode: 'all', labelTop: ARS_MONTH_NAMES[month], labelBottom: String(year), isSplit: false });
    }
  });
  return tabs;
}

function ensureZoneFixturesLoaded() {
  if (arsFixturesState.zoneFixturesLoaded) return;
  arsFixturesState.zoneFixturesLoaded = true;
  fetch('data/season-2026-2027-fixtures.json')
    .then(r => (r.ok ? r.json() : null))
    .then(schedule => {
      if (!schedule || !Array.isArray(schedule.fixtures)) return;
      arsFixturesState.zoneFixtures = schedule.fixtures.map(m => ({
        id: `zone_${m.sno}`,
        teamGroup: 'men',
        isoDate: m.date,
        time: '16:00',
        date: `${m.displayDate || m.date} · ${m.time || '4:00 PM'}`,
        comp: `ADFA 5th Division · Match Day ${m.matchday || 1}`,
        homeTeam: m.home,
        awayTeam: m.away,
        venue: m.venue,
        status: 'Upcoming',
        matchdayLabel: `MD ${m.matchday || 1}`,
        isZoneRecord: true
      }));
      if (arsFixturesState.selectedTeam === 'all') {
        renderFixturesPage();
      }
    })
    .catch(() => {});
}

function buildUnifiedFixtures(data) {
  const cmsFixtures = (data.fixtures || []).map(f => ({
    ...f,
    teamGroup: f.teamGroup || 'men',
    _meta: parseFixtureDateMeta(f)
  }));

  if (arsFixturesState.selectedTeam === 'all' && cmsFixtures.length < 12 && arsFixturesState.zoneFixtures.length) {
    const existingKeys = new Set(cmsFixtures.map(f => `${f._meta.isoDate}|${normalizeTeamKey(f.homeTeam)}|${normalizeTeamKey(f.awayTeam)}`));
    const extras = arsFixturesState.zoneFixtures
      .map(z => ({ ...z, _meta: parseFixtureDateMeta(z) }))
      .filter(z => !existingKeys.has(`${z._meta.isoDate}|${normalizeTeamKey(z.homeTeam)}|${normalizeTeamKey(z.awayTeam)}`));
    return [...cmsFixtures, ...extras];
  }
  return cmsFixtures;
}

function renderArsenalFixtureCard(f, teamLogos) {
  const homeCrest = resolveTeamCrest(f.homeTeam, teamLogos, f.homeLogo);
  const awayCrest = resolveTeamCrest(f.awayTeam, teamLogos, f.awayLogo);
  const isPlayed = f.status === 'Played';
  const isDaystarHome = String(f.homeTeam || '').toLowerCase().includes('daystar');
  const isDaystarAway = String(f.awayTeam || '').toLowerCase().includes('daystar');
  const isHomeVenue = isDaystarHome || String(f.venue || '').toLowerCase().includes('(home)') || String(f.venue || '').toLowerCase().includes('alua');
  const centerValue = isPlayed ? (f.score || '0 - 0') : (f._meta.time24 || '16:00');
  const cleanVenue = String(f.venue || 'Alua Primary School Playground').replace(/\s*\((Home|Away)\)\s*/gi, '').trim();
  const mdTag = f.matchdayLabel || (String(f.comp || '').match(/Match\s*Day\s*\d+/i)?.[0]?.toUpperCase() || '');
  const infoText = f.infoNote || 'General supporter admission is free at Alua Primary School Playground. Gates open at 2:30 PM EAT.';
  const isPopoverOpen = arsFixturesState.openPopoverId === f.id;

  let footerHtml = '';
  if (isPlayed) {
    footerHtml = `
      <div class="ars-card-footer">
        <button type="button" class="ars-cta-pill red" onclick="openArsenalMatchModal('${escapeHtml(f.id)}')">MATCH CENTRE</button>
      </div>`;
  } else if (isHomeVenue) {
    footerHtml = `
      <div class="ars-card-footer">
        <button type="button" class="ars-cta-pill red" onclick="openArsenalMatchModal('${escapeHtml(f.id)}')">MATCHDAY INFO</button>
        <button type="button" class="ars-cta-pill lavender" onclick="openContactModal()">VENUE &amp; DIRECTIONS</button>
        <button type="button" class="ars-info-btn" onclick="toggleArsenalInfoPopover('${escapeHtml(f.id)}')" aria-label="Matchday admission information">
          i
          <span class="ars-info-dot" aria-hidden="true"></span>
        </button>
        ${isPopoverOpen ? `
          <div class="ars-info-popover" role="dialog" aria-label="Matchday Note">
            <button type="button" class="ars-info-popover-close" onclick="closeArsenalInfoPopover()" aria-label="Close">×</button>
            ${escapeHtml(infoText)}
          </div>` : ''}
      </div>`;
  } else {
    footerHtml = `
      <div class="ars-card-footer">
        <button type="button" class="ars-cta-pill red" onclick="openArsenalMatchModal('${escapeHtml(f.id)}')">MATCH INFO</button>
        <button type="button" class="ars-cta-pill lavender" onclick="openArsenalMatchModal('${escapeHtml(f.id)}')">AWAY VENUE</button>
      </div>`;
  }

  return `
    <article class="ars-fixture-card">
      <div class="ars-card-header">
        <div class="ars-comp-badge">${getCompetitionBadgeSvg(f.comp)}</div>
        <div class="ars-header-center">
          <h3>${escapeHtml(f._meta.headerDateLabel)}</h3>
          <p>${escapeHtml(cleanVenue)}</p>
        </div>
        <div class="ars-header-right">${escapeHtml(mdTag)}</div>
      </div>
      <div class="ars-card-scoreline">
        <div class="ars-team-block home">
          <span class="ars-team-name ${isDaystarHome ? 'is-daystar' : ''}">${escapeHtml(f.homeTeam)}</span>
          <img src="${escapeHtml(homeCrest.logo)}" alt="${escapeHtml(f.homeTeam)} Crest" class="ars-team-crest">
        </div>
        <div class="ars-center-pill">${escapeHtml(centerValue)}</div>
        <div class="ars-team-block away">
          <img src="${escapeHtml(awayCrest.logo)}" alt="${escapeHtml(f.awayTeam)} Crest" class="ars-team-crest">
          <span class="ars-team-name ${isDaystarAway ? 'is-daystar' : ''}">${escapeHtml(f.awayTeam)}</span>
        </div>
      </div>
      ${footerHtml}
    </article>`;
}

function renderArsenalCalendarGrid(matchesInMonth, year, month, mode, teamLogos) {
  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7; // Mon=0..Sun=6
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const byIso = new Map();
  matchesInMonth.forEach(m => {
    if (!m._meta.isoDate) return;
    if (!byIso.has(m._meta.isoDate)) byIso.set(m._meta.isoDate, []);
    byIso.get(m._meta.isoDate).push(m);
  });

  const cells = [];
  for (let i = 0; i < totalCells; i++) {
    const dayNum = i - startOffset + 1;
    if (dayNum < 1 || dayNum > daysInMonth) {
      cells.push(`<div class="ars-cal-cell outside"></div>`);
      continue;
    }
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    const isToday = iso === todayIso;
    const dayMatches = byIso.get(iso) || [];
    const primary = dayMatches[0];

    if (primary) {
      const isDaystarHome = String(primary.homeTeam || '').toLowerCase().includes('daystar');
      const oppName = isDaystarHome ? primary.awayTeam : primary.homeTeam;
      const oppLogo = isDaystarHome ? primary.awayLogo : primary.homeLogo;
      const oppCrest = resolveTeamCrest(oppName, teamLogos, oppLogo);
      const isPlayed = primary.status === 'Played';
      const haTag = isDaystarHome ? 'H' : 'A';
      const dimOutsideSplit = (mode === 'results' && !isPlayed) || (mode === 'fixtures' && isPlayed);

      cells.push(`
        <div class="ars-cal-cell ${isToday ? 'is-today' : ''}" style="${dimOutsideSplit ? 'opacity:0.42' : ''}">
          <div class="ars-cal-num">${dayNum}</div>
          <button type="button" class="ars-cal-match-btn" onclick="openArsenalMatchModal('${escapeHtml(primary.id)}')" title="${escapeHtml(primary.homeTeam)} vs ${escapeHtml(primary.awayTeam)}">
            <img src="${escapeHtml(oppCrest.logo)}" alt="${escapeHtml(oppName)}">
            ${isPlayed
              ? `<span class="ars-cal-score">${escapeHtml(primary.score || 'FT')}</span>`
              : `<span class="ars-cal-time">${escapeHtml(primary._meta.time24 || '16:00')}</span>`}
            <span class="ars-cal-ha">${haTag}${dayMatches.length > 1 ? ` (+${dayMatches.length - 1})` : ''}</span>
          </button>
        </div>`);
    } else {
      cells.push(`
        <div class="ars-cal-cell ${isToday ? 'is-today' : ''}">
          <div class="ars-cal-num">${dayNum}</div>
        </div>`);
    }
  }

  return `
    <div class="ars-calendar-wrap">
      <div class="ars-calendar-weekdays">
        <span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span>
      </div>
      <div class="ars-calendar-grid" role="grid">
        ${cells.join('')}
      </div>
    </div>`;
}

function renderFixturesPage() {
  const data = getPublicContent();
  const listEl = document.getElementById('fixturesListContainer');
  if (!listEl) return;

  ensureZoneFixturesLoaded();
  const teamLogos = data.teamLogos || DEFAULT_TEAM_LOGOS;

  // Wire top MEN / WOMEN / ACADEMY bar
  document.querySelectorAll('.ars-team-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.teamGroup === arsFixturesState.teamGroup);
    btn.onclick = () => {
      arsFixturesState.teamGroup = btn.dataset.teamGroup || 'men';
      arsFixturesState.openPopoverId = null;
      renderFixturesPage();
    };
  });

  const allUnified = buildUnifiedFixtures(data).filter(f => (f.teamGroup || 'men') === arsFixturesState.teamGroup);

  // Filter by team & competition
  const compSet = Array.from(new Set(allUnified.map(f => f.comp).filter(Boolean)));
  const filteredMatches = allUnified.filter(f => {
    if (arsFixturesState.selectedTeam === 'daystar') {
      const involvesDaystar = String(f.homeTeam || '').toLowerCase().includes('daystar') || String(f.awayTeam || '').toLowerCase().includes('daystar');
      if (!involvesDaystar) return false;
    }
    if (arsFixturesState.selectedComp !== 'all' && f.comp !== arsFixturesState.selectedComp) return false;
    return true;
  });

  const monthTabs = getActiveMonthList(filteredMatches);
  if (!arsFixturesState.selectedMonth) {
    const now = new Date();
    const curFixturesTab = monthTabs.find(t => t.year === now.getFullYear() && t.month === now.getMonth() && t.mode === 'fixtures');
    const firstWithData = monthTabs.find(t => filteredMatches.some(m => m._meta.year === t.year && m._meta.month === t.month));
    arsFixturesState.selectedMonth = curFixturesTab || firstWithData || monthTabs[0];
  }

  const selM = arsFixturesState.selectedMonth;
  const activeTabIdx = monthTabs.findIndex(t => t.year === selM.year && t.month === selM.month && t.mode === selM.mode);
  const currentTab = activeTabIdx >= 0 ? monthTabs[activeTabIdx] : monthTabs[0];

  const monthMatches = filteredMatches
    .filter(m => m._meta.year === currentTab.year && m._meta.month === currentTab.month)
    .filter(m => {
      if (arsFixturesState.viewMode === 'calendar') return true;
      if (currentTab.mode === 'results') return m.status === 'Played';
      if (currentTab.mode === 'fixtures') return m.status !== 'Played';
      return true;
    })
    .sort((a, b) => currentTab.mode === 'results' ? (b._meta.sortKey - a._meta.sortKey) : (a._meta.sortKey - b._meta.sortKey));

  const compOptionsHtml = compSet.map(c => `<option value="${escapeHtml(c)}" ${arsFixturesState.selectedComp === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('');

  listEl.innerHTML = `
    <!-- Row 1: Pill Switcher + Comboboxes -->
    <div class="ars-controls-top">
      <div class="ars-pill-switch" role="radiogroup" aria-label="Match Center Sections">
        <button type="button" class="ars-pill-item active">FIXTURES</button>
        <a href="standings.html" class="ars-pill-item">TABLES</a>
        <a href="squad.html" class="ars-pill-item">PLAYERS</a>
      </div>

      <button type="button" class="ars-mobile-filter-btn" onclick="toggleArsMobileFilters()">
        <span>FILTERS</span>
        <span>${arsFixturesState.mobileFiltersOpen ? '▲' : '▼'}</span>
      </button>

      <div class="ars-select-group ${arsFixturesState.mobileFiltersOpen ? 'open-mobile' : ''}">
        <div class="ars-select-wrap">
          <select class="ars-select team-select" id="arsTeamFilterSelect" aria-label="Select Team">
            <option value="daystar" ${arsFixturesState.selectedTeam === 'daystar' ? 'selected' : ''}>Daystar United</option>
            <option value="all" ${arsFixturesState.selectedTeam === 'all' ? 'selected' : ''}>All Zone Clubs</option>
          </select>
        </div>
        <div class="ars-select-wrap">
          <select class="ars-select comp-select" id="arsCompFilterSelect" aria-label="Select Competition">
            <option value="all">All Competitions</option>
            ${compOptionsHtml}
          </select>
        </div>
        <div class="ars-select-wrap">
          <select class="ars-select season-select" id="arsSeasonFilterSelect" aria-label="Select Season">
            <option value="2026/2027" ${arsFixturesState.selectedSeason === '2026/2027' ? 'selected' : ''}>2026/2027</option>
            <option value="all" ${arsFixturesState.selectedSeason === 'all' ? 'selected' : ''}>All Seasons</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Row 2: Full-Width List View / Calendar View Toggle -->
    <div class="ars-view-toggle" role="tablist" aria-label="Fixtures Display Mode">
      <button type="button" class="ars-view-btn ${arsFixturesState.viewMode === 'list' ? 'active' : ''}" onclick="setArsViewMode('list')">LIST VIEW</button>
      <button type="button" class="ars-view-btn ${arsFixturesState.viewMode === 'calendar' ? 'active' : ''}" onclick="setArsViewMode('calendar')">CALENDAR VIEW</button>
    </div>

    <!-- Row 3: Horizontal Month Carousel -->
    <div class="ars-month-bar" role="navigation" aria-label="Month Selector">
      <button type="button" class="ars-month-arrow" id="arsMonthPrevBtn" ${activeTabIdx <= 0 ? 'disabled' : ''} aria-label="Previous Month">‹</button>
      <div class="ars-month-scroll" id="arsMonthScroll">
        ${monthTabs.map((t, idx) => {
          const isActive = idx === activeTabIdx;
          const isSplitSibling = !isActive && t.isSplit;
          return `
            <button type="button" class="ars-month-tile ${isActive ? 'active' : isSplitSibling ? 'split-inactive' : ''}" data-month-idx="${idx}">
              <b>${escapeHtml(t.labelTop)}</b>
              <span>${escapeHtml(t.labelBottom)}</span>
            </button>`;
        }).join('')}
      </div>
      <button type="button" class="ars-month-arrow" id="arsMonthNextBtn" ${activeTabIdx >= monthTabs.length - 1 ? 'disabled' : ''} aria-label="Next Month">›</button>
    </div>

    <!-- Match Cards or Calendar Grid -->
    ${arsFixturesState.viewMode === 'calendar'
      ? renderArsenalCalendarGrid(monthMatches, currentTab.year, currentTab.month, currentTab.mode, teamLogos)
      : (monthMatches.length
          ? `<div class="ars-cards-list">${monthMatches.map(f => renderArsenalFixtureCard(f, teamLogos)).join('')}</div>`
          : `<div class="ars-empty-month">
               <b>No ${currentTab.mode === 'results' ? 'results' : 'fixtures'} scheduled in ${escapeHtml(currentTab.labelTop)} ${escapeHtml(currentTab.labelBottom)}</b>
               <p>Select another month above or switch the team filter to view more matches.</p>
               ${arsFixturesState.teamGroup !== 'men'
                 ? `<button type="button" class="ars-cta-pill red" onclick="document.querySelector('[data-team-group=\\'men\\']')?.click()">VIEW MEN'S FIXTURES</button>`
                 : `<button type="button" class="ars-cta-pill lavender" onclick="jumpToNextActiveMonth()">JUMP TO NEXT MATCH</button>`}
             </div>`)}

    <p class="ars-disclaimer">
      Please note, fixtures, dates, and kick-off times are subject to change.<br>
      All times are shown in your local time (EAT).
    </p>
  `;

  // Bind dropdowns & month buttons
  document.getElementById('arsTeamFilterSelect')?.addEventListener('change', (e) => {
    arsFixturesState.selectedTeam = e.target.value;
    arsFixturesState.openPopoverId = null;
    renderFixturesPage();
  });
  document.getElementById('arsCompFilterSelect')?.addEventListener('change', (e) => {
    arsFixturesState.selectedComp = e.target.value;
    arsFixturesState.openPopoverId = null;
    renderFixturesPage();
  });
  document.getElementById('arsSeasonFilterSelect')?.addEventListener('change', (e) => {
    arsFixturesState.selectedSeason = e.target.value;
    renderFixturesPage();
  });

  document.querySelectorAll('.ars-month-tile').forEach(btn => {
    btn.onclick = () => {
      const idx = Number(btn.dataset.monthIdx);
      if (!isNaN(idx) && monthTabs[idx]) {
        arsFixturesState.selectedMonth = monthTabs[idx];
        arsFixturesState.openPopoverId = null;
        renderFixturesPage();
      }
    };
  });

  document.getElementById('arsMonthPrevBtn')?.addEventListener('click', () => {
    if (activeTabIdx > 0) {
      arsFixturesState.selectedMonth = monthTabs[activeTabIdx - 1];
      renderFixturesPage();
    }
  });
  document.getElementById('arsMonthNextBtn')?.addEventListener('click', () => {
    if (activeTabIdx < monthTabs.length - 1) {
      arsFixturesState.selectedMonth = monthTabs[activeTabIdx + 1];
      renderFixturesPage();
    }
  });

  // Scroll active month into center smoothly
  const activeTile = listEl.querySelector('.ars-month-tile.active');
  if (activeTile) {
    activeTile.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' });
  }

  // Sync tooltip backdrop overlay
  const overlay = document.getElementById('arsTooltipOverlay');
  if (overlay) {
    overlay.style.display = arsFixturesState.openPopoverId ? 'block' : 'none';
    overlay.onclick = closeArsenalInfoPopover;
  }

  renderSharedWidgets(data);
}

function setArsViewMode(mode) {
  arsFixturesState.viewMode = mode;
  arsFixturesState.openPopoverId = null;
  renderFixturesPage();
}

function toggleArsMobileFilters() {
  arsFixturesState.mobileFiltersOpen = !arsFixturesState.mobileFiltersOpen;
  renderFixturesPage();
}

function toggleArsenalInfoPopover(fixtureId) {
  arsFixturesState.openPopoverId = arsFixturesState.openPopoverId === fixtureId ? null : fixtureId;
  renderFixturesPage();
}

function closeArsenalInfoPopover() {
  arsFixturesState.openPopoverId = null;
  renderFixturesPage();
}

function jumpToNextActiveMonth() {
  const data = getPublicContent();
  const all = buildUnifiedFixtures(data).filter(f => (f.teamGroup || 'men') === arsFixturesState.teamGroup);
  const firstUpcoming = all.find(f => f.status !== 'Played') || all[0];
  if (firstUpcoming) {
    const m = firstUpcoming._meta;
    const now = new Date();
    const isCur = m.year === now.getFullYear() && m.month === now.getMonth();
    arsFixturesState.selectedMonth = {
      year: m.year,
      month: m.month,
      mode: isCur ? (firstUpcoming.status === 'Played' ? 'results' : 'fixtures') : 'all'
    };
    renderFixturesPage();
  }
}

function openArsenalMatchModal(fixtureId) {
  const data = getPublicContent();
  const teamLogos = data.teamLogos || DEFAULT_TEAM_LOGOS;
  const all = buildUnifiedFixtures(data);
  const f = all.find(x => x.id === fixtureId);
  const mount = document.getElementById('arsMatchModalRoot');
  if (!f || !mount) return;

  const homeCrest = resolveTeamCrest(f.homeTeam, teamLogos, f.homeLogo);
  const awayCrest = resolveTeamCrest(f.awayTeam, teamLogos, f.awayLogo);
  const isPlayed = f.status === 'Played';

  mount.innerHTML = `
    <div class="ars-modal-backdrop" onclick="if(event.target===this) closeArsenalMatchModal()">
      <div class="ars-modal-box" role="dialog" aria-modal="true" aria-label="Match Centre">
        <div class="ars-modal-head">
          <h3>${isPlayed ? '🏁 Match Centre Scorecard' : '⚽ Matchday Details'}</h3>
          <button type="button" class="ars-modal-close" onclick="closeArsenalMatchModal()" aria-label="Close">×</button>
        </div>
        <div class="ars-modal-body">
          <div style="text-align:center;font-size:12px;font-weight:700;color:#6e727a;margin-bottom:14px">
            ${escapeHtml(f.comp)} · ${escapeHtml(f._meta.headerDateLabel)}
          </div>
          <div style="display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:14px;padding:18px;background:#f8f9fb;border-radius:8px;border:1px solid #e2e2e6">
            <div style="text-align:center">
              <img src="${escapeHtml(homeCrest.logo)}" alt="${escapeHtml(f.homeTeam)}" style="width:62px;height:62px;object-fit:contain;margin:0 auto 8px;display:block">
              <strong style="font-size:15px;color:#111111">${escapeHtml(f.homeTeam)}</strong>
            </div>
            <div class="ars-center-pill" style="background:#ffffff;border:1px solid #dcdce0">
              ${escapeHtml(isPlayed ? (f.score || '0 - 0') : (f._meta.time24 || '16:00'))}
            </div>
            <div style="text-align:center">
              <img src="${escapeHtml(awayCrest.logo)}" alt="${escapeHtml(f.awayTeam)}" style="width:62px;height:62px;object-fit:contain;margin:0 auto 8px;display:block">
              <strong style="font-size:15px;color:#111111">${escapeHtml(f.awayTeam)}</strong>
            </div>
          </div>
          <div style="margin-top:16px;font-size:13px;color:#111111;display:grid;gap:8px">
            <div><b>📍 Venue:</b> ${escapeHtml(f.venue || 'Alua Primary School Playground')}</div>
            ${isPlayed
              ? `<div><b>⚽ Goalscorers &amp; Notes:</b> ${escapeHtml(f.scorers || 'Match concluded')}</div>`
              : `<div><b>🕒 Kickoff:</b> ${escapeHtml(f.date)} (EAT)</div>`}
            ${f.infoNote ? `<div style="background:#fff5f5;border-left:3px solid #c8001a;padding:10px 12px;border-radius:4px;font-size:12px">${escapeHtml(f.infoNote)}</div>` : ''}
          </div>
          <div style="margin-top:18px;display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap">
            <button type="button" class="ars-cta-pill lavender" onclick="closeArsenalMatchModal()">CLOSE</button>
            ${!isPlayed ? `<button type="button" class="ars-cta-pill red" onclick="closeArsenalMatchModal(); openSupporterModal();">JOIN FANS CLUB</button>` : ''}
          </div>
        </div>
      </div>
    </div>`;
}

function closeArsenalMatchModal() {
  const mount = document.getElementById('arsMatchModalRoot');
  if (mount) mount.innerHTML = '';
}

function downloadDaystarCalendarIcs() {
  const data = getPublicContent();
  const upcoming = buildUnifiedFixtures(data).filter(f => f.status !== 'Played' && f._meta.isoDate);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Daystar United FC//Fixtures Calendar//EN',
    'X-WR-CALNAME:Daystar United FC Fixtures'
  ];
  upcoming.forEach(f => {
    const dt = f._meta.isoDate.replace(/-/g, '');
    const hhmm = (f._meta.time24 || '16:00').replace(':', '') + '00';
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${f.id}@daystarunitedfc.top`);
    lines.push(`DTSTART:${dt}T${hhmm}`);
    lines.push(`SUMMARY:${f.homeTeam} vs ${f.awayTeam}`);
    lines.push(`DESCRIPTION:${f.comp || 'Daystar United FC Match'}`);
    lines.push(`LOCATION:${f.venue || 'Alua Primary School Playground'}`);
    lines.push('END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'daystar-united-fixtures.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showPublicToast('Downloaded Daystar United FC calendar (.ics)!', 'success');
}

function setFixtureFilter(filter) {
  arsFixturesState.viewMode = 'list';
  renderFixturesPage();
}

/**
 * 4. Dedicated Standings Page (standings.html)
 */
let currentStandingsView = 'table';

function renderStandingsPage() {
  const data = getPublicContent();
  const tableContainer = document.getElementById('fullStandingsTable');
  if (!tableContainer) return;

  const tableBody = tableContainer.querySelector('tbody');
  if (!tableBody) return;

  tableBody.innerHTML = data.standings.map(row => {
    const formArr = Array.isArray(row.form) ? row.form : [];
    const formHtml = formArr.length
      ? formArr.map(ch => `<span class="form-chip ${ch}" title="${ch === 'w' ? 'Win' : ch === 'd' ? 'Draw' : 'Loss'}">${ch.toUpperCase()}</span>`).join('')
      : '<span style="color:var(--muted,#64748b);font-size:11px">Pre-Season</span>';
    const displayName = String(row.name || '').replace(/^⭐\s*/, '');

    return `
      <tr class="${row.isHighlight ? 'highlight' : ''}">
        <td><b>${row.pos}</b></td>
        <td>${row.isHighlight ? '⭐ <b>' : ''}${escapeHtml(displayName)}${row.isHighlight ? '</b>' : ''}</td>
        <td>${row.played}</td>
        <td>${row.won || 0}</td>
        <td>${row.drawn || 0}</td>
        <td>${row.lost || 0}</td>
        <td>${row.gf || 0}</td>
        <td>${row.ga || 0}</td>
        <td><b>${escapeHtml(row.gd)}</b></td>
        <td><b style="font-size:14px">${row.pts}</b></td>
        <td>${formHtml}</td>
      </tr>
    `;
  }).join('');

  // Sync Standings KPI Strip dynamically with the live table data
  const dsRow = data.standings.find(r => r.isHighlight) || data.standings[0];
  if (dsRow) {
    const leader = data.standings[0];
    const runnerUp = data.standings[1];
    const posEl = document.getElementById('standingsKpiPos');
    const posSubEl = document.getElementById('standingsKpiPosSub');
    const ptsEl = document.getElementById('standingsKpiPts');
    const ptsSubEl = document.getElementById('standingsKpiPtsSub');
    const recEl = document.getElementById('standingsKpiRecord');
    const recSubEl = document.getElementById('standingsKpiRecordSub');
    const gdEl = document.getElementById('standingsKpiGd');
    const gdSubEl = document.getElementById('standingsKpiGdSub');

    if (posEl) posEl.textContent = (dsRow.played || 0) === 0 ? '9 Clubs ⭐' : `${dsRow.pos}${dsRow.pos === 1 ? 'st' : dsRow.pos === 2 ? 'nd' : dsRow.pos === 3 ? 'rd' : 'th'} Place ⭐`;
    if (posSubEl && leader && runnerUp) {
      if ((dsRow.played || 0) === 0) {
        posSubEl.textContent = '2026/27 Season Opens Dec 8';
      } else {
        const gap = (Number(dsRow.pts) || 0) - (Number(runnerUp.pts) || 0);
        posSubEl.textContent = dsRow.pos === 1 && gap >= 0 ? `Zone Leaders (+${gap} Pts Clear)` : `${dsRow.pts} Points Earned`;
      }
    }
    if (ptsEl) ptsEl.textContent = `${dsRow.pts} Pts`;
    if (ptsSubEl) ptsSubEl.textContent = (dsRow.played || 0) === 0 ? '8 Daystar League Fixtures' : `From ${dsRow.played} League Fixtures`;
    if (recEl) recEl.textContent = `${dsRow.won || 0}W - ${dsRow.drawn || 0}D - ${dsRow.lost || 0}L`;
    if (recSubEl) recSubEl.textContent = (dsRow.played || 0) === 0 ? 'Match Day 1 vs Mvara Boys' : ((dsRow.lost || 0) === 0 ? 'Undefeated Season' : `${dsRow.won || 0} Victories Recorded`);
    if (gdEl) gdEl.textContent = `${dsRow.gd} GD`;
    if (gdSubEl) gdSubEl.textContent = `${dsRow.gf || 0} Scored · ${dsRow.ga || 0} Conceded`;
  }

  renderSharedWidgets(data);
}

function getPortalPlayerRecord(playerName, jerseyNumber = '') {
  try {
    let list = Array.isArray(apiPlayersCache) && apiPlayersCache.length ? apiPlayersCache : [];
    if (!list.length) {
      const raw = localStorage.getItem(LOCAL_PORTAL_DB_KEY);
      if (!raw) return null;
      const db = JSON.parse(raw);
      list = Array.isArray(db?.players) ? db.players : [];
    }
    const targetName = String(playerName || '').trim().toLowerCase();
    return list.find(pl => {
      if (!pl) return false;
      const n = String(pl.fullName || '').trim().toLowerCase();
      if (targetName && n === targetName) return true;
      if (jerseyNumber && String(pl.jersey || '') === String(jerseyNumber) && n && targetName && n.includes(targetName.split(' ')[0])) return true;
      return false;
    }) || null;
  } catch (e) {
    return null;
  }
}

function getPortalPlayerPhoto(playerName, jerseyNumber = '') {
  const match = getPortalPlayerRecord(playerName, jerseyNumber);
  return match?.photo ? safeUrl(match.photo, '') : '';
}

function getMergedSquadRoster() {
  const data = getPublicContent();
  const sq = data.squad || {};
  let portalPlayers = [];
  if (Array.isArray(apiPlayersCache) && apiPlayersCache.length) {
    portalPlayers = apiPlayersCache.filter(p => p && p.status !== 'Released');
  } else {
    try {
      const raw = localStorage.getItem(LOCAL_PORTAL_DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed?.players) && parsed.players.length) {
          portalPlayers = parsed.players.filter(p => p && p.status !== 'Released');
        }
      }
    } catch (e) {}
  }

  if (portalPlayers.length) {
    const toCard = (pl) => {
      const bioFallback = PLAYER_BIOS[pl.fullName] || {};
      const parts = String(pl.fullName || 'DF').trim().split(/\s+/).filter(Boolean);
      const initials = (parts.map(w => w[0]).join('').slice(0, 2) || 'DF').toUpperCase();
      const dobYear = pl.dob ? Number(String(pl.dob).slice(0, 4)) : 0;
      const computedAge = dobYear ? Math.max(14, new Date().getFullYear() - dobYear) : (bioFallback.age || '');
      return {
        id: pl.id,
        name: pl.fullName,
        number: String(pl.jersey || bioFallback.number || '—'),
        role: pl.roleTitle || bioFallback.role || pl.position || 'First Team Player',
        position: pl.position || 'Utility',
        team: pl.team || 'Senior',
        dob: pl.dob || bioFallback.dob || '',
        age: computedAge,
        birthplace: pl.birthplace || bioFallback.birthplace || 'Arua City, West Nile',
        nationality: pl.nationality || bioFallback.nationality || 'Ugandan',
        height: pl.height || bioFallback.height || '180 cm',
        foot: pl.preferredFoot || bioFallback.foot || 'Right',
        joined: pl.joined || '',
        previousClubs: pl.previousClubs || 'Daystar Youth Academy',
        appearances: pl.appearances !== undefined && pl.appearances !== '' ? Number(pl.appearances) : (bioFallback.appearances || 0),
        goals: pl.goals !== undefined && pl.goals !== '' ? Number(pl.goals) : (bioFallback.goals || 0),
        assists: pl.assists !== undefined && pl.assists !== '' ? Number(pl.assists) : (bioFallback.assists || 0),
        cleanSheets: pl.cleanSheets !== undefined && pl.cleanSheets !== '' ? Number(pl.cleanSheets) : (bioFallback.cleanSheets || 0),
        minutesPlayed: pl.minutesPlayed !== undefined && pl.minutesPlayed !== '' ? Number(pl.minutesPlayed) : 0,
        quote: pl.quote || '',
        bio: pl.bio || pl.notes || bioFallback.bio || 'Dedicated first-team player of Daystar United Football Club.',
        status: pl.status || 'Active',
        photo: pl.photo ? safeUrl(pl.photo, '') : '',
        initials,
        academyGrad: (pl.roleTitle || '').toLowerCase().includes('academy') || (pl.previousClubs || '').toLowerCase().includes('academy') || !!bioFallback.academyGrad
      };
    };
    const sorted = [...portalPlayers].sort((a, b) => (Number(a.jersey) || 999) - (Number(b.jersey) || 999)).map(toCard);
    return {
      goalkeepers: sorted.filter(p => p.position === 'Goalkeeper'),
      defenders: sorted.filter(p => p.position === 'Defender'),
      midfielders: sorted.filter(p => p.position === 'Midfielder'),
      forwards: sorted.filter(p => p.position === 'Forward' || !['Goalkeeper', 'Defender', 'Midfielder'].includes(p.position)),
      technicalStaff: sq.technicalStaff || []
    };
  }
  return sq;
}

function getPortalStaffPhoto(staffName) {
  try {
    const raw = localStorage.getItem(LOCAL_PORTAL_DB_KEY);
    if (!raw) return '';
    const db = JSON.parse(raw);
    const list = [
      ...(Array.isArray(db?.staff) ? db.staff : []),
      ...(Array.isArray(db?.users) ? db.users : [])
    ];
    const targetName = String(staffName || '').trim().toLowerCase().replace(/^coach\s+/i, '');
    const match = list.find(st => {
      if (!st || !st.photo) return false;
      const n = String(st.fullName || '').trim().toLowerCase().replace(/^coach\s+/i, '');
      return targetName && (n === targetName || n.includes(targetName) || targetName.includes(n));
    });
    return match?.photo ? safeUrl(match.photo, '') : '';
  } catch (e) {
    return '';
  }
}

/**
 * 5. Dedicated First Team Squad Page (squad.html)
 */
function renderSquadPage() {
  const squadMount = document.getElementById('squadFullRosterContainer');
  if (!squadMount) return;

  const sq = getMergedSquadRoster();
  const allPlayers = [
    ...(sq.goalkeepers || []),
    ...(sq.defenders || []),
    ...(sq.midfielders || []),
    ...(sq.forwards || [])
  ];
  const countEl = document.getElementById('squadKpiCount');
  const gradsEl = document.getElementById('squadKpiGrads');
  const ageEl = document.getElementById('squadKpiAge');
  if (countEl && allPlayers.length) countEl.textContent = `${allPlayers.length} Players`;
  if (gradsEl && allPlayers.length) {
    const grads = allPlayers.filter(p => p.academyGrad || (p.role || '').toLowerCase().includes('academy') || PLAYER_BIOS[p.name]?.academyGrad).length;
    gradsEl.textContent = `${grads} Players 🌱`;
  }
  if (ageEl && allPlayers.length) {
    const ages = allPlayers.map(p => Number(p.age)).filter(Boolean);
    if (ages.length) {
      const avg = (ages.reduce((a, b) => a + b, 0) / ages.length).toFixed(1);
      ageEl.textContent = `${avg} Yrs`;
    }
  }

  function renderGroup(title, list) {
    if (!list || !list.length) return '';
    return `
      <div class="position-group-title">${title}</div>
      <div class="squad-grid" style="margin-bottom:24px">
        ${list.map(p => {
          const uploadedPhoto = getPortalPlayerPhoto(p.name, p.number) || (p.photo ? safeUrl(p.photo, '') : '');
          return `
          <div class="player-full-card" onclick="openPlayerModal('${escapeHtml(p.name)}')" title="Click to view full player profile & stats">
            <div class="player-avatar" style="${p.bg ? `background:${p.bg};` : ''}${p.color ? `color:${p.color};` : ''}">
              ${uploadedPhoto ? `<img src="${escapeHtml(uploadedPhoto)}" alt="${escapeHtml(p.name)}">` : escapeHtml(p.initials || 'DF')}
            </div>
            <b style="display:block;font-size:15px;color:var(--navy);margin-bottom:2px">${escapeHtml(p.name)}</b>
            <span style="display:block;font-size:12px;color:var(--text-muted)">${escapeHtml(p.role)}</span>
            <div style="margin:8px 0;font-size:11px;color:var(--navy)">
              ${p.appearances ? `<span>Apps: <b>${p.appearances}</b></span> · ` : ''}
              ${p.goals ? `<span>Goals: <b>${p.goals}</b></span>` : ''}
              ${p.cleanSheets ? `<span>Clean Sheets: <b>${p.cleanSheets}</b></span>` : ''}
            </div>
            <span class="jersey-pill"># ${escapeHtml(p.number)}</span>
            <span class="player-view-cue">View Player Profile →</span>
          </div>
        `; }).join('')}
      </div>
    `;
  }

  squadMount.innerHTML = `
    ${renderGroup('🧤 Goalkeepers', sq.goalkeepers)}
    ${renderGroup('🛡️ Defenders', sq.defenders)}
    ${renderGroup('🎯 Midfielders', sq.midfielders)}
    ${renderGroup('⚡ Forwards & Attackers', sq.forwards)}

    <div class="position-group-title">👔 Technical Bench & Coaching Staff</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:18px;margin-bottom:30px">
      ${(sq.technicalStaff || []).map(st => {
        const stPhoto = getPortalStaffPhoto(st.name) || (st.photo ? safeUrl(st.photo, '') : '');
        return `
        <div class="squad-card" style="text-align:left;padding:16px;cursor:pointer;display:flex;gap:12px;align-items:flex-start" onclick="openStaffModal('${escapeHtml(st.name)}')" title="View profile">
          ${stPhoto ? `<div class="player-avatar" style="width:48px;height:48px;margin:0;flex-shrink:0"><img src="${escapeHtml(stPhoto)}" alt="${escapeHtml(st.name)}"></div>` : ''}
          <div style="min-width:0;flex:1">
            <b style="font-size:14px;color:var(--navy)">${escapeHtml(st.name)}</b>
            <span style="font-size:11px;color:var(--red);font-weight:700">${escapeHtml(st.role)}</span>
            <p style="font-size:11px;color:var(--text-muted);margin-top:6px">Daystar United FC Technical Staff · Ayivu East Base</p>
            <span style="font-size:10.5px;color:var(--red);font-weight:700;margin-top:6px;display:inline-block">View Profile →</span>
          </div>
        </div>
      `; }).join('')}
    </div>
  `;

  try {
    const requestedPlayer = new URLSearchParams(window.location.search).get('player');
    if (requestedPlayer) {
      openPlayerModal(requestedPlayer);
    }
  } catch (e) {}
}

/**
 * 6. Dedicated Youth Academy Page (academy.html)
 */
function renderAcademyPage() {
  initCountdown();
  renderAcademyScholarsList('all');
  const scholars = getAcademyScholarsList();
  const countEl = document.getElementById('academyKpiScholars');
  const gradEl = document.getElementById('academyKpiGraduates');
  if (countEl && scholars.length) countEl.textContent = `${scholars.length} Enrolled`;
  if (gradEl && scholars.length) {
    const grads = scholars.filter(s => (s.status || '').toLowerCase().includes('graduated') || (s.status || '').toLowerCase().includes('promoted')).length;
    gradEl.textContent = `${Math.max(grads, 1)} Graduates ⭐`;
  }
}

function getAcademyScholarsList() {
  try {
    const raw = localStorage.getItem(LOCAL_PORTAL_DB_KEY);
    if (raw) {
      const db = JSON.parse(raw);
      if (db && Array.isArray(db.academy) && db.academy.length > 0) {
        return db.academy;
      }
    }
  } catch (e) {}

  return [
    {
      fullName: 'Brian Anguyo',
      academyId: 'DFA-U12-001',
      ageCategory: 'U-12 Cubs (Ages 8-12)',
      position: 'Forward / Winger',
      school: 'Alua Primary School',
      village: 'Alua Village, Oluko',
      status: 'Active Scholar',
      academicGrade: 'Top 10%',
      jersey: 9
    },
    {
      fullName: 'Joel Candia',
      academyId: 'DFA-U15-014',
      ageCategory: 'U-15 Juniors (Ages 13-15)',
      position: 'Central Midfielder',
      school: 'Oluko Secondary School',
      village: 'Bunyu Parish, Ayivu East',
      status: 'Active Scholar',
      academicGrade: 'Distinction',
      jersey: 8
    },
    {
      fullName: 'Godfrey Onzima',
      academyId: 'DFA-U17-009',
      ageCategory: 'U-17 Youth (Ages 16-17)',
      position: 'Goalkeeper',
      school: 'Mvara Secondary School',
      village: 'Oluko Subcounty Center',
      status: 'Active Scholar',
      academicGrade: 'Credit',
      jersey: 1
    },
    {
      fullName: 'Francis Alionzi',
      academyId: 'DFA-U17-022',
      ageCategory: 'U-17 Youth (Ages 16-17)',
      position: 'Center Back / Stopper',
      school: 'Arua Public Secondary School',
      village: 'Onzivu Parish, Ayivu East',
      status: 'Active Scholar',
      academicGrade: 'Credit',
      jersey: 4
    },
    {
      fullName: 'Moses Acidri',
      academyId: 'DFA-U20-003',
      ageCategory: 'U-20 Reserves (Ages 18-20)',
      position: 'Defensive Midfielder',
      school: 'West Nile Technical Institute',
      village: 'Ayivu East Constituency',
      status: 'Reserve Captain',
      academicGrade: 'Upper Credit',
      jersey: 6
    },
    {
      fullName: 'Ronald Otuti Junior',
      academyId: 'DFA-U20-001',
      ageCategory: 'U-20 Reserves (Ages 18-20)',
      position: 'Forward / Striker',
      school: 'Arua Comprehensive College',
      village: 'Oluko Subcounty',
      status: 'Promoted to Senior Team',
      academicGrade: 'Top 5%',
      jersey: 19
    }
  ];
}

function renderAcademyScholarsList(filterCategory = 'all') {
  const mount = document.getElementById('academyScholarsRoster');
  if (!mount) return;

  const allScholars = getAcademyScholarsList();
  const filtered = filterCategory === 'all'
    ? allScholars
    : allScholars.filter(s => (s.ageCategory || '').toLowerCase().includes(filterCategory.toLowerCase()));

  if (!filtered.length) {
    mount.innerHTML = `
      <div style="grid-column: 1 / -1; padding: 30px; text-align: center; color: var(--text-muted); background: #f8fafc; border-radius: 8px;">
        No scholars registered under this division yet. Trials are held every Saturday at Alua Primary School Playground.
      </div>
    `;
    return;
  }

  mount.innerHTML = filtered.map(s => {
    const isPromoted = (s.status || '').toLowerCase().includes('promoted');
    const badgeColor = s.ageCategory?.includes('U-12') ? 'u12'
      : s.ageCategory?.includes('U-15') ? 'u15'
      : s.ageCategory?.includes('U-17') ? 'u17' : 'u20';

    return `
      <div class="scholar-card">
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
            <span class="academy-badge ${badgeColor}">${escapeHtml(s.ageCategory || 'Youth')}</span>
            <span style="font-size:11px;font-weight:700;color:var(--text-muted)">${escapeHtml(s.academyId || '')}</span>
          </div>
          <b style="font-size:15px;color:var(--navy);display:block;margin-bottom:3px">${escapeHtml(s.fullName)}</b>
          <div style="font-size:12px;color:var(--red);font-weight:700;margin-bottom:8px">⚽ ${escapeHtml(s.position || 'Player')}</div>
          <div style="font-size:11px;color:var(--text-muted);line-height:1.6">
            <div>🏫 <b>School:</b> ${escapeHtml(s.school || 'Ayivu East Institution')}</div>
            <div>📍 <b>Village:</b> ${escapeHtml(s.village || 'Oluko')}</div>
            ${s.academicGrade ? `<div>📚 <b>Academics:</b> ${escapeHtml(s.academicGrade)}</div>` : ''}
          </div>
        </div>
        <div style="margin-top:14px;padding-top:10px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:space-between">
          <span style="font-size:11px;font-weight:800;color:${isPromoted ? '#16a34a' : 'var(--navy)'}">
            ${isPromoted ? '⭐ Senior Team' : '🌱 Active Scholar'}
          </span>
          ${s.jersey ? `<span class="jersey-pill" style="font-size:10px"># ${s.jersey}</span>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function filterAcademyScholars(cat, btn) {
  document.querySelectorAll('.category-filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderAcademyScholarsList(cat);
}


/**
 * Shared sidebar & widgets across pages
 */
function renderSharedWidgets(data) {
  // Match Center details
  const mc = data.matchCenter;
  const teamLogos = data.teamLogos || DEFAULT_TEAM_LOGOS;
  if (mc) {
    const badgeEl = document.getElementById('nextMatchBadge');
    if (badgeEl) badgeEl.textContent = mc.badge || 'MATCHDAY 15';

    const compEl = document.querySelector('.next-match-comp');
    if (compEl) compEl.textContent = mc.competition || 'West Nile Regional League';

    const homeB = document.querySelector('.teams-clash .team-side:first-child b');
    if (homeB) homeB.textContent = mc.homeTeam || 'Daystar United';

    const homeImg = document.querySelector('.teams-clash .team-side:first-child img');
    if (homeImg) {
      homeImg.src = resolveTeamCrest(mc.homeTeam || 'Daystar United', teamLogos, mc.homeCrest).logo;
    }

    const awayB = document.querySelector('.teams-clash .team-side:last-child b');
    if (awayB) awayB.textContent = mc.awayTeam || 'Arua Hill Youth';

    const awayCrest = resolveTeamCrest(mc.awayTeam || 'Arua Hill Youth', teamLogos, mc.awayCrest);
    const awaySide = document.querySelector('.teams-clash .team-side:last-child');
    if (awaySide) {
      const existingAvatar = awaySide.querySelector('div, img');
      if (existingAvatar) {
        const img = document.createElement('img');
        img.src = awayCrest.logo;
        img.alt = mc.awayTeam || 'Opponent';
        img.style.cssText = 'width:52px;height:52px;margin:0 auto;object-fit:contain;';
        existingAvatar.replaceWith(img);
      }
    }

    const venueDiv = document.querySelector('.match-venue-time');
    if (venueDiv) {
      venueDiv.innerHTML = `
        <div>📍 <b>${escapeHtml(mc.venue || 'Alua Primary School Playground')}</b></div>
        <div>${escapeHtml(mc.venueSub || 'Oluko Subcounty, Ayivu East, Arua City')}</div>
        <div style="margin-top:4px;color:var(--navy);font-weight:700">🗓️ ${escapeHtml(mc.dateLabel || 'Upcoming Match')}</div>
      `;
    }
  }

  // Match Venue & Supporter Admission text
  if (data.venueAdmission) {
    const vaTitle = document.getElementById('venueAdmissionTitle');
    const vaText = document.getElementById('venueAdmissionText');
    if (vaTitle && data.venueAdmission.title) vaTitle.textContent = data.venueAdmission.title;
    if (vaText && data.venueAdmission.description) vaText.textContent = data.venueAdmission.description;
  }

  // Top Ticker Matchday Sync
  if (mc) {
    const tickerEl = document.getElementById('topTickerMatchText');
    if (tickerEl) {
      tickerEl.innerHTML = `${escapeHtml(mc.competition || 'West Nile Regional League')}: <b>${escapeHtml(mc.homeTeam || 'Daystar United')} vs ${escapeHtml(mc.awayTeam || 'Opponent')}</b> · ${escapeHtml(mc.dateLabel || '')} · ${escapeHtml(mc.venue || 'Alua Primary Playground')}`;
    }
  }

  // Latest Result Widget Sync
  const lr = data.latestResult;
  const lrMount = document.getElementById('latestResultWidgetBody');
  if (lrMount && lr) {
    const lrHomeCrest = resolveTeamCrest(lr.homeTeam || 'Daystar United FC', teamLogos);
    const lrAwayCrest = resolveTeamCrest(lr.awayTeam || 'Opponent FC', teamLogos);
    lrMount.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:4px 0 8px;border-bottom:1px solid var(--border)">
        <div style="display:flex;align-items:center;gap:8px">
          <img src="${escapeHtml(lrHomeCrest.logo)}" alt="${escapeHtml(lr.homeTeam || 'Daystar FC')}" style="width:26px;height:26px;object-fit:contain">
          <b style="font-size:12px;color:var(--navy)">${escapeHtml(lr.homeTeam || 'Daystar United FC')}</b>
        </div>
        <b style="font-size:16px;color:var(--red)">${escapeHtml(lr.homeScore ?? '0')}</b>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0 6px">
        <div style="display:flex;align-items:center;gap:8px">
          <img src="${escapeHtml(lrAwayCrest.logo)}" alt="${escapeHtml(lr.awayTeam || 'Opponent FC')}" style="width:26px;height:26px;object-fit:contain">
          <span style="font-size:12px;color:var(--text-dark)">${escapeHtml(lr.awayTeam || 'Opponent FC')}</span>
        </div>
        <b style="font-size:16px;color:var(--text-muted)">${escapeHtml(lr.awayScore ?? '0')}</b>
      </div>
      <div style="font-size:10px;color:var(--text-muted);border-top:1px solid var(--border);padding-top:6px;margin-top:6px;text-align:center">
        ${escapeHtml(lr.scorers || 'Full Time Result')}
      </div>
    `;
  }

  // Mini Standings Table
  const miniTable = document.querySelector('.standings-table tbody');
  if (miniTable && data.standings && data.standings.length) {
    miniTable.innerHTML = data.standings.slice(0, 5).map(row => {
      const displayName = String(row.name || '').replace(/^⭐\s*/, '');
      return `
      <tr class="${row.isHighlight ? 'highlight' : ''}">
        <td><b>${row.pos}</b></td>
        <td>${row.isHighlight ? '⭐ <b>' : ''}${escapeHtml(displayName)}${row.isHighlight ? '</b>' : ''}</td>
        <td>${row.played}</td>
        <td>${escapeHtml(row.gd)}</td>
        <td><b>${row.pts}</b></td>
      </tr>
    `;
    }).join('');
  }

  // Sponsors
  const sponsorsList = document.querySelector('.sponsors-list');
  if (sponsorsList && data.sponsors) {
    sponsorsList.innerHTML = data.sponsors.map(s => `
      <div class="sponsor-badge">${escapeHtml(s)}</div>
    `).join('');
  }

  initCountdown();
}

function getCategorySlug(categoryName) {
  if (!categoryName) return 'all';
  const c = categoryName.toLowerCase();
  if (c.includes('match')) return 'match';
  if (c.includes('club') || c.includes('announcement')) return 'club';
  if (c.includes('community') || c.includes('youth')) return 'community';
  if (c.includes('squad')) return 'squad';
  return 'all';
}

function initCountdown() {
  const content = getPublicContent();
  let target;

  if (content.matchCenter && content.matchCenter.targetDate) {
    target = new Date(content.matchCenter.targetDate);
  }

  if (!target || isNaN(target.getTime()) || target - new Date() <= 0) {
    target = new Date();
    const dayOfWeek = target.getDay();
    let daysUntilSaturday = (6 - dayOfWeek + 7) % 7;
    if (daysUntilSaturday === 0 && target.getHours() >= 16) daysUntilSaturday = 7;
    target.setDate(target.getDate() + daysUntilSaturday);
    target.setHours(16, 0, 0, 0);
  }

  function updateTimer() {
    const diff = target - new Date();
    const dEl = document.getElementById('cdDays');
    const hEl = document.getElementById('cdHours');
    const mEl = document.getElementById('cdMinutes');
    const sEl = document.getElementById('cdSeconds');

    if (diff <= 0) {
      if (dEl) dEl.textContent = '00';
      if (hEl) hEl.textContent = '00';
      if (mEl) mEl.textContent = '00';
      if (sEl) sEl.textContent = '00';
      return;
    }

    const pad = (n) => String(n).padStart(2, '0');
    if (dEl) dEl.textContent = pad(Math.floor(diff / (1000 * 60 * 60 * 24)));
    if (hEl) hEl.textContent = pad(Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)));
    if (mEl) mEl.textContent = pad(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)));
    if (sEl) sEl.textContent = pad(Math.floor((diff % (1000 * 60)) / 1000));
  }

  if (countdownTimerId) {
    clearInterval(countdownTimerId);
    countdownTimerId = null;
  }
  updateTimer();
  countdownTimerId = setInterval(updateTimer, 1000);
}

function initCategoryFiltering() {
  const tabs = document.querySelectorAll('.filter-tabs .tab-btn');
  const cards = document.querySelectorAll('.news-cards .news-card');

  tabs.forEach(tab => {
    tab.onclick = () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const selectedCategory = tab.dataset.category;
      cards.forEach(card => {
        const cardCategory = card.dataset.category;
        if (selectedCategory === 'all' || cardCategory === selectedCategory) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    };
  });
}

function openStory(storyId) {
  const data = getPublicContent();
  const story = data.stories.find(s => s.id === storyId);
  if (!story) return;

  let modalBackdrop = document.getElementById('newsModalBackdrop');
  if (!modalBackdrop) {
    modalBackdrop = document.createElement('div');
    modalBackdrop.id = 'newsModalBackdrop';
    modalBackdrop.className = 'news-modal-backdrop';
    modalBackdrop.onclick = (e) => {
      if (e.target === modalBackdrop) closeStory();
    };
    modalBackdrop.innerHTML = `
      <div class="news-modal" role="dialog" aria-modal="true" aria-labelledby="modalStoryTitle">
        <button type="button" class="modal-close-btn" onclick="closeStory()" aria-label="Close Story">✕</button>
        <div id="modalStoryContent"></div>
      </div>
    `;
    document.body.appendChild(modalBackdrop);
  }

  let modalContent = document.getElementById('modalStoryContent');
  if (!modalContent) return;

  const paragraphs = Array.isArray(story.paragraphs) ? story.paragraphs : [story.paragraphs || story.excerpt];
  const paragraphsHtml = paragraphs
    .map(p => `<p style="margin-bottom:14px;line-height:1.75;font-size:14px;color:#334155">${escapeHtml(p)}</p>`)
    .join('');

  const baseUrl = window.location.href.split('#')[0];
  const storyShareUrl = `${baseUrl}#story=${encodeURIComponent(story.id)}`;
  const currentUrl = encodeURIComponent(storyShareUrl);
  const shareText = encodeURIComponent(`⚽ ${story.title} | Daystar United FC: `);
  const safeStoryImg = normalizeStoryImageUrl(story.image, DEFAULT_HERO_IMAGE);

  if (window.history && window.history.replaceState) {
    window.history.replaceState(null, '', `#story=${encodeURIComponent(story.id)}`);
  }

  modalContent.innerHTML = `
    <div style="margin-bottom:16px">
      <span class="category-badge ${story.badgeClass || 'match'}" style="font-size:11px;padding:4px 10px">${escapeHtml(story.category)}</span>
      <div style="font-size:11px;color:#64748b;margin-top:8px;display:flex;gap:12px;flex-wrap:wrap">
        <span>📅 ${escapeHtml(story.date)}</span>
        <span>✍️ ${escapeHtml(story.author || 'Daystar Media')}</span>
        <span>📍 ${escapeHtml(story.location || 'Alua Primary Playground')}</span>
      </div>
    </div>

    <h2 id="modalStoryTitle" style="font-size:24px;font-weight:900;color:var(--navy);line-height:1.3;margin-bottom:18px">
      ${escapeHtml(story.title)}
    </h2>

    <img src="${safeStoryImg}" alt="${escapeHtml(story.title)}" style="width:100%;height:320px;object-fit:cover;border-radius:8px;margin-bottom:20px;background:var(--navy-light)" onerror="this.src='assets/daystar-crest.svg'">

    <div class="story-body-content" style="border-top:1px solid #e2e8f0;padding-top:16px">
      ${paragraphsHtml}
    </div>

    <!-- Social Share Strip -->
    <div class="story-share-bar">
      <span>📤 Share this Story:</span>
      <a href="https://api.whatsapp.com/send?text=${shareText}${currentUrl}" target="_blank" rel="noopener noreferrer" class="share-pill-btn whatsapp" title="Share via WhatsApp">
        <span>💬 WhatsApp</span>
      </a>
      <a href="https://www.facebook.com/sharer/sharer.php?u=${currentUrl}" target="_blank" rel="noopener noreferrer" class="share-pill-btn facebook" title="Share on Facebook">
        <span>f Facebook</span>
      </a>
      <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(story.title)}&url=${currentUrl}" target="_blank" rel="noopener noreferrer" class="share-pill-btn twitter" title="Share on X">
        <span>𝕏 Post</span>
      </a>
      <button type="button" class="share-pill-btn copy" onclick="copyStoryLink(this, '${escapeHtml(story.id)}')" title="Copy Link to Clipboard">
        <span>🔗 Copy Link</span>
      </button>
    </div>

    <div style="margin-top:20px;padding-top:16px;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
      <div style="font-size:11px;color:#64748b">
        <b>DAYSTAR UNITED FC MEDIA</b> · Oluko Subcounty, Ayivu East, Arua City
      </div>
      <button type="button" onclick="closeStory()" style="background:var(--navy);color:#fff;font-weight:700;font-size:12px;padding:8px 18px;border-radius:6px;cursor:pointer">
        Close Story ✕
      </button>
    </div>
  `;

  modalBackdrop.style.display = 'grid';
  document.body.style.overflow = 'hidden';
}

function copyStoryLink(btn, storyId = '') {
  const base = window.location.href.split('#')[0];
  const url = storyId ? `${base}#story=${encodeURIComponent(storyId)}` : window.location.href;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url);
  }
  if (btn) {
    const orig = btn.innerHTML;
    btn.innerHTML = '<span>✓ Copied Link!</span>';
    setTimeout(() => { btn.innerHTML = orig; }, 2000);
  }
}

function closeStory() {
  const modalBackdrop = document.getElementById('newsModalBackdrop');
  if (modalBackdrop) {
    modalBackdrop.style.display = 'none';
    document.body.style.overflow = '';
  }
  if (window.location.hash && window.location.hash.startsWith('#story=') && window.history && window.history.replaceState) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
}

function openAcademyModal() {
  const modal = document.getElementById('academyModalBackdrop');
  if (modal) {
    modal.style.display = 'grid';
    document.body.style.overflow = 'hidden';
  }
}

function closeAcademyModal() {
  const modal = document.getElementById('academyModalBackdrop');
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = '';
  }
}

/**
 * Modern Branded Academy Registration Engine with Official Printable Trial Pass
 */
function handleAcademyEnroll(event) {
  event.preventDefault();
  const childName = document.getElementById('acadChildName')?.value.trim();
  const dob = document.getElementById('acadChildDob')?.value;
  const category = document.getElementById('acadCategory')?.value;
  const school = document.getElementById('acadSchool')?.value.trim();
  const position = document.getElementById('acadPosition')?.value;
  const parentName = document.getElementById('acadParentName')?.value.trim();
  const parentPhone = document.getElementById('acadParentPhone')?.value.trim();
  const village = document.getElementById('acadVillage')?.value.trim();
  const medicalNotes = document.getElementById('acadMedicalNotes')?.value.trim() || '';

  if (!childName || !parentPhone) {
    showPublicToast('Please fill in the child name and parent phone number.', 'error');
    return;
  }

  const trackingId = 'DFA-' + Math.floor(1000 + Math.random() * 9000);
  const application = {
    id: trackingId,
    submittedAt: new Date().toISOString(),
    childName,
    dob,
    category,
    school,
    position,
    parentName,
    parentPhone,
    village,
    medicalNotes,
    status: 'Scheduled for Trials'
  };

  try {
    const raw = localStorage.getItem('daystar_academy_applications');
    const list = raw ? JSON.parse(raw) : [];
    list.unshift(application);
    localStorage.setItem('daystar_academy_applications', JSON.stringify(list));
  } catch (e) {
    console.error('Failed to save academy application', e);
  }

  // Optional live backend sync (non-blocking)
  fetch(`${PUBLIC_API_BASE}/public/academy-applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(application)
  }).catch(() => {});

  showAcademySuccessModal(application);

  const form = document.getElementById('academyEnrollForm');
  if (form) form.reset();
}

function showAcademySuccessModal(app) {
  let modal = document.getElementById('trialSuccessModalBackdrop');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'trialSuccessModalBackdrop';
    modal.className = 'news-modal-backdrop';
    modal.onclick = (e) => { if (e.target === modal) closeTrialSuccessModal(); };
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="news-modal" style="max-width:620px" role="dialog" aria-modal="true">
      <button type="button" class="modal-close-btn" onclick="closeTrialSuccessModal()">✕</button>

      <div style="text-align:center;margin-bottom:14px">
        <span class="academy-head-tag" style="background:#dcfce7;color:#16a34a;font-size:11px">APPLICATION CONFIRMED & SCHEDULED</span>
        <h3 style="font-size:22px;color:var(--navy);font-weight:900;margin:6px 0 2px">🌟 Academy Evaluation Trial Pass</h3>
        <p style="font-size:12px;color:var(--text-muted);margin:0">Official Trial Pass for Daystar Youth Football Academy</p>
      </div>

      <div class="trial-slip-card">
        <div class="slip-header">
          <div style="display:flex;align-items:center;gap:10px">
            <img src="assets/daystar-logo.png" alt="Daystar Crest" style="width:42px;height:42px;border-radius:50%;border:2px solid var(--gold)" onerror="this.onerror=null;this.src='assets/daystar-crest.svg'">
            <div>
              <b style="font-size:13px;color:var(--navy);display:block">DAYSTAR YOUTH ACADEMY</b>
              <small style="font-size:10.5px;color:var(--text-muted)">Alua Primary Playground · Oluko Subcounty</small>
            </div>
          </div>
          <div style="text-align:right">
            <span style="font-size:10px;color:var(--text-muted);display:block">TRIAL PASS #</span>
            <b style="font-size:14px;color:var(--red);font-family:monospace">${escapeHtml(app.id)}</b>
          </div>
        </div>

        <div class="slip-details-list">
          <div>
            <span>CANDIDATE NAME:</span>
            <strong>${escapeHtml(app.childName)}</strong>
          </div>
          <div>
            <span>TARGET DIVISION:</span>
            <strong style="color:var(--red)">${escapeHtml(app.category)}</strong>
          </div>
          <div>
            <span>PREFERRED POSITION:</span>
            <strong>${escapeHtml(app.position || 'Developing')}</strong>
          </div>
          <div>
            <span>CURRENT SCHOOL:</span>
            <strong>${escapeHtml(app.school)}</strong>
          </div>
          <div>
            <span>PARENT / GUARDIAN:</span>
            <strong>${escapeHtml(app.parentName)}</strong>
          </div>
          <div>
            <span>PARENT PHONE:</span>
            <strong>${escapeHtml(app.parentPhone)}</strong>
          </div>
          <div>
            <span>RESIDENCE:</span>
            <strong>${escapeHtml(app.village || 'Oluko')}</strong>
          </div>
          <div>
            <span>EVALUATION DATE:</span>
            <strong style="color:#16a34a">Upcoming Saturday, 8:00 AM EAT</strong>
          </div>
        </div>

        <div style="background:#f1f5f9;border-radius:6px;padding:10px;font-size:11px;color:var(--navy);line-height:1.5">
          📍 <b>Trial Instructions:</b> Please arrive at Alua Primary School Playground by 8:00 AM sharp with training footwear, a water bottle, and a copy of the candidate's school ID or birth certificate. Coach Denis Aliga & technical staff will be on pitch.
        </div>
      </div>

      <div style="margin-top:20px;display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap">
        <button type="button" onclick="window.print()" class="hero-btn" style="background:#475569;color:#fff;padding:10px 18px;font-size:12px">
          🖨️ Print Trial Pass
        </button>
        <button type="button" onclick="closeTrialSuccessModal()" class="hero-btn" style="background:var(--navy);color:#fff;padding:10px 22px;font-size:12px">
          Done ✓
        </button>
      </div>
    </div>
  `;

  modal.style.display = 'grid';
  document.body.style.overflow = 'hidden';
}

function closeTrialSuccessModal() {
  const modal = document.getElementById('trialSuccessModalBackdrop');
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = '';
  }
}

/**
 * ==========================================================================
 * INTERACTIVE PLAYER & COACHING STAFF PROFILE MODAL SYSTEM
 * ==========================================================================
 */
const PLAYER_BIOS = {
  'Otuti Ronald': {
    name: 'Otuti Ronald',
    number: '10',
    role: 'Forward / Club Captain & Top Scorer',
    initials: 'RO',
    dob: '1999-05-14',
    age: 25,
    nationality: 'Ugandan',
    birthplace: 'Oluko Subcounty, Arua City',
    height: '182 cm',
    foot: 'Right',
    appearances: 14,
    goals: 11,
    assists: 7,
    cleanSheets: '—',
    yellowCards: 1,
    academyGrad: false,
    bio: 'Otuti Ronald is the talismanic club captain of Daystar United FC and the top goalscorer in the West Nile Regional League (Ayivu East Zone). A passionate leader who embodies the club motto "NEVER GIVE UP", Otuti combines lightning acceleration with lethal finishing in the 18-yard box. He also mentors junior scholars at the Daystar Youth Football Academy every weekend.'
  },
  'Denis Aliga': {
    name: 'Denis Aliga',
    number: '7',
    role: 'Attacking Winger / Vice Captain',
    initials: 'DA',
    dob: '2001-08-22',
    age: 23,
    nationality: 'Ugandan',
    birthplace: 'Ayivu East Constituency, Arua',
    height: '176 cm',
    foot: 'Both (Ambidextrous)',
    appearances: 14,
    goals: 8,
    assists: 10,
    cleanSheets: '—',
    yellowCards: 2,
    academyGrad: false,
    bio: 'Vice Captain and dynamic playmaker known for breathtaking dribbling skills, pinpoint crossing, and explosive set-piece technique. Scored the sensational 74th-minute equalizer in the 2-1 derby victory over Nebbi Central FC. Serves as Assistant Academy Director and conditioning lead for our grassroots teams.'
  },
  'Alex Koma': {
    name: 'Alex Koma',
    number: '1',
    role: 'First Choice Goalkeeper',
    initials: 'AK',
    dob: '2000-11-05',
    age: 24,
    nationality: 'Ugandan',
    birthplace: 'Arua City, West Nile',
    height: '188 cm',
    foot: 'Right',
    appearances: 14,
    goals: 0,
    assists: 1,
    cleanSheets: 8,
    yellowCards: 0,
    academyGrad: false,
    bio: 'Commanding shot-stopper who leads the West Nile Regional League clean sheet table with 8 shutouts in 14 fixtures. Known for incredible reflexes, vocal box command, and heroic penalty saves that secured crucial away victories at Paidha and Zombo.'
  },
  'David Andama': {
    name: 'David Andama',
    number: '18',
    role: 'Goalkeeper / Reserve',
    initials: 'DA',
    dob: '2003-04-18',
    age: 21,
    nationality: 'Ugandan',
    birthplace: 'Arua District',
    height: '185 cm',
    foot: 'Right',
    appearances: 2,
    goals: 0,
    assists: 0,
    cleanSheets: 1,
    yellowCards: 0,
    academyGrad: true,
    bio: 'Agile young keeper with high aerial dominance and quick distribution. Earned a clean sheet during the zonal cup tie and trains alongside Alex Koma.'
  },
  'Rashid Ezama': {
    name: 'Rashid Ezama',
    number: '3',
    role: 'Center Back / Defensive Pillar',
    initials: 'RE',
    dob: '1998-09-17',
    age: 26,
    nationality: 'Ugandan',
    birthplace: 'Ayivu East, Arua',
    height: '185 cm',
    foot: 'Right',
    appearances: 14,
    goals: 1,
    assists: 2,
    cleanSheets: 8,
    yellowCards: 3,
    academyGrad: false,
    bio: 'Daystar\'s defensive wall and organizing marshal. Renowned for fearless aerial clearances, precise sliding challenges, and leadership in high-pressure matches.'
  },
  'Geoffrey Bada': {
    name: 'Geoffrey Bada',
    number: '4',
    role: 'Center Back / Stopper',
    initials: 'GB',
    dob: '2001-01-29',
    age: 23,
    nationality: 'Ugandan',
    birthplace: 'Oluko Subcounty',
    height: '184 cm',
    foot: 'Right',
    appearances: 13,
    goals: 1,
    assists: 0,
    cleanSheets: 7,
    yellowCards: 2,
    academyGrad: false,
    bio: 'Physical stopper who excels in 1-on-1 duels and brings composure to the backline. Scored a thumping header against Moyo Town Council.'
  },
  'Derrick Draniku': {
    name: 'Derrick Draniku',
    number: '2',
    role: 'Right Back (Academy Graduate)',
    initials: 'DD',
    dob: '2005-06-19',
    age: 19,
    nationality: 'Ugandan',
    birthplace: 'Alua Village, Oluko',
    height: '175 cm',
    foot: 'Right',
    appearances: 11,
    goals: 0,
    assists: 3,
    cleanSheets: 6,
    yellowCards: 1,
    academyGrad: true,
    bio: 'Daystar Youth Football Academy graduate who joined at age 14 from Alua Primary School. Promoted to the senior team in 2024, Derrick is now an indispensable starter on the right flank with blistering speed and relentless work ethic.'
  },
  'Innocent Candia': {
    name: 'Innocent Candia',
    number: '5',
    role: 'Left Back',
    initials: 'IC',
    dob: '2002-12-10',
    age: 22,
    nationality: 'Ugandan',
    birthplace: 'Ayivu East',
    height: '178 cm',
    foot: 'Left',
    appearances: 12,
    goals: 0,
    assists: 4,
    cleanSheets: 6,
    yellowCards: 1,
    academyGrad: false,
    bio: 'Tenacious left full-back who combines defensive compactness with overlapping attacking runs and dangerous whipped crosses into the box.'
  },
  'Emmanuel Drani': {
    name: 'Emmanuel Drani',
    number: '8',
    role: 'Central Midfielder / Playmaker',
    initials: 'ED',
    dob: '2002-03-11',
    age: 22,
    nationality: 'Ugandan',
    birthplace: 'Oluko Subcounty',
    height: '178 cm',
    foot: 'Right',
    appearances: 14,
    goals: 6,
    assists: 9,
    cleanSheets: '—',
    yellowCards: 1,
    academyGrad: false,
    bio: 'The engine room and midfield architect of Daystar United FC. Controls game tempo, breaks opposition lines with incisive through-balls, and scored the dramatic 88th-minute winner against Nebbi Central.'
  },
  'Patrick Anguyo': {
    name: 'Patrick Anguyo',
    number: '6',
    role: 'Defensive Midfielder / Anchor',
    initials: 'PA',
    dob: '1999-07-04',
    age: 25,
    nationality: 'Ugandan',
    birthplace: 'Arua City',
    height: '181 cm',
    foot: 'Right',
    appearances: 13,
    goals: 1,
    assists: 2,
    cleanSheets: '—',
    yellowCards: 3,
    academyGrad: false,
    bio: 'Disciplined shield in front of the defense who disrupts opposition counters and distributes calmly to the wingers.'
  },
  'Stephen Mundua': {
    name: 'Stephen Mundua',
    number: '16',
    role: 'Attacking Midfielder',
    initials: 'SM',
    dob: '2004-10-15',
    age: 20,
    nationality: 'Ugandan',
    birthplace: 'Bunyu Parish, Ayivu East',
    height: '174 cm',
    foot: 'Right',
    appearances: 9,
    goals: 3,
    assists: 3,
    cleanSheets: '—',
    yellowCards: 0,
    academyGrad: true,
    bio: 'Creative young attacking midfielder with rapid footwork and vision in tight spaces. Promoted through Daystar U-20 developmental ranks.'
  },
  'Samuel Draniku': {
    name: 'Samuel Draniku',
    number: '9',
    role: 'Center Forward / Striker',
    initials: 'SD',
    dob: '2002-02-28',
    age: 22,
    nationality: 'Ugandan',
    birthplace: 'Oluko Subcounty',
    height: '183 cm',
    foot: 'Right',
    appearances: 12,
    goals: 7,
    assists: 3,
    cleanSheets: '—',
    yellowCards: 2,
    academyGrad: false,
    bio: 'Powerhouse target striker with excellent hold-up play, aerial threat, and instinct inside the penalty box.'
  },
  'Ronald Otuti Junior': {
    name: 'Ronald Otuti Junior',
    number: '19',
    role: 'Forward (Academy Scholar)',
    initials: 'RJ',
    dob: '2005-02-14',
    age: 19,
    nationality: 'Ugandan',
    birthplace: 'Oluko Subcounty',
    height: '179 cm',
    foot: 'Right',
    appearances: 8,
    goals: 4,
    assists: 2,
    cleanSheets: '—',
    yellowCards: 0,
    academyGrad: true,
    bio: 'Prodigious young forward who rose through U-17 and U-20 youth academy ranks. Has scored 4 vital goals this season and was recently called up to regional youth select teams.'
  }
};

function switchPublicPlayerTab(tabName, btnEl) {
  const root = btnEl?.closest('.ars-player-profile');
  if (!root) return;
  root.querySelectorAll('.ars-player-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
  root.querySelectorAll('[data-tab-panel]').forEach(p => {
    p.style.display = p.dataset.tabPanel === tabName ? '' : 'none';
  });
}

function closePublicArsenalProfile() {
  const profileMount = document.getElementById('arsPlayerProfileMount');
  const rosterMount = document.getElementById('squadFullRosterContainer');
  if (profileMount) {
    profileMount.style.display = 'none';
    profileMount.innerHTML = '';
  }
  if (rosterMount) rosterMount.style.display = '';
  try {
    const u = new URL(window.location.href);
    u.searchParams.delete('player');
    window.history.replaceState({}, '', u.pathname + u.search);
  } catch (e) {}
}

function buildPublicArsenalProfileHtml(p, allPlayers = [], isInlinePage = false) {
  const uploadedPhoto = getPortalPlayerPhoto(p.name, p.number) || (p.photo ? safeUrl(p.photo, '') : '');
  const parts = String(p.name || 'Daystar Player').trim().split(/\s+/).filter(Boolean);
  const firstName = parts.length > 1 ? parts.slice(0, -1).join(' ') : 'DAYSTAR';
  const lastName = parts.length > 1 ? parts[parts.length - 1] : (parts[0] || 'PLAYER');
  const jerseyTxt = p.number && p.number !== '—' ? String(p.number).padStart(2, '0') : 'DF';
  const idx = allPlayers.findIndex(x => String(x.name || '').toLowerCase() === String(p.name || '').toLowerCase());
  const prevPlayer = idx > 0 ? allPlayers[idx - 1] : null;
  const nextPlayer = (idx >= 0 && idx < allPlayers.length - 1) ? allPlayers[idx + 1] : null;
  const bioParagraphs = String(p.bio || 'Dedicated first-team player of Daystar United Football Club competing in the West Nile Regional League.').split(/\n+/).map(s => s.trim()).filter(Boolean);
  const dobText = p.dob ? `${p.dob}${p.age ? ` (Age ${p.age})` : ''}` : (p.age ? `Age ${p.age}` : '—');
  const joinedText = p.joined || 'Senior First Team';

  return `
    ${isInlinePage ? `
      <div class="ars-player-page-bar">
        <button type="button" class="ars-back-squad-btn" onclick="closePublicArsenalProfile()">
          <span>←</span><span>All First Team Players</span>
        </button>
        <div style="font-size:12px;color:var(--text-muted);font-weight:700">
          Daystar United FC · Men's Senior Squad Profile
        </div>
      </div>
    ` : ''}
    <div class="ars-player-profile">
      <div class="ars-player-hero">
        <div class="ars-player-hero-watermark" aria-hidden="true">${escapeHtml(jerseyTxt)}</div>
        <div class="ars-player-hero-copy">
          <div class="ars-player-kicker">
            <span>⚽ ${escapeHtml(String(p.position || p.role || 'First Team').toUpperCase())}</span>
            <span>·</span>
            <span>${p.academyGrad ? 'ACADEMY GRADUATE' : 'SENIOR FIRST TEAM'}</span>
          </div>
          <div class="ars-player-number-badge">#${escapeHtml(p.number || '—')}</div>
          <h2 class="ars-player-name-stack">
            <span class="ars-player-first">${escapeHtml(firstName)}</span>
            <span class="ars-player-last">${escapeHtml(lastName)}</span>
          </h2>
          <div class="ars-player-hero-tags">
            <span class="ars-player-tag">🇺🇬 ${escapeHtml(p.nationality || 'Ugandan')}</span>
            <span class="ars-player-tag">🛡️ ${escapeHtml(p.role || 'First Team Player')}</span>
            <span class="ars-player-tag">📍 ${escapeHtml(p.birthplace || 'Arua City')}</span>
          </div>
          ${p.quote ? `<blockquote class="ars-player-quote">“${escapeHtml(p.quote)}”</blockquote>` : ''}
        </div>
        <div class="ars-player-hero-portrait">
          <div class="ars-player-portrait-box">
            ${uploadedPhoto
              ? `<img src="${escapeHtml(uploadedPhoto)}" alt="${escapeHtml(p.name)}">`
              : `<span class="ars-player-portrait-monogram">${escapeHtml(p.initials || 'DF')}</span>`}
          </div>
        </div>
      </div>

      <div class="ars-player-tabs" role="tablist">
        <button type="button" class="ars-player-tab active" data-tab="profile" onclick="switchPublicPlayerTab('profile', this)">Profile</button>
        <button type="button" class="ars-player-tab" data-tab="stats" onclick="switchPublicPlayerTab('stats', this)">Stats</button>
        <button type="button" class="ars-player-tab" data-tab="bio" onclick="switchPublicPlayerTab('bio', this)">Biography</button>
      </div>

      <div class="ars-player-panel-body">
        <div data-tab-panel="profile">
          <div class="ars-player-facts-grid">
            <div class="ars-player-fact"><span>Born</span><strong>${escapeHtml(dobText)} · ${escapeHtml(p.birthplace || 'Arua City')}</strong></div>
            <div class="ars-player-fact"><span>Joined</span><strong>${escapeHtml(joinedText)}</strong></div>
            <div class="ars-player-fact"><span>Position</span><strong>${escapeHtml(p.role || p.position || 'First Team')}</strong></div>
            <div class="ars-player-fact"><span>Squad Number</span><strong>#${escapeHtml(p.number || '—')}</strong></div>
            <div class="ars-player-fact"><span>Nationality</span><strong>${escapeHtml(p.nationality || 'Ugandan')}</strong></div>
            <div class="ars-player-fact"><span>Height</span><strong>${escapeHtml(p.height || '180 cm')}</strong></div>
            <div class="ars-player-fact"><span>Preferred Foot</span><strong>${escapeHtml(p.foot || 'Right')} Foot</strong></div>
            <div class="ars-player-fact"><span>Previous Clubs</span><strong>${escapeHtml(p.previousClubs || 'Daystar Youth Academy')}</strong></div>
          </div>

          <div class="ars-player-stats-grid">
            <div class="ars-player-stat-box"><span>Appearances</span><b>${p.appearances || 0}</b></div>
            <div class="ars-player-stat-box accent"><span>Goals</span><b>${p.goals !== undefined ? p.goals : 0}</b></div>
            <div class="ars-player-stat-box"><span>Assists</span><b>${p.assists !== undefined ? p.assists : 0}</b></div>
            <div class="ars-player-stat-box gold"><span>Clean Sheets</span><b>${p.cleanSheets !== undefined && p.cleanSheets !== '—' ? p.cleanSheets : 0}</b></div>
            <div class="ars-player-stat-box"><span>Minutes Played</span><b>${p.minutesPlayed || ((Number(p.appearances) || 0) * 84)}</b></div>
          </div>
        </div>

        <div data-tab-panel="stats" style="display:none">
          <div class="ars-player-stats-grid">
            <div class="ars-player-stat-box"><span>Appearances</span><b>${p.appearances || 0}</b></div>
            <div class="ars-player-stat-box accent"><span>Goals</span><b>${p.goals !== undefined ? p.goals : 0}</b></div>
            <div class="ars-player-stat-box"><span>Assists</span><b>${p.assists !== undefined ? p.assists : 0}</b></div>
            <div class="ars-player-stat-box gold"><span>Clean Sheets</span><b>${p.cleanSheets !== undefined && p.cleanSheets !== '—' ? p.cleanSheets : 0}</b></div>
            <div class="ars-player-stat-box"><span>Minutes Played</span><b>${p.minutesPlayed || ((Number(p.appearances) || 0) * 84)}</b></div>
          </div>
          <div class="ars-player-bio-copy">
            <h4>2026/2027 Season Performance</h4>
            <p>${escapeHtml(p.name)} has made <b>${p.appearances || 0}</b> appearance(s) for Daystar United FC this campaign, contributing <b>${p.goals || 0}</b> goal(s) and <b>${p.assists || 0}</b> assist(s).</p>
          </div>
        </div>

        <div data-tab-panel="bio" style="display:none">
          <div class="ars-player-bio-layout">
            <div class="ars-player-bio-copy">
              <h4>Player Biography &amp; Career</h4>
              ${bioParagraphs.map(line => `<p>${escapeHtml(line)}</p>`).join('')}
            </div>
            <div class="ars-player-club-card">
              <h4>Club Dossier</h4>
              <p style="font-size:12.5px;color:#334155;line-height:1.6;margin-bottom:10px">
                <b>Home Ground:</b> Alua Primary School Playground, Oluko Subcounty, Ayivu East, Arua City.<br>
                <b>Previous Clubs:</b> ${escapeHtml(p.previousClubs || 'Daystar Youth Academy')}<br>
                <b>Motto:</b> "NEVER GIVE UP"
              </p>
              <button type="button" class="hero-btn" onclick="openDonationModal()" style="padding:9px 16px;font-size:12px;width:100%;justify-content:center">
                💛 Support Daystar United FC
              </button>
            </div>
          </div>
        </div>
      </div>

      ${isInlinePage ? `
        <div class="ars-player-pager">
          <div>
            ${prevPlayer ? `<button type="button" class="ars-back-squad-btn" style="background:#fff;color:var(--navy);border-color:var(--border)" onclick="openPlayerModal('${escapeHtml(prevPlayer.name)}')">← #${escapeHtml(prevPlayer.number)} ${escapeHtml(prevPlayer.name)}</button>` : '<span></span>'}
          </div>
          <button type="button" class="ars-back-squad-btn" onclick="closePublicArsenalProfile()">All Squad Players</button>
          <div>
            ${nextPlayer ? `<button type="button" class="ars-back-squad-btn" style="background:#fff;color:var(--navy);border-color:var(--border)" onclick="openPlayerModal('${escapeHtml(nextPlayer.name)}')">#${escapeHtml(nextPlayer.number)} ${escapeHtml(nextPlayer.name)} →</button>` : '<span></span>'}
          </div>
        </div>
      ` : ''}
    </div>`;
}

function openPlayerModal(playerName) {
  const sq = getMergedSquadRoster();
  const allPlayers = [
    ...(sq.goalkeepers || []),
    ...(sq.defenders || []),
    ...(sq.midfielders || []),
    ...(sq.forwards || [])
  ];
  const portalRec = getPortalPlayerRecord(playerName);
  const rosterMatch = allPlayers.find(x => String(x.name || '').trim().toLowerCase() === String(playerName || '').trim().toLowerCase());
  const bioMatch = PLAYER_BIOS[playerName] || {};
  const p = rosterMatch || (portalRec ? {
    name: portalRec.fullName,
    number: portalRec.jersey || '—',
    role: portalRec.roleTitle || portalRec.position || 'First Team Player',
    position: portalRec.position || 'First Team',
    initials: portalRec.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
    dob: portalRec.dob || '',
    nationality: portalRec.nationality || 'Ugandan',
    birthplace: portalRec.birthplace || 'Arua City',
    height: portalRec.height || '180 cm',
    foot: portalRec.preferredFoot || 'Right',
    joined: portalRec.joined || '',
    previousClubs: portalRec.previousClubs || 'Daystar Youth Academy',
    appearances: portalRec.appearances || 0,
    goals: portalRec.goals || 0,
    assists: portalRec.assists || 0,
    cleanSheets: portalRec.cleanSheets || 0,
    minutesPlayed: portalRec.minutesPlayed || 0,
    quote: portalRec.quote || '',
    bio: portalRec.bio || portalRec.notes || '',
    photo: portalRec.photo || ''
  } : {
    name: playerName,
    number: bioMatch.number || 'DFC',
    role: bioMatch.role || 'First Team Player',
    position: bioMatch.position || 'First Team',
    initials: bioMatch.initials || playerName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
    age: bioMatch.age || 23,
    dob: bioMatch.dob || '',
    nationality: bioMatch.nationality || 'Ugandan',
    birthplace: bioMatch.birthplace || 'West Nile Region, Uganda',
    height: bioMatch.height || '180 cm',
    foot: bioMatch.foot || 'Right',
    joined: bioMatch.joined || 'Senior First Team',
    previousClubs: bioMatch.previousClubs || 'Daystar Youth Academy',
    appearances: bioMatch.appearances || 10,
    goals: bioMatch.goals || 2,
    assists: bioMatch.assists || 2,
    cleanSheets: bioMatch.cleanSheets || 0,
    academyGrad: !!bioMatch.academyGrad,
    bio: bioMatch.bio || 'Dedicated senior player of Daystar United Football Club competing in the West Nile Regional League. Plays with heart, passion, and pride for the Oluko community.'
  });

  const inlineMount = document.getElementById('arsPlayerProfileMount');
  const rosterMount = document.getElementById('squadFullRosterContainer');
  if (inlineMount && rosterMount) {
    inlineMount.innerHTML = buildPublicArsenalProfileHtml(p, allPlayers, true);
    inlineMount.style.display = 'block';
    rosterMount.style.display = 'none';
    try {
      const u = new URL(window.location.href);
      u.searchParams.set('player', p.name);
      window.history.replaceState({}, '', u.pathname + u.search);
    } catch (e) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  let modal = document.getElementById('playerModalBackdrop');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'playerModalBackdrop';
    modal.className = 'news-modal-backdrop';
    modal.onclick = (e) => { if (e.target === modal) closePlayerModal(); };
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="player-modal-card" style="max-width:860px;position:relative" role="dialog" aria-modal="true">
      <button type="button" class="modal-close-btn" onclick="closePlayerModal()" style="z-index:10">✕</button>
      ${buildPublicArsenalProfileHtml(p, allPlayers, false)}
    </div>
  `;

  modal.style.display = 'grid';
  document.body.style.overflow = 'hidden';
}

function closePlayerModal() {
  const modal = document.getElementById('playerModalBackdrop');
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = '';
  }
}

function openStaffModal(staffName) {
  let modal = document.getElementById('playerModalBackdrop');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'playerModalBackdrop';
    modal.className = 'news-modal-backdrop';
    modal.onclick = (e) => { if (e.target === modal) closePlayerModal(); };
    document.body.appendChild(modal);
  }

  const stPhoto = getPortalStaffPhoto(staffName);
  modal.innerHTML = `
    <div class="player-modal-card" style="max-width:550px" role="dialog" aria-modal="true">
      <button type="button" class="modal-close-btn" onclick="closePlayerModal()">✕</button>

      <div class="player-hero-header">
        <div class="player-avatar-large" style="background:#fee2e2;color:var(--red)">
          ${stPhoto ? `<img src="${escapeHtml(stPhoto)}" alt="${escapeHtml(staffName)}">` : '👔'}
        </div>
        <div class="player-hero-info">
          <span class="jersey-big" style="background:var(--gold);color:var(--navy)">OFFICIAL TECHNICAL BENCH</span>
          <h3>${escapeHtml(staffName)}</h3>
          <p>Daystar United FC Coaching & Technical Department</p>
        </div>
      </div>

      <div class="player-bio-body">
        <div class="player-data-grid">
          <div class="player-data-row">
            <span>DEPARTMENT</span>
            <strong>Technical & Operations</strong>
          </div>
          <div class="player-data-row">
            <span>TRAINING BASE</span>
            <strong>Alua Primary School Ground</strong>
          </div>
        </div>

        <p class="player-bio-text">
          Dedicated official committed to the holistic growth of Daystar United FC. Overseeing athlete conditioning, tactical implementation, player welfare, and community engagement in Oluko Subcounty, Ayivu East Constituency, Arua City.
        </p>

        <div style="margin-top:20px;text-align:right">
          <button type="button" class="hero-btn" onclick="closePlayerModal()" style="padding:8px 20px;font-size:12px">
            Close ✕
          </button>
        </div>
      </div>
    </div>
  `;

  modal.style.display = 'grid';
  document.body.style.overflow = 'hidden';
}

/**
 * ==========================================================================
 * OFFICIAL SUPPORTERS CLUB & FAN MEMBERSHIP REGISTRATION SYSTEM
 * ==========================================================================
 */
let selectedSupporterTier = 'Silver Member';

function openSupporterModal() {
  let modal = document.getElementById('supporterModalBackdrop');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'supporterModalBackdrop';
    modal.className = 'news-modal-backdrop';
    modal.onclick = (e) => { if (e.target === modal) closeSupporterModal(); };
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="supporter-modal" role="dialog" aria-modal="true">
      <button type="button" class="modal-close-btn" onclick="closeSupporterModal()">✕</button>

      <div class="supporter-modal-header">
        <img src="assets/daystar-logo.png" alt="Daystar Crest" style="width:48px;height:48px;border-radius:50%;border:2px solid var(--gold)" onerror="this.onerror=null;this.src='assets/daystar-crest.svg'">
        <div>
          <span class="hero-tag" style="background:var(--gold);color:var(--navy);font-size:9.5px;margin-bottom:2px">OFFICIAL SUPPORTERS CLUB</span>
          <h3 style="font-size:20px;font-weight:900;margin:0">Join Daystar United FC Supporters Club</h3>
          <small style="color:#cbd5e1;font-size:11px">2026/2027 Season Membership Drive · Arua & Diaspora</small>
        </div>
      </div>

      <div class="supporter-modal-body">
        <p style="font-size:12.5px;color:var(--text-muted);line-height:1.55;margin-bottom:14px">
          Become an official registered member of Daystar United FC. Receive your personalized Digital Membership Pass, voting rights at annual club assemblies, and support our community sports complex vision in Oluko Subcounty.
        </p>

        <!-- Tier Selector -->
        <span style="font-size:11.5px;font-weight:800;color:var(--navy);text-transform:uppercase">Choose Membership Tier:</span>
        <div class="tier-select-grid">
          <div class="tier-card" id="tierCardOrdinary" onclick="selectSupporterTier('Ordinary Fan', this)">
            <b>Ordinary Fan</b>
            <small>FREE / Community</small>
            <div style="font-size:10px;color:var(--text-muted);margin-top:4px">Digital Member Pass</div>
          </div>
          <div class="tier-card selected" id="tierCardSilver" onclick="selectSupporterTier('Silver Member', this)">
            <b>⭐ Silver Member</b>
            <small>UGX 20,000 / Yr</small>
            <div style="font-size:10px;color:var(--text-muted);margin-top:4px">Certificate & Badge</div>
          </div>
          <div class="tier-card" id="tierCardGold" onclick="selectSupporterTier('Gold Benefactor', this)">
            <b>👑 Gold Benefactor</b>
            <small>UGX 50,000 / Yr</small>
            <div style="font-size:10px;color:var(--text-muted);margin-top:4px">VIP Match Seating</div>
          </div>
        </div>

        <form id="supporterRegForm" onsubmit="handleSupporterRegistration(event)">
          <div style="display:grid;grid-template-columns:repeat(2, 1fr);gap:12px">
            <div>
              <label style="font-size:11px;font-weight:700;color:var(--navy);display:block;margin-bottom:4px">Full Name *</label>
              <input type="text" id="supporterFullName" placeholder="e.g. Samuel Onzima" required style="width:100%;padding:9px;border:1px solid var(--border);border-radius:6px;font-size:13px">
            </div>
            <div>
              <label style="font-size:11px;font-weight:700;color:var(--navy);display:block;margin-bottom:4px">Phone / WhatsApp Number *</label>
              <input type="tel" id="supporterPhone" placeholder="e.g. +256 772 000 000" required style="width:100%;padding:9px;border:1px solid var(--border);border-radius:6px;font-size:13px">
            </div>
            <div>
              <label style="font-size:11px;font-weight:700;color:var(--navy);display:block;margin-bottom:4px">Email Address (Optional)</label>
              <input type="email" id="supporterEmail" placeholder="e.g. name@example.com" style="width:100%;padding:9px;border:1px solid var(--border);border-radius:6px;font-size:13px">
            </div>
            <div>
              <label style="font-size:11px;font-weight:700;color:var(--navy);display:block;margin-bottom:4px">Home City / Parish / Country *</label>
              <input type="text" id="supporterLocation" placeholder="e.g. Oluko, Arua / Kampala / UK" required style="width:100%;padding:9px;border:1px solid var(--border);border-radius:6px;font-size:13px">
            </div>
            <div style="grid-column:1/-1">
              <label style="font-size:11px;font-weight:700;color:var(--navy);display:block;margin-bottom:4px">Favorite Daystar Player (Optional)</label>
              <input type="text" id="supporterFavPlayer" placeholder="e.g. Otuti Ronald #10 / Denis Aliga #7" style="width:100%;padding:9px;border:1px solid var(--border);border-radius:6px;font-size:13px">
            </div>
          </div>

          <div style="margin-top:18px;display:flex;gap:12px;justify-content:space-between;align-items:center;flex-wrap:wrap">
            <small style="font-size:11px;color:var(--text-muted)">Securely registered in the Club Management Database.</small>
            <button type="submit" class="hero-btn" style="background:var(--red);color:#fff;padding:12px 24px;font-size:13px">
              🤝 Complete Official Registration →
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  modal.style.display = 'grid';
  document.body.style.overflow = 'hidden';
}

function selectSupporterTier(tier, cardEl) {
  selectedSupporterTier = tier;
  document.querySelectorAll('.tier-card').forEach(c => c.classList.remove('selected'));
  if (cardEl) cardEl.classList.add('selected');
}

function handleSupporterRegistration(e) {
  e.preventDefault();
  const fullName = document.getElementById('supporterFullName')?.value.trim();
  const phone = document.getElementById('supporterPhone')?.value.trim();
  const email = document.getElementById('supporterEmail')?.value.trim();
  const location = document.getElementById('supporterLocation')?.value.trim();
  const favPlayer = document.getElementById('supporterFavPlayer')?.value.trim();

  if (!fullName || !phone) {
    showPublicToast('Please provide your full name and phone number.', 'error');
    return;
  }

  const memberNo = 'DFC-SUP-' + Math.floor(1000 + Math.random() * 9000);
  const record = {
    id: 'sup_' + Date.now(),
    memberNo,
    fullName,
    phone,
    email,
    area: location,
    category: selectedSupporterTier,
    favPlayer: favPlayer || 'Daystar United FC',
    joined: new Date().toISOString().split('T')[0],
    status: 'Active',
    notes: `Registered via Public Supporters Club (${selectedSupporterTier})`
  };

  // Persist to dedicated supporter queue (for when portal DB is not yet initialized) AND portal DB
  try {
    const rawQueue = localStorage.getItem(SUPPORTER_QUEUE_KEY);
    const queue = rawQueue ? JSON.parse(rawQueue) : [];
    queue.unshift(record);
    localStorage.setItem(SUPPORTER_QUEUE_KEY, JSON.stringify(queue));

    const rawDb = localStorage.getItem(LOCAL_PORTAL_DB_KEY);
    if (rawDb) {
      const db = JSON.parse(rawDb);
      if (db && Array.isArray(db.members)) {
        db.members.unshift(record);
        localStorage.setItem(LOCAL_PORTAL_DB_KEY, JSON.stringify(db));
      }
    }
  } catch (err) {}

  // Optional live backend sync (non-blocking)
  fetch(`${PUBLIC_API_BASE}/public/supporters`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(record)
  }).catch(() => {});

  showSupporterCardSuccess(record);
}

function showSupporterCardSuccess(member) {
  let modal = document.getElementById('supporterModalBackdrop');
  if (!modal) return;

  modal.innerHTML = `
    <div class="supporter-modal" style="max-width:580px" role="dialog" aria-modal="true">
      <button type="button" class="modal-close-btn" onclick="closeSupporterModal()">✕</button>

      <div style="padding:28px 24px;text-align:center">
        <span class="academy-head-tag" style="background:#dcfce7;color:#16a34a;font-size:11px">OFFICIAL MEMBERSHIP ACTIVATED</span>
        <h3 style="font-size:22px;color:var(--navy);font-weight:900;margin:6px 0 4px">Welcome to the Stars Family!</h3>
        <p style="font-size:12px;color:var(--text-muted);margin:0 0 16px">Your official Daystar United FC Supporter Card is ready.</p>

        <!-- Digital Membership Card Preview -->
        <div class="membership-card-digital">
          <div class="card-crest-row">
            <div style="display:flex;align-items:center;gap:10px">
              <img src="assets/daystar-logo.png" alt="Daystar Crest" style="width:40px;height:40px;border-radius:50%;border:2px solid var(--gold)" onerror="this.onerror=null;this.src='assets/daystar-crest.svg'">
              <div style="text-align:left">
                <b style="font-size:13px;letter-spacing:1px;display:block">DAYSTAR UNITED FC</b>
                <small style="font-size:9.5px;color:var(--gold);letter-spacing:0.5px">OFFICIAL SUPPORTER PASS</small>
              </div>
            </div>
            <span style="background:var(--red);font-size:10px;font-weight:800;padding:2px 8px;border-radius:3px">${escapeHtml(member.category)}</span>
          </div>

          <div class="card-number-box">
            ${escapeHtml(member.memberNo)}
          </div>

          <div style="display:flex;justify-content:space-between;align-items:flex-end;text-align:left">
            <div>
              <small style="font-size:9px;color:#94a3b8;display:block">CARD HOLDER</small>
              <div class="card-holder-name">${escapeHtml(member.fullName)}</div>
              <small style="font-size:10px;color:#cbd5e1">📍 ${escapeHtml(member.area)}</small>
            </div>
            <div style="text-align:right">
              <small style="font-size:9px;color:#94a3b8;display:block">SEASON</small>
              <b style="font-size:12px;color:var(--gold)">2026 / 2027</b>
            </div>
          </div>
        </div>

        <div style="background:#f8fafc;border-radius:8px;padding:12px;font-size:11.5px;color:var(--navy);line-height:1.5;margin-bottom:18px;text-align:left">
          💛 <b>Thank you for supporting community football!</b> We have registered your details in the club secretariat database. To finalize your dues or receive physical kit items, view our official bank & MoMo accounts.
        </div>

        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button type="button" onclick="window.print()" class="hero-btn" style="background:#475569;color:#fff;padding:10px 18px;font-size:12px">
            🖨️ Print Membership Card
          </button>
          <button type="button" onclick="openDonationModal()" class="hero-btn" style="background:var(--gold);color:var(--navy);font-weight:900;padding:10px 18px;font-size:12px">
            💳 Pay Membership Dues
          </button>
          <button type="button" onclick="closeSupporterModal()" class="hero-btn" style="background:var(--navy);color:#fff;padding:10px 18px;font-size:12px">
            Done ✓
          </button>
        </div>
      </div>
    </div>
  `;
}

function closeSupporterModal() {
  const modal = document.getElementById('supporterModalBackdrop');
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = '';
  }
}

/**
 * ==========================================================================
 * OFFICIAL CONTACT & MATCHDAY VENUE INQUIRIES MODAL
 * ==========================================================================
 */
function openContactModal() {
  let modal = document.getElementById('contactModalBackdrop');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'contactModalBackdrop';
    modal.className = 'news-modal-backdrop';
    modal.onclick = (e) => { if (e.target === modal) closeContactModal(); };
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="news-modal" style="max-width:640px" role="dialog" aria-modal="true">
      <button type="button" class="modal-close-btn" onclick="closeContactModal()">✕</button>

      <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
        <img src="assets/daystar-logo.png" alt="Daystar Crest" style="width:44px;height:44px;border-radius:50%;border:2px solid var(--gold)" onerror="this.onerror=null;this.src='assets/daystar-crest.svg'">
        <div>
          <span class="academy-head-tag" style="background:#fee2e2;color:#dc2626;font-size:10px">OFFICIAL CLUB SECRETARIAT</span>
          <h3 style="font-size:20px;font-weight:900;color:var(--navy);margin:0">Contact Daystar United FC</h3>
        </div>
      </div>

      <div style="background:#f8fafc;border:1px solid var(--border);border-radius:8px;padding:14px;margin-bottom:16px;font-size:12px;color:var(--navy)">
        <div>🏟️ <b>Home Match Ground:</b> Alua Primary School Playground, Oluko Subcounty, Ayivu East, Arua City</div>
        <div style="margin-top:4px">🚗 <b>Directions:</b> 10 mins from Arua City Centre along Oluko Road. Free spectator admission.</div>
        <div style="margin-top:4px">📞 <b>Club Hotline:</b> <a href="tel:+256772123456" style="color:var(--red);font-weight:700">+256 772 123 456</a> · ✉️ <a href="mailto:info@daystarunitedfc.org" style="color:var(--navy);font-weight:700">info@daystarunitedfc.org</a></div>
        <div style="margin-top:8px">
          <a href="https://wa.me/256772123456?text=Hello%20Daystar%20United%20FC" target="_blank" rel="noopener" class="hero-btn" style="background:#25d366;color:#fff;padding:6px 14px;font-size:11px;display:inline-flex;border-radius:4px">
            💬 Chat with Secretariat on WhatsApp
          </a>
        </div>
      </div>

      <form id="contactInquiryForm" onsubmit="handleContactSubmit(event)">
        <div style="display:grid;grid-template-columns:repeat(2, 1fr);gap:12px">
          <div>
            <label style="font-size:11px;font-weight:700;color:var(--navy);display:block;margin-bottom:4px">Your Name *</label>
            <input type="text" id="contactName" required placeholder="Full Name" style="width:100%;padding:9px;border:1px solid var(--border);border-radius:6px;font-size:13px">
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:var(--navy);display:block;margin-bottom:4px">Your Phone / Email *</label>
            <input type="text" id="contactContact" required placeholder="+256 700 000 000 or email" style="width:100%;padding:9px;border:1px solid var(--border);border-radius:6px;font-size:13px">
          </div>
          <div style="grid-column:1/-1">
            <label style="font-size:11px;font-weight:700;color:var(--navy);display:block;margin-bottom:4px">Subject</label>
            <select id="contactSubject" style="width:100%;padding:9px;border:1px solid var(--border);border-radius:6px;font-size:13px">
              <option value="General Inquiry">General Club Inquiry</option>
              <option value="Matchday & Tickets">Matchday, Fixtures & Admission</option>
              <option value="Academy Trials">Youth Academy & Trial Dates</option>
              <option value="Sponsorship & Partnership">Sponsorship & Corporate Backing</option>
              <option value="Media & Press">Media & Press Interview Request</option>
            </select>
          </div>
          <div style="grid-column:1/-1">
            <label style="font-size:11px;font-weight:700;color:var(--navy);display:block;margin-bottom:4px">Your Message *</label>
            <textarea id="contactMessage" rows="3" required placeholder="How can our club assist you?" style="width:100%;padding:9px;border:1px solid var(--border);border-radius:6px;font-size:13px"></textarea>
          </div>
        </div>

        <div style="margin-top:16px;text-align:right">
          <button type="submit" class="hero-btn" style="background:var(--navy);color:#fff;padding:10px 22px;font-size:12.5px">
            ✉️ Send Message to Secretariat
          </button>
        </div>
      </form>
    </div>
  `;

  modal.style.display = 'grid';
  document.body.style.overflow = 'hidden';
}

function closeContactModal() {
  const modal = document.getElementById('contactModalBackdrop');
  if (modal) {
    modal.style.display = 'none';
    document.body.style.overflow = '';
  }
}

function handleContactSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('contactName')?.value.trim();
  const contact = document.getElementById('contactContact')?.value.trim();
  const subject = document.getElementById('contactSubject')?.value;
  const message = document.getElementById('contactMessage')?.value.trim();

  if (!name || !contact || !message) {
    showPublicToast('Please complete your name, contact info, and message.', 'error');
    return;
  }

  const inquiry = {
    id: 'inq_' + Date.now(),
    name,
    contact,
    subject: subject || 'General Inquiry',
    message,
    submittedAt: new Date().toISOString(),
    status: 'Unread'
  };

  try {
    const raw = localStorage.getItem(CONTACT_INQUIRIES_KEY);
    const list = raw ? JSON.parse(raw) : [];
    list.unshift(inquiry);
    localStorage.setItem(CONTACT_INQUIRIES_KEY, JSON.stringify(list));
  } catch (err) {}

  fetch(`${PUBLIC_API_BASE}/public/inquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(inquiry)
  }).catch(() => {});

  const modal = document.getElementById('contactModalBackdrop');
  if (modal) {
    const card = modal.querySelector('.news-modal');
    if (card) {
      card.innerHTML = `
        <button type="button" class="modal-close-btn" onclick="closeContactModal()">✕</button>
        <div style="text-align:center;padding:24px 12px">
          <span class="academy-head-tag" style="background:#dcfce7;color:#16a34a;font-size:11px">INQUIRY DELIVERED</span>
          <h3 style="font-size:22px;color:var(--navy);font-weight:900;margin:8px 0">Thank You, ${escapeHtml(name)}!</h3>
          <p style="font-size:13px;color:var(--text-muted);line-height:1.6;margin-bottom:18px">
            Your message regarding <b>${escapeHtml(inquiry.subject)}</b> has been logged in the Daystar United FC Secretariat Desk. Our team will respond via <b>${escapeHtml(contact)}</b> shortly.
          </p>
          <div style="background:#f8fafc;border:1px solid var(--border);border-radius:8px;padding:12px;font-size:12px;color:var(--navy);margin-bottom:20px;text-align:left">
            <b>Reference ID:</b> <code>${escapeHtml(inquiry.id)}</code><br>
            <b>Summary:</b> ${escapeHtml(message)}
          </div>
          <button type="button" onclick="closeContactModal()" class="hero-btn" style="background:var(--navy);color:#fff;padding:10px 24px">Done ✓</button>
        </div>
      `;
      return;
    }
  }
  closeContactModal();
  showPublicToast(`Thank you, ${name}! Your message has been sent to the Secretariat.`, 'success');
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeStory();
    closeAcademyModal();
    closePlayerModal();
    closeSupporterModal();
    closeContactModal();
    closeDonationModal();
    closeTrialSuccessModal();
    closeBulletinViewModal();
    const nav = document.getElementById('mainNav');
    const toggle = document.getElementById('mobileNavToggle');
    if (nav && nav.classList.contains('open')) {
      nav.classList.remove('open');
      if (toggle) {
        toggle.classList.remove('active');
        toggle.setAttribute('aria-expanded', 'false');
      }
    }
  }
});

/**
 * Mobile Navigation Drawer Toggle & Touch Handling
 */
function initMobileNavigation() {
  const toggle = document.getElementById('mobileNavToggle');
  const nav = document.getElementById('mainNav');
  if (!toggle || !nav) return;

  const closeNav = () => {
    nav.classList.remove('open');
    toggle.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = nav.classList.toggle('open');
    toggle.classList.toggle('active', isOpen);
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  // Close when clicking any nav link or CTA button
  nav.querySelectorAll('.nav-link, .portal-cta, .nav-donate-cta').forEach(link => {
    link.addEventListener('click', closeNav);
  });

  // Close when tapping outside or pressing Escape
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) {
      closeNav();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      closeNav();
    }
  });
}

/**
 * Interactive Public Donation Modal & Payment Channels Engine
 */
function openDonationModal() {
  const data = getPublicContent();
  const don = data.donationAccounts || DEFAULT_PUBLIC_CONTENT.donationAccounts;

  let modalBackdrop = document.getElementById('donationModalBackdrop');
  if (!modalBackdrop) {
    modalBackdrop = document.createElement('div');
    modalBackdrop.id = 'donationModalBackdrop';
    modalBackdrop.className = 'news-modal-backdrop';
    modalBackdrop.onclick = (e) => {
      if (e.target === modalBackdrop) closeDonationModal();
    };
    document.body.appendChild(modalBackdrop);
  }

  const momoHtml = (don.mobileMoney || []).map(m => `
    <div class="pay-channel-card">
      <div style="flex:1;min-width:0">
        <span class="pay-channel-badge ${m.provider && m.provider.toLowerCase().includes('mtn') ? 'mtn' : 'airtel'}">
          ${escapeHtml(m.provider || 'Mobile Money')}
        </span>
        <div class="pay-channel-num">
          <span>${escapeHtml(m.number || m.merchantCode)}</span>
        </div>
        <div style="font-size:12px;color:var(--navy);font-weight:700">
          Account Name: <span style="color:var(--red)">${escapeHtml(m.accountName || 'Daystar United FC')}</span>
        </div>
        ${m.merchantCode ? `<div style="font-size:11px;color:var(--text-muted);margin-top:2px">Merchant / MoMoPay ID: <b>${escapeHtml(m.merchantCode)}</b></div>` : ''}
        ${m.instructions ? `<div style="font-size:11px;color:var(--text-muted);margin-top:3px">${escapeHtml(m.instructions)}</div>` : ''}
      </div>
      <div>
        <button type="button" class="pay-copy-btn" onclick="copyDonationValue('${escapeHtml(m.number || m.merchantCode)}', this)">
          <span>📋 Copy Number</span>
        </button>
      </div>
    </div>
  `).join('') || '<p style="color:var(--text-muted);font-size:12px;text-align:center">No Mobile Money accounts registered yet.</p>';

  const bankHtml = (don.banks || []).map(b => `
    <div class="pay-channel-card">
      <div style="flex:1;min-width:0">
        <span class="pay-channel-badge bank">${escapeHtml(b.bankName || 'Commercial Bank')}</span>
        <div class="pay-channel-num">
          <span>${escapeHtml(b.accountNumber)}</span>
        </div>
        <div style="font-size:12px;color:var(--navy);font-weight:700">
          Account Name: <span style="color:var(--red)">${escapeHtml(b.accountName || 'Daystar United Football Club')}</span>
        </div>
        <div style="font-size:11px;color:var(--text-muted);display:flex;gap:12px;flex-wrap:wrap;margin-top:2px">
          ${b.branch ? `<span>Branch: <b>${escapeHtml(b.branch)}</b></span>` : ''}
          ${b.currency ? `<span>Currency: <b>${escapeHtml(b.currency)}</b></span>` : ''}
          ${b.swift ? `<span>SWIFT: <b>${escapeHtml(b.swift)}</b></span>` : ''}
        </div>
      </div>
      <div>
        <button type="button" class="pay-copy-btn" onclick="copyDonationValue('${escapeHtml(b.accountNumber)}', this)">
          <span>📋 Copy Account #</span>
        </button>
      </div>
    </div>
  `).join('') || '<p style="color:var(--text-muted);font-size:12px;text-align:center">No bank accounts registered yet.</p>';

  modalBackdrop.innerHTML = `
    <div class="donation-modal" role="dialog" aria-labelledby="donationModalHeading" aria-modal="true">
      <button type="button" class="modal-close-btn" onclick="closeDonationModal()" aria-label="Close Donation Details">✕</button>

      <div class="donation-modal-header">
        <div style="display:flex;align-items:center;gap:12px">
          <img src="assets/daystar-logo.png" alt="Daystar Crest" style="width:48px;height:48px;border-radius:50%;border:2px solid var(--gold)" onerror="this.onerror=null;this.src='assets/daystar-crest.svg'">
          <div>
            <span class="academy-head-tag" style="background:#fef3c7;color:#b45309;font-size:9.5px;padding:2px 8px;margin-bottom:2px">OFFICIAL PAYMENT CHANNELS</span>
            <h3 id="donationModalHeading" style="font-size:20px;font-weight:900;color:var(--navy);margin:0">${escapeHtml(don.heading || 'Support Daystar United FC')}</h3>
            <small style="color:var(--text-muted);font-size:11px">Direct Club Account · Oluko Subcounty · Arua City</small>
          </div>
        </div>
        <p style="font-size:12.5px;color:var(--text-muted);margin:12px 0 0;line-height:1.55">
          ${escapeHtml(don.subheading || '')}
        </p>
      </div>

      <!-- Tabs -->
      <div class="donation-tabs">
        <button type="button" class="donation-tab-btn active" id="tabBtnMomo" onclick="switchDonationTab('momo')">
          <span>📱 Mobile Money (${(don.mobileMoney || []).length})</span>
        </button>
        <button type="button" class="donation-tab-btn" id="tabBtnBank" onclick="switchDonationTab('bank')">
          <span>🏦 Bank Wire & Deposit (${(don.banks || []).length})</span>
        </button>
      </div>

      <!-- MoMo Panel -->
      <div id="donationTabMomo" class="donation-tab-panel">
        <div class="donation-cards-grid">
          ${momoHtml}
        </div>
      </div>

      <!-- Bank Panel -->
      <div id="donationTabBank" class="donation-tab-panel" style="display:none">
        <div class="donation-cards-grid">
          ${bankHtml}
        </div>
      </div>

      <!-- Footer Info -->
      <div class="donation-modal-footer">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <span style="font-size:22px">📞</span>
          <div style="flex:1;min-width:0">
            <b style="font-size:12px;color:var(--navy);display:block">Donation Acknowledgement & Treasurer Secretariat</b>
            <small style="font-size:11px;color:var(--text-muted)">
              For official receipting or WhatsApp confirmation: <b>${escapeHtml(don.treasurerName || 'Club Secretariat')}</b> at <a href="tel:${escapeHtml(don.treasurerPhone || '+256772123456')}" style="color:var(--navy);font-weight:700">${escapeHtml(don.treasurerPhone || '+256 772 123 456')}</a>
            </small>
          </div>
        </div>
      </div>

    </div>
  `;

  modalBackdrop.style.display = 'grid';
  document.body.style.overflow = 'hidden';
}

function closeDonationModal() {
  const modalBackdrop = document.getElementById('donationModalBackdrop');
  if (modalBackdrop) modalBackdrop.style.display = 'none';
  document.body.style.overflow = '';
}

function switchDonationTab(tab) {
  const momoPanel = document.getElementById('donationTabMomo');
  const bankPanel = document.getElementById('donationTabBank');
  const momoBtn = document.getElementById('tabBtnMomo');
  const bankBtn = document.getElementById('tabBtnBank');

  if (tab === 'momo') {
    if (momoPanel) momoPanel.style.display = 'block';
    if (bankPanel) bankPanel.style.display = 'none';
    if (momoBtn) momoBtn.classList.add('active');
    if (bankBtn) bankBtn.classList.remove('active');
  } else {
    if (momoPanel) momoPanel.style.display = 'none';
    if (bankPanel) bankPanel.style.display = 'block';
    if (momoBtn) momoBtn.classList.remove('active');
    if (bankBtn) bankBtn.classList.add('active');
  }
}

function copyDonationValue(val, btn) {
  const clean = String(val || '').replace(/\s+/g, '');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(clean);
  } else {
    const input = document.createElement('input');
    input.value = clean;
    document.body.appendChild(input);
    input.select();
    document.execCommand('copy');
    document.body.removeChild(input);
  }

  if (btn) {
    const orig = btn.innerHTML;
    btn.innerHTML = '<span>✓ Copied!</span>';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.innerHTML = orig;
      btn.classList.remove('copied');
    }, 2000);
  }
}

// Synchronize official social channel links across the DOM
function syncSocialLinksAcrossDOM() {
  const data = getPublicContent();
  const ch = data.socialChannels || DEFAULT_PUBLIC_CONTENT.socialChannels;

  // WhatsApp Channel
  document.querySelectorAll('a[data-social="whatsapp-channel"], .social-icon-btn.whatsapp-channel, .social-hub-card.whatsapp-channel').forEach(a => {
    a.href = ch.whatsappChannel.url || ch.whatsappChannel.fallbackJoinUrl;
    a.title = `Follow Official WhatsApp Channel: ${ch.whatsappChannel.name}`;
    const handleEl = a.querySelector('.social-hub-card-handle');
    if (handleEl) handleEl.textContent = ch.whatsappChannel.name;
  });

  // WhatsApp Group
  document.querySelectorAll('a[data-social="whatsapp-group"], .social-icon-btn.whatsapp-group, .social-hub-card.whatsapp-group').forEach(a => {
    a.href = ch.whatsappGroup.url || ch.whatsappGroup.fallbackJoinUrl;
    a.title = `Join WhatsApp Fans Group: ${ch.whatsappGroup.name}`;
    const handleEl = a.querySelector('.social-hub-card-handle');
    if (handleEl) handleEl.textContent = ch.whatsappGroup.name;
  });

  // Facebook Group & Page
  document.querySelectorAll('a[data-social="facebook"], .social-icon-btn.facebook, .social-hub-card.facebook').forEach(a => {
    a.href = ch.facebook.url || ch.facebook.directGroupUrl || 'https://www.facebook.com/share/g/1DiT8HZDSH/';
    a.title = `Facebook Group: ${ch.facebook.name}`;
    const handleEl = a.querySelector('.social-hub-card-handle');
    if (handleEl) handleEl.textContent = ch.facebook.name;
  });

  // YouTube Channel
  document.querySelectorAll('a[data-social="youtube"], .social-icon-btn.youtube, .social-hub-card.youtube').forEach(a => {
    a.href = ch.youtube.url || ch.youtube.searchUrl || 'https://youtube.com/@daystarunitedfcoluko8716?si=MFIQadNdad23oqTX';
    a.title = `YouTube Channel: ${ch.youtube.name}`;
    const handleEl = a.querySelector('.social-hub-card-handle');
    if (handleEl) handleEl.textContent = ch.youtube.name;
  });

  // Twitter / X
  document.querySelectorAll('a[data-social="twitter"], .social-icon-btn.twitter, .social-hub-card.twitter').forEach(a => {
    if (ch.twitter && ch.twitter.url) a.href = ch.twitter.url;
    const handleEl = a.querySelector('.social-hub-card-handle');
    if (handleEl && ch.twitter && ch.twitter.handle) handleEl.textContent = ch.twitter.handle;
  });

  // Instagram
  document.querySelectorAll('a[data-social="instagram"], .social-icon-btn.instagram, .social-hub-card.instagram').forEach(a => {
    if (ch.instagram && ch.instagram.url) a.href = ch.instagram.url;
    const handleEl = a.querySelector('.social-hub-card-handle');
    if (handleEl && ch.instagram && ch.instagram.handle) handleEl.textContent = ch.instagram.handle;
  });

  // TikTok
  document.querySelectorAll('a[data-social="tiktok"], .social-icon-btn.tiktok, .social-hub-card.tiktok').forEach(a => {
    if (ch.tiktok && ch.tiktok.url) a.href = ch.tiktok.url;
    const handleEl = a.querySelector('.social-hub-card-handle');
    if (handleEl && ch.tiktok && ch.tiktok.handle) handleEl.textContent = ch.tiktok.handle;
  });
}

// Render the Front-End Bulletins & Executive Content Section
function renderBulletinsSection(data) {
  const container = document.getElementById('clubBulletinsGrid');
  if (!container) return;

  const bulletins = data.bulletins || DEFAULT_PUBLIC_CONTENT.bulletins;

  if (!bulletins || !bulletins.length) {
    container.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:36px;background:#f8fafc;border-radius:10px;border:1px dashed var(--border)">
        <p style="color:var(--text-muted);font-size:13px;margin:0">Official club announcements and executive updates will appear here.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = bulletins.map(b => {
    let actionBtnHtml = '';
    if (b.actionType === 'supporterModal') {
      actionBtnHtml = `<button type="button" class="bulletin-btn" onclick="openSupporterModal()">${escapeHtml(b.actionText || 'Join Fans Club →')}</button>`;
    } else if (b.actionType === 'contactModal') {
      actionBtnHtml = `<button type="button" class="bulletin-btn" onclick="openContactModal()">${escapeHtml(b.actionText || 'Ground Guidelines →')}</button>`;
    } else if (b.actionType === 'academyLink') {
      actionBtnHtml = `<a href="academy.html" class="bulletin-btn">${escapeHtml(b.actionText || 'Academy Trials →')}</a>`;
    } else if (b.actionUrl) {
      actionBtnHtml = `<a href="${escapeHtml(safeUrl(b.actionUrl, '#'))}" target="_blank" rel="noopener noreferrer" class="bulletin-btn">${escapeHtml(b.actionText || 'Open Link →')}</a>`;
    } else {
      actionBtnHtml = `<button type="button" class="bulletin-btn" onclick="openBulletinViewModal('${b.id}')">${escapeHtml(b.actionText || 'Read Full Notice →')}</button>`;
    }

    let catBadgeClass = 'club';
    if (b.category && b.category.includes('Match')) catBadgeClass = 'match';
    else if (b.category && b.category.includes('Academy')) catBadgeClass = 'community';
    else if (b.category && b.category.includes('Transfer')) catBadgeClass = 'squad';

    return `
      <article class="bulletin-card ${b.pinned ? 'pinned' : ''}" id="bulletin_${b.id}">
        ${b.pinned ? '<div class="bulletin-pin-badge">📌 PINNED EXECUTIVE NOTICE</div>' : ''}
        <div class="bulletin-card-head">
          <span class="category-badge ${catBadgeClass}">${escapeHtml(b.category || 'Executive Statement')}</span>
          <span class="bulletin-date">${escapeHtml(b.date || '')}</span>
        </div>
        <h4 class="bulletin-card-title">${escapeHtml(b.title)}</h4>
        <div class="bulletin-card-author">✍️ Published by: <b>${escapeHtml(b.author || 'Daystar Executive')}</b></div>
        <p class="bulletin-card-summary">${escapeHtml(b.summary)}</p>
        <div class="bulletin-card-foot">
          ${actionBtnHtml}
        </div>
      </article>
    `;
  }).join('');
}

// View Bulletin Modal for Public Supporters
function openBulletinViewModal(id) {
  const data = getPublicContent();
  const b = (data.bulletins || DEFAULT_PUBLIC_CONTENT.bulletins).find(item => item.id === id);
  if (!b) return;

  let modal = document.getElementById('bulletinViewModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'bulletinViewModal';
    modal.className = 'news-modal-backdrop';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="news-modal" style="max-width:620px" role="dialog" aria-modal="true">
      <button type="button" class="modal-close-btn" onclick="closeBulletinViewModal()">✕</button>

      <div style="margin-bottom:16px">
        <span class="category-badge ${b.badgeClass || 'club'}">${escapeHtml(b.category || 'Executive Statement')}</span>
        <span style="font-size:11px;color:var(--text-muted);margin-left:8px">${escapeHtml(b.date || '')}</span>
        <h3 style="font-size:22px;font-weight:900;color:var(--navy);margin:10px 0 6px">${escapeHtml(b.title)}</h3>
        <small style="color:var(--text-muted);display:block">Published by: <b>${escapeHtml(b.author || 'Daystar Executive')}</b> · Alua Playground, Oluko</small>
      </div>

      <div style="border-top:1px solid #e2e8f0;padding-top:16px;font-size:13.5px;color:#334155;line-height:1.7;white-space:pre-line">
        ${escapeHtml(b.summary)}
      </div>

      <div style="margin-top:24px;border-top:1px solid #e2e8f0;padding-top:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <span style="font-size:11px;color:var(--text-muted)">DAYSTAR UNITED FC · NEVER GIVE UP</span>
        <button type="button" onclick="closeBulletinViewModal()" style="background:var(--navy);color:#fff;border:0;border-radius:6px;padding:8px 18px;font-size:12px;font-weight:700;cursor:pointer">Close Notice</button>
      </div>
    </div>
  `;

  modal.style.display = 'grid';
  document.body.style.overflow = 'hidden';
}

function closeBulletinViewModal() {
  const modal = document.getElementById('bulletinViewModal');
  if (modal) modal.style.display = 'none';
  document.body.style.overflow = '';
}

function renderFullLeagueScheduleFromFixtures(fixturesList, noteText) {
  const container = document.getElementById('fullLeagueFixturesContainer');
  if (!container || !Array.isArray(fixturesList) || !fixturesList.length) return;

  const byMd = {};
  fixturesList.forEach(f => {
    const mdRaw = f.matchday || (String(f.comp || '').match(/match\s*day\s*(\d+)/i)?.[1]) || 1;
    const key = Number(mdRaw) || 1;
    if (!byMd[key]) byMd[key] = [];
    byMd[key].push(f);
  });

  const mdHtml = Object.keys(byMd).sort((a, b) => Number(a) - Number(b)).map((md, mdIdx) => {
    const rows = byMd[md];
    const first = rows[0] || {};
    const dateTxt = first.displayDate || first.isoDate || first.date || '';
    return `
      <div style="margin-bottom:18px;border:1px solid var(--border);border-radius:10px;overflow:hidden;background:#fff">
        <div style="background:#071d3b;color:#fff;padding:10px 16px;font-size:12px;font-weight:800;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px">
          <span>MATCH DAY ${escapeHtml(md)}</span>
          <span style="color:var(--gold)">${escapeHtml(dateTxt)}${first.day ? ' · ' + escapeHtml(first.day) : ''}</span>
        </div>
        <div style="overflow-x:auto">
          <table style="width:100%;border-collapse:collapse;font-size:12px">
            <thead>
              <tr style="background:#f8fafc;color:var(--text-muted);text-align:left;border-bottom:1px solid var(--border)">
                <th style="padding:8px 12px;width:54px">S/No</th>
                <th style="padding:8px 12px">Home Team</th>
                <th style="padding:8px 12px;width:64px;text-align:center">Score / Vs</th>
                <th style="padding:8px 12px">Away Team</th>
                <th style="padding:8px 12px">Time</th>
                <th style="padding:8px 12px">Venue</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map((m, i) => {
                const homeName = m.home || m.homeTeam || '';
                const awayName = m.away || m.awayTeam || '';
                const isDs = /daystar/i.test(homeName) || /daystar/i.test(awayName);
                const sno = m.sno || (String(m.comp || '').match(/S\/No\s*(\d+)/i)?.[1]) || (i + 1 + mdIdx * 4);
                const isPlayed = m.status === 'Played' && m.score;
                return `
                  <tr style="border-bottom:1px solid #f1f5f9;${isDs ? 'background:#fff5f5;font-weight:800;color:var(--navy)' : ''}">
                    <td style="padding:8px 12px">${escapeHtml(sno)}.</td>
                    <td style="padding:8px 12px;${/daystar/i.test(homeName) ? 'color:var(--red)' : ''}">${escapeHtml(homeName)}</td>
                    <td style="padding:8px 12px;text-align:center;color:${isPlayed ? 'var(--red);font-weight:900' : 'var(--text-muted)'}">${escapeHtml(isPlayed ? m.score : 'Vs')}</td>
                    <td style="padding:8px 12px;${/daystar/i.test(awayName) ? 'color:var(--red)' : ''}">${escapeHtml(awayName)}</td>
                    <td style="padding:8px 12px">${escapeHtml(m.time || '4:00PM')}</td>
                    <td style="padding:8px 12px">${escapeHtml(m.venue || '')}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }).join('');

  const clubsSet = new Set();
  fixturesList.forEach(f => {
    const h = (f.home || f.homeTeam || '').trim();
    const a = (f.away || f.awayTeam || '').trim();
    if (h) clubsSet.add(h.toLowerCase());
    if (a) clubsSet.add(a.toLowerCase());
  });

  container.innerHTML = `
    <div style="margin-top:36px">
      <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px;margin-bottom:16px;border-bottom:2px solid var(--navy);padding-bottom:10px">
        <div>
          <span class="academy-head-tag">OFFICIAL ADFA FIXTURE SHEET · 2026–2027</span>
          <h3 style="font-size:19px;font-weight:900;color:var(--navy);margin:4px 0 2px">Complete Arua City Zone 5th Division Schedule (${fixturesList.length} Fixtures)</h3>
          <p style="font-size:12px;color:var(--text-muted);margin:0">${clubsSet.size || 9} Participating Clubs · Match Days 1–${Object.keys(byMd).length} · ${escapeHtml(noteText || 'Synchronized with Management Portal')}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <a href="data/official-fixtures-2026-2027.html" class="hero-btn" style="padding:8px 13px;font-size:11px">📄 Printable Official Sheet</a>
          <a href="data/season-2026-2027-fixtures.csv" download class="hero-btn" style="background:#0f766e;padding:8px 13px;font-size:11px">⬇ CSV</a>
          <button type="button" onclick="downloadDaystarCalendarIcs()" class="hero-btn" style="background:var(--navy);padding:8px 13px;font-size:11px;border:none;cursor:pointer">📅 Calendar (.ics)</button>
        </div>
      </div>
      ${mdHtml}
      <div style="background:#f8fafc;border:1px solid var(--border);border-radius:8px;padding:14px 16px;font-size:12px;color:var(--navy);display:flex;flex-wrap:wrap;gap:16px;justify-content:space-between">
        <span><b>Competitions Chairperson:</b> Atibuni Denis aka Diago (0394843591)</span>
        <span><b>DFA Chairperson:</b> Apangu Rashid (0785560486)</span>
        <span><b>Vice Chairperson:</b> Moses Buatre (0786777090)</span>
      </div>
    </div>
  `;
}

function renderFullLeagueSchedule() {
  const container = document.getElementById('fullLeagueFixturesContainer');
  if (!container) return;

  const data = getPublicContent();
  const cmsFixtures = Array.isArray(data.fixtures) ? data.fixtures : [];
  if (cmsFixtures.length >= 12) {
    renderFullLeagueScheduleFromFixtures(cmsFixtures, 'Live schedule updated from Portal CMS & PDF Importer');
    return;
  }

  fetch('data/season-2026-2027-fixtures.json')
    .then(r => (r.ok ? r.json() : Promise.reject(new Error('Failed to load schedule'))))
    .then(schedule => {
      const fixtures = Array.isArray(schedule.fixtures) ? schedule.fixtures : [];
      if (!fixtures.length) return;
      renderFullLeagueScheduleFromFixtures(fixtures, schedule.note || 'Fixtures are subject to changes');
    })
    .catch(() => {});
}

function getBrandIdentity() {
  const fallback = {
    clubName: 'DAYSTAR UNITED FC',
    shortName: 'Daystar United FC',
    seoTitle: 'Daystar United FC',
    seoDescription: 'Official website of Daystar United FC in Oluko Subcounty, Ayivu East, Arua City, Uganda. Fixtures, standings, squad and youth academy.',
    seoKeywords: 'Daystar United FC, Daystar FC, Arua City football, West Nile Regional League, Oluko, Ayivu East',
    motto: 'NEVER GIVE UP'
  };
  try {
    const content = getPublicContent();
    if (content && content.brandIdentity) {
      return { ...fallback, ...content.brandIdentity };
    }
    const rawDb = localStorage.getItem(LOCAL_PORTAL_DB_KEY);
    if (rawDb) {
      const parsedDb = JSON.parse(rawDb);
      if (parsedDb && parsedDb.profile) {
        return {
          ...fallback,
          clubName: parsedDb.profile.clubName || fallback.clubName,
          shortName: parsedDb.profile.shortName || parsedDb.profile.clubName || fallback.shortName,
          seoTitle: parsedDb.profile.seoTitle || parsedDb.profile.shortName || fallback.seoTitle,
          seoDescription: parsedDb.profile.seoDescription || fallback.seoDescription,
          seoKeywords: parsedDb.profile.seoKeywords || fallback.seoKeywords,
          motto: parsedDb.profile.motto || fallback.motto
        };
      }
    }
  } catch (e) {}
  return fallback;
}

function setMetaContent(selector, content) {
  if (!content) return;
  const el = document.querySelector(selector);
  if (el) el.setAttribute('content', content);
}

function syncClubBrandingAcrossDOM(overrideBrand = null) {
  const b = overrideBrand ? { ...getBrandIdentity(), ...overrideBrand } : getBrandIdentity();
  const displayName = (b.clubName || 'DAYSTAR UNITED FC').trim();
  const shortName = (b.shortName || displayName).trim();
  const seoTitle = (b.seoTitle || shortName).trim();
  const motto = (b.motto || 'NEVER GIVE UP').trim();

  // Header & Footer Brand Text
  const brandH1 = document.querySelector('.brand-text h1');
  if (brandH1) brandH1.textContent = displayName;

  const brandSub = document.querySelector('.brand-text p');
  if (brandSub) brandSub.textContent = `COMMUNITY-BASED ORGANISATION · ${motto} · ARUA CITY`;

  const footerBrand = document.querySelector('.site-footer .footer-col:first-child h4');
  if (footerBrand) footerBrand.textContent = displayName;

  const footerBottomFirst = document.querySelector('.footer-bottom > div:first-child');
  if (footerBottomFirst) footerBottomFirst.innerHTML = `&copy; ${new Date().getFullYear()} ${escapeHtml(shortName)} (CBO). All Rights Reserved.`;

  // Concise Search & AI Title + Meta Tags
  const path = (window.location.pathname || '').toLowerCase();
  let pagePrefix = '';
  if (path.includes('news.html')) pagePrefix = 'News';
  else if (path.includes('fixtures.html')) pagePrefix = 'Fixtures';
  else if (path.includes('standings.html')) pagePrefix = 'Standings';
  else if (path.includes('squad.html')) pagePrefix = 'Squad';
  else if (path.includes('academy.html')) pagePrefix = 'Academy';
  else if (path.includes('404.html')) pagePrefix = 'Page Not Found';

  const resolvedTitle = pagePrefix ? `${pagePrefix} | ${shortName}` : seoTitle;
  document.title = resolvedTitle;

  setMetaContent('meta[name="application-name"]', shortName);
  setMetaContent('meta[property="og:site_name"]', shortName);
  setMetaContent('meta[property="og:title"]', resolvedTitle);
  setMetaContent('meta[name="twitter:title"]', resolvedTitle);
  if (b.seoDescription) {
    setMetaContent('meta[name="description"]', b.seoDescription);
    setMetaContent('meta[property="og:description"]', b.seoDescription);
    setMetaContent('meta[name="twitter:description"]', b.seoDescription);
  }
  if (b.seoKeywords) {
    setMetaContent('meta[name="keywords"]', b.seoKeywords);
  }

  // Update JSON-LD Structured Data for AI & Search Crawlers
  document.querySelectorAll('script[type="application/ld+json"]').forEach(script => {
    try {
      const json = JSON.parse(script.textContent || '{}');
      if (json['@type'] === 'WebSite') {
        json.name = shortName;
        json.alternateName = Array.from(new Set([displayName, shortName].filter(Boolean)));
        script.textContent = JSON.stringify(json, null, 2);
      } else if (json['@type'] === 'SportsTeam') {
        json.name = shortName;
        json.slogan = motto;
        if (b.seoDescription) json.description = b.seoDescription;
        json.alternateName = Array.from(new Set([displayName, shortName, ...(json.alternateName || [])].filter(Boolean)));
        script.textContent = JSON.stringify(json, null, 2);
      } else if (json.publisher && json.publisher['@type'] === 'SportsTeam') {
        json.publisher.name = shortName;
        script.textContent = JSON.stringify(json, null, 2);
      } else if (json.parentOrganization && json.parentOrganization['@type'] === 'SportsTeam') {
        json.parentOrganization.name = shortName;
        script.textContent = JSON.stringify(json, null, 2);
      }
    } catch (e) {}
  });
}

function mapApiArticleToPublicStory(a) {
  const category = a?.category || 'Match Report';
  let badgeClass = 'match';
  if (category.includes('Announcement') || category.includes('Club')) badgeClass = 'club';
  else if (category.includes('Community') || category.includes('Youth')) badgeClass = 'community';
  else if (category.includes('Squad')) badgeClass = 'squad';
  const rawBody = String(a?.content || a?.excerpt || '').trim();
  return {
    id: String(a.id),
    isHero: !!a.is_hero,
    tag: a.is_hero ? `FEATURED STORY · ${String(category).toUpperCase()}` : String(category).toUpperCase(),
    badgeClass,
    category,
    date: a.published_date || (a.created_at ? String(a.created_at).slice(0, 10) : ''),
    author: a.author || 'Daystar Media Team',
    location: a.location || 'Alua Primary School Playground, Oluko',
    title: a.title || '',
    image: normalizeStoryImageUrl(a.image_url, DEFAULT_HERO_IMAGE),
    excerpt: a.excerpt || '',
    paragraphs: rawBody.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
  };
}

function fetchPublicProfileFromApi() {
  if (!window.location.protocol.startsWith('http')) return;
  fetch(`${PUBLIC_API_BASE}/public/profile`, { cache: 'no-store', signal: AbortSignal.timeout(5000) })
    .then(r => (r.ok ? r.json() : null))
    .then(prof => {
      if (!prof || typeof prof !== 'object') return;
      const mapped = {
        clubName: prof.club_name || 'DAYSTAR UNITED FC',
        shortName: prof.short_name || prof.club_name || 'Daystar United FC',
        seoTitle: prof.seo_title || prof.short_name || prof.club_name || 'Daystar United FC',
        seoDescription: prof.seo_description || '',
        seoKeywords: prof.seo_keywords || '',
        motto: prof.motto || 'NEVER GIVE UP'
      };
      try {
        const current = getPublicContent();
        current.brandIdentity = { ...(current.brandIdentity || {}), ...mapped };
        localStorage.setItem(PUBLIC_CONTENT_KEY, JSON.stringify(current));
      } catch (e) {}
      syncClubBrandingAcrossDOM(mapped);
    })
    .catch(() => {});
}

function fetchPublicArticlesFromApi() {
  if (!window.location.protocol.startsWith('http')) return;
  fetch(`${PUBLIC_API_BASE}/public/articles`, { cache: 'no-store', signal: AbortSignal.timeout(5000) })
    .then(r => (r.ok ? r.json() : null))
    .then(rows => {
      if (!Array.isArray(rows)) return;

      // Preserve this browser's existing content before server synchronisation.
      try {
        const existingRaw = localStorage.getItem(PUBLIC_CONTENT_KEY);
        const backupKey = `${PUBLIC_CONTENT_KEY}_legacy_backup_v1`;
        if (existingRaw && !localStorage.getItem(backupKey)) {
          localStorage.setItem(backupKey, existingRaw);
        }
      } catch (backupError) {}

      const mapped = rows.map(mapApiArticleToPublicStory);
      if (!mapped.some(s => s.isHero) && mapped.length) {
        mapped[0].isHero = true;
      }
      apiStoriesCache = mapped;
      apiStoriesLoaded = true;
      try {
        const current = getPublicContent();
        current.stories = mapped;
        localStorage.setItem(PUBLIC_CONTENT_KEY, JSON.stringify(current));
      } catch (e) {}
      refreshPublicViewFromStorage();
    })
    .catch(() => {});
}

function fetchPublicPlayersFromApi() {
  if (!window.location.protocol.startsWith('http')) return;
  fetch(`${PUBLIC_API_BASE}/public/players`, { cache: 'no-store', signal: AbortSignal.timeout(5000) })
    .then(r => (r.ok ? r.json() : null))
    .then(rows => {
      if (!Array.isArray(rows) || !rows.length) return;
      const mapped = rows.map(r => ({
        ...r,
        id: r.id != null ? String(r.id) : '',
        fullName: r.full_name ?? r.fullName ?? '',
        playerId: r.player_id ?? r.playerId ?? '',
        roleTitle: r.role_title ?? r.roleTitle ?? '',
        preferredFoot: r.preferred_foot ?? r.preferredFoot ?? '',
        previousClubs: r.previous_clubs ?? r.previousClubs ?? '',
        cleanSheets: r.clean_sheets ?? r.cleanSheets ?? 0,
        minutesPlayed: r.minutes_played ?? r.minutesPlayed ?? 0,
        photo: r.photo ?? ''
      }));
      apiPlayersCache = mapped;
      try {
        const raw = localStorage.getItem(LOCAL_PORTAL_DB_KEY);
        const existing = raw ? JSON.parse(raw) : {};
        existing.players = mapped;
        localStorage.setItem(LOCAL_PORTAL_DB_KEY, JSON.stringify(existing));
      } catch (e) {}
      if (document.getElementById('squadFullRosterContainer')) renderSquadPage();
    })
    .catch(() => {});
}

function fetchPublicMatchesFromApi() {
  if (!window.location.protocol.startsWith('http')) return;
  fetch(`${PUBLIC_API_BASE}/public/matches`, { cache: 'no-store', signal: AbortSignal.timeout(5000) })
    .then(r => (r.ok ? r.json() : null))
    .then(rows => {
      if (!Array.isArray(rows) || !rows.length) return;
      const clubName = getPublicContent()?.brandIdentity?.shortName || 'Daystar United FC';
      const mapped = rows.map(m => {
        const isHome = m.home_away !== 'Away';
        const isPlayed = m.status === 'Played' && m.daystar_goals != null && m.opponent_goals != null;
        const dGoals = isHome ? m.daystar_goals : m.opponent_goals;
        const oGoals = isHome ? m.opponent_goals : m.daystar_goals;
        return {
          id: 'api_m_' + m.id,
          teamGroup: 'men',
          isoDate: m.date ? String(m.date).slice(0, 10) : '',
          time: '16:00',
          date: m.date ? String(m.date).slice(0, 10) : '',
          comp: m.competition || 'League Match',
          homeTeam: isHome ? clubName : (m.opponent || 'Opponent'),
          awayTeam: isHome ? (m.opponent || 'Opponent') : clubName,
          venue: m.venue || (isHome ? 'Alua Primary School Playground' : 'Away'),
          score: isPlayed ? `${dGoals} - ${oGoals}` : '',
          status: isPlayed ? 'Played' : (m.status || 'Upcoming')
        };
      });
      apiMatchesCache = mapped;
      if (document.getElementById('fixturesListContainer')) {
        renderFixturesPage();
        renderFullLeagueSchedule();
      }
    })
    .catch(() => {});
}

// Live re-render helper across tabs when Portal CMS / PDF Importer updates localStorage
function refreshPublicViewFromStorage() {
  syncClubBrandingAcrossDOM();
  syncSocialLinksAcrossDOM();
  if (document.getElementById('homeHeroBanner')) renderHomePage();
  if (document.getElementById('newsHeroBanner')) renderNewsPage();
  if (document.getElementById('fixturesListContainer')) {
    renderFixturesPage();
    renderFullLeagueSchedule();
  }
  if (document.querySelector('#fullStandingsTable')) renderStandingsPage();
  if (document.getElementById('squadFullRosterContainer')) renderSquadPage();
  if (document.getElementById('academyPageContent')) renderAcademyPage();
}

window.addEventListener('storage', (e) => {
  if (!e || e.key === PUBLIC_CONTENT_KEY) {
    refreshPublicViewFromStorage();
  }
});

// Auto-detect page and initialize
document.addEventListener('DOMContentLoaded', () => {
  initMobileNavigation();
  fetchPublicProfileFromApi();
  fetchPublicArticlesFromApi();
  fetchPublicPlayersFromApi();
  fetchPublicMatchesFromApi();
  refreshPublicViewFromStorage();

  // Open shared story if deep-linked via #story=<id>
  if (window.location.hash && window.location.hash.startsWith('#story=')) {
    const storyId = decodeURIComponent(window.location.hash.slice('#story='.length));
    if (storyId) openStory(storyId);
  }

  // Register offline-first PWA Service Worker
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(registration => registration.update()).catch(() => {});
  }
});
