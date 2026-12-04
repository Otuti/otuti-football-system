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
  if (/^(https?:\/\/|\/|\.\/|assets\/|data:image\/(png|jpeg|jpg|gif|webp|svg\+xml);base64,)/i.test(trimmed)) {
    return trimmed;
  }
  return fallback;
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
      image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=1200&auto=format&fit=crop',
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
    { id: 'fix_1', date: '08/12/2026 · 4:00 PM', homeTeam: 'DAYSTAR UNITED', awayTeam: 'MVARA BOYS', venue: 'ALUA P/S (Home)', comp: 'ADFA 5th Division · Match Day 1 (S/No 2)', status: 'Upcoming' },
    { id: 'fix_2', date: '11/12/2026 · 4:00 PM', homeTeam: 'CLOUD 9', awayTeam: 'DAYSTAR UNITED', venue: 'ARUA P/S (Away)', comp: 'ADFA 5th Division · Match Day 2 (S/No 7)', status: 'Upcoming' },
    { id: 'fix_3', date: '15/12/2026 · 4:00 PM', homeTeam: 'DAYSTAR UNITED', awayTeam: 'ABI-ZARDI FC', venue: 'ALUA P/S (Home)', comp: 'ADFA 5th Division · Match Day 3 (S/No 12)', status: 'Upcoming' },
    { id: 'fix_4', date: '18/12/2026 · 4:00 PM', homeTeam: 'TANGANYIKA FC', awayTeam: 'DAYSTAR UNITED', venue: 'BARIFA (Away)', comp: 'ADFA 5th Division · Match Day 4 (S/No 16)', status: 'Upcoming' },
    { id: 'fix_5', date: '22/12/2026 · 4:00 PM', homeTeam: 'DAYSTAR UNITED', awayTeam: 'EDIOFE FC', venue: 'ALUA P/S (Home)', comp: 'ADFA 5th Division · Match Day 5 (S/No 19)', status: 'Upcoming' },
    { id: 'fix_6', date: '05/01/2027 · 4:00 PM', homeTeam: 'NYAYIA FC', awayTeam: 'DAYSTAR UNITED', venue: 'JIAKO P/S (Away)', comp: 'ADFA 5th Division · Match Day 6 (S/No 22)', status: 'Upcoming' },
    { id: 'fix_7', date: '08/01/2027 · 4:00 PM', homeTeam: 'DAYSTAR UNITED', awayTeam: 'ELITE SOCCER', venue: 'ALUA P/S (Home)', comp: 'ADFA 5th Division · Match Day 7 (S/No 25)', status: 'Upcoming' },
    { id: 'fix_8', date: '15/01/2027 · 4:00 PM', homeTeam: 'OMBACI SC', awayTeam: 'DAYSTAR UNITED', venue: 'ALIBA P/S (Away)', comp: 'ADFA 5th Division · Match Day 9 (S/No 33)', status: 'Upcoming' }
  ],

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

function getPublicContent() {
  try {
    const raw = localStorage.getItem(PUBLIC_CONTENT_KEY);
    if (!raw) {
      localStorage.setItem(PUBLIC_CONTENT_KEY, JSON.stringify(DEFAULT_PUBLIC_CONTENT));
      return DEFAULT_PUBLIC_CONTENT;
    }
    const parsed = JSON.parse(raw);
    return {
      stories: parsed.stories && parsed.stories.length ? parsed.stories : DEFAULT_PUBLIC_CONTENT.stories,
      matchCenter: parsed.matchCenter || DEFAULT_PUBLIC_CONTENT.matchCenter,
      latestResult: parsed.latestResult || DEFAULT_PUBLIC_CONTENT.latestResult,
      fixtures: parsed.fixtures || DEFAULT_PUBLIC_CONTENT.fixtures,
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
    const heroImg = safeUrl(heroStory.image, 'assets/daystar-crest.svg');
    heroEl.style.background = `linear-gradient(180deg, rgba(7, 29, 59, 0.4) 0%, rgba(4, 18, 38, 0.95) 100%), url('${heroImg}') center/cover no-repeat`;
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
        <div style="display:flex;gap:10px;flex-wrap:wrap">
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
        <img src="${safeUrl(story.image, 'assets/daystar-crest.svg')}" alt="${escapeHtml(story.title)}" class="news-card-img" loading="lazy" onerror="this.onerror=null;this.src='assets/daystar-crest.svg'">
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
    const heroImg = safeUrl(heroStory.image, 'assets/daystar-crest.svg');
    newsHero.style.background = `linear-gradient(180deg, rgba(7, 29, 59, 0.4) 0%, rgba(4, 18, 38, 0.95) 100%), url('${heroImg}') center/cover no-repeat`;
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
        <button type="button" class="hero-btn" onclick="openStory('${escapeHtml(heroStory.id)}')">
          <span>Read Full Story</span>
          <span>→</span>
        </button>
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
          <img src="${safeUrl(story.image, 'assets/daystar-crest.svg')}" alt="${escapeHtml(story.title)}" class="news-card-img" loading="lazy" onerror="this.onerror=null;this.src='assets/daystar-crest.svg'">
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
 * 3. Dedicated Fixtures & Results Page (fixtures.html)
 */
let currentFixtureFilter = 'all';

function renderFixturesPage() {
  const data = getPublicContent();
  const listEl = document.getElementById('fixturesListContainer');
  if (!listEl) return;

  const fixtures = data.fixtures || [];
  const upcoming = fixtures.filter(f => f.status === 'Upcoming');
  const played = fixtures.filter(f => f.status === 'Played');

  let filteredUpcoming = upcoming;
  let filteredPlayed = played;

  if (currentFixtureFilter === 'upcoming') {
    filteredPlayed = [];
  } else if (currentFixtureFilter === 'results') {
    filteredUpcoming = [];
  }

  listEl.innerHTML = `
    <!-- Interactive Fixture Filter Tabs -->
    <div class="fixture-filter-tabs">
      <button type="button" class="fixture-tab-btn ${currentFixtureFilter === 'all' ? 'active' : ''}" onclick="setFixtureFilter('all')">
        ⚽ All Matches (${fixtures.length})
      </button>
      <button type="button" class="fixture-tab-btn ${currentFixtureFilter === 'upcoming' ? 'active' : ''}" onclick="setFixtureFilter('upcoming')">
        📅 Upcoming Fixtures (${upcoming.length})
      </button>
      <button type="button" class="fixture-tab-btn ${currentFixtureFilter === 'results' ? 'active' : ''}" onclick="setFixtureFilter('results')">
        🏁 Results & Scores (${played.length})
      </button>
    </div>

    ${filteredUpcoming.length ? `
      <h3 style="font-size:18px;font-weight:900;color:var(--navy);margin:20px 0 14px;border-bottom:2px solid var(--red);padding-bottom:6px">
        📅 Daystar United FC — 2026/2027 Official Fixtures (ADFA Arua City Zone 5th Division)
      </h3>
      ${filteredUpcoming.map(f => {
        const isDaystarHome = String(f.homeTeam || '').toUpperCase().includes('DAYSTAR');
        const isDaystarAway = String(f.awayTeam || '').toUpperCase().includes('DAYSTAR');
        return `
        <div class="fixture-row-card">
          <div class="fixture-date-box">
            <b>${escapeHtml(f.date)}</b>
            <span>${escapeHtml(f.comp)}</span>
          </div>
          <div class="fixture-teams-box">
            <span style="${isDaystarHome ? 'font-weight:900;color:var(--navy)' : ''}">${escapeHtml(f.homeTeam)}</span>
            <span style="background:var(--red);color:#fff;font-size:10px;padding:3px 8px;border-radius:4px">VS</span>
            <span style="${isDaystarAway ? 'font-weight:900;color:var(--navy)' : ''}">${escapeHtml(f.awayTeam)}</span>
          </div>
          <div class="fixture-venue-box">
            <b>📍 ${escapeHtml(f.venue)}</b>
            <div style="font-size:10.5px;color:var(--text-muted);margin-top:2px">Official Kickoff · 4:00 PM EAT</div>
          </div>
        </div>
      `;
      }).join('')}
    ` : ''}

    ${filteredPlayed.length ? `
      <h3 style="font-size:18px;font-weight:900;color:var(--navy);margin:32px 0 14px;border-bottom:2px solid var(--navy);padding-bottom:6px">
        🏁 Recent Match Results & Scorecards
      </h3>
      ${filteredPlayed.map(f => `
        <div class="fixture-row-card">
          <div class="fixture-date-box">
            <b>${escapeHtml(f.date)}</b>
            <span style="color:var(--gold);font-weight:700">FULL TIME</span>
          </div>
          <div class="fixture-teams-box">
            <span style="${f.homeTeam.includes('Daystar') ? 'color:var(--red);font-weight:900' : ''}">${escapeHtml(f.homeTeam)}</span>
            <span class="score-pill">${escapeHtml(f.score)}</span>
            <span style="${f.awayTeam.includes('Daystar') ? 'color:var(--red);font-weight:900' : ''}">${escapeHtml(f.awayTeam)}</span>
          </div>
          <div class="fixture-venue-box">
            <b>${escapeHtml(f.scorers || 'Match Completed')}</b>
            <div>${escapeHtml(f.venue)}</div>
          </div>
        </div>
      `).join('')}
    ` : ''}
  `;

  renderSharedWidgets(data);
}

function setFixtureFilter(filter) {
  currentFixtureFilter = filter;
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

/**
 * 5. Dedicated First Team Squad Page (squad.html)
 */
function renderSquadPage() {
  const data = getPublicContent();
  const squadMount = document.getElementById('squadFullRosterContainer');
  if (!squadMount) return;

  const sq = data.squad || {};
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
    const grads = allPlayers.filter(p => (p.role || '').toLowerCase().includes('academy') || PLAYER_BIOS[p.name]?.academyGrad).length;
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
        ${list.map(p => `
          <div class="player-full-card" onclick="openPlayerModal('${escapeHtml(p.name)}')" title="Click to view full player profile & stats">
            <div class="player-avatar" style="${p.bg ? `background:${p.bg};` : ''}${p.color ? `color:${p.color};` : ''}">
              ${escapeHtml(p.initials || 'DF')}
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
        `).join('')}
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
      ${(sq.technicalStaff || []).map(st => `
        <div class="squad-card" style="text-align:left;padding:16px;cursor:pointer" onclick="openStaffModal('${escapeHtml(st.name)}')" title="View profile">
          <b style="font-size:14px;color:var(--navy)">${escapeHtml(st.name)}</b>
          <span style="font-size:11px;color:var(--red);font-weight:700">${escapeHtml(st.role)}</span>
          <p style="font-size:11px;color:var(--text-muted);margin-top:6px">Daystar United FC Technical Staff · Ayivu East Base</p>
          <span style="font-size:10.5px;color:var(--red);font-weight:700;margin-top:6px;display:inline-block">View Profile →</span>
        </div>
      `).join('')}
    </div>
  `;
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
  if (mc) {
    const badgeEl = document.getElementById('nextMatchBadge');
    if (badgeEl) badgeEl.textContent = mc.badge || 'MATCHDAY 15';

    const compEl = document.querySelector('.next-match-comp');
    if (compEl) compEl.textContent = mc.competition || 'West Nile Regional League';

    const homeB = document.querySelector('.teams-clash .team-side:first-child b');
    if (homeB) homeB.textContent = mc.homeTeam || 'Daystar United';

    const awayB = document.querySelector('.teams-clash .team-side:last-child b');
    if (awayB) awayB.textContent = mc.awayTeam || 'Arua Hill Youth';

    const awayAvatar = document.querySelector('.teams-clash .team-side:last-child div');
    if (awayAvatar) awayAvatar.textContent = mc.awayAbbr || 'AHY';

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
    const awayAbbr = String(lr.awayTeam || 'OPP')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w[0])
      .join('')
      .toUpperCase() || 'OPP';
    lrMount.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:4px 0 8px;border-bottom:1px solid var(--border)">
        <div style="display:flex;align-items:center;gap:8px">
          <img src="assets/daystar-logo.png" alt="Daystar FC" style="width:26px;height:26px;border-radius:50%" onerror="this.src='assets/daystar-crest.svg'">
          <b style="font-size:12px;color:var(--navy)">${escapeHtml(lr.homeTeam || 'Daystar United FC')}</b>
        </div>
        <b style="font-size:16px;color:var(--red)">${escapeHtml(lr.homeScore ?? '0')}</b>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0 6px">
        <div style="display:flex;align-items:center;gap:8px">
          <div style="width:26px;height:26px;border-radius:50%;background:#e2e8f0;display:grid;place-items:center;font-size:9px;font-weight:800;color:var(--navy)">${escapeHtml(awayAbbr)}</div>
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
  const safeStoryImg = safeUrl(story.image, 'assets/daystar-crest.svg');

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

function openPlayerModal(playerName) {
  const p = PLAYER_BIOS[playerName] || {
    name: playerName,
    number: 'DFC',
    role: 'First Team Player',
    initials: playerName.split(' ').map(n=>n[0]).join('').slice(0,2),
    age: 23,
    nationality: 'Ugandan',
    birthplace: 'West Nile Region, Uganda',
    height: '180 cm',
    foot: 'Right',
    appearances: 10,
    goals: 2,
    assists: 2,
    cleanSheets: 0,
    bio: 'Dedicated senior player of Daystar United Football Club competing in the West Nile Regional League. Plays with heart, passion, and pride for the Oluko community.'
  };

  let modal = document.getElementById('playerModalBackdrop');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'playerModalBackdrop';
    modal.className = 'news-modal-backdrop';
    modal.onclick = (e) => { if (e.target === modal) closePlayerModal(); };
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="player-modal-card" role="dialog" aria-modal="true">
      <button type="button" class="modal-close-btn" onclick="closePlayerModal()">✕</button>

      <div class="player-hero-header">
        <div class="player-avatar-large">
          ${escapeHtml(p.initials || 'DF')}
        </div>
        <div class="player-hero-info">
          <span class="jersey-big"># ${escapeHtml(p.number)} · SQUAD NUMBER</span>
          <h3>${escapeHtml(p.name)}</h3>
          <p>⚽ ${escapeHtml(p.role)}</p>
          <div style="font-size:11px;color:var(--gold);margin-top:4px">
            🇺🇬 ${escapeHtml(p.nationality)} · ${p.academyGrad ? '🌱 Academy Graduate' : '⭐ Senior First Team'}
          </div>
        </div>
      </div>

      <div class="player-stats-strip">
        <div class="player-stat-col">
          <small>Appearances</small>
          <b>${p.appearances || 0}</b>
        </div>
        <div class="player-stat-col">
          <small>Goals</small>
          <b style="color:var(--red)">${p.goals !== undefined ? p.goals : '—'}</b>
        </div>
        <div class="player-stat-col">
          <small>Assists</small>
          <b>${p.assists !== undefined ? p.assists : '—'}</b>
        </div>
        <div class="player-stat-col">
          <small>Clean Sheets</small>
          <b style="color:#16a34a">${p.cleanSheets !== undefined ? p.cleanSheets : '—'}</b>
        </div>
      </div>

      <div class="player-bio-body">
        <div class="player-data-grid">
          <div class="player-data-row">
            <span>AGE / DATE OF BIRTH</span>
            <strong>${p.age || '—'} Yrs (${p.dob || 'Uganda'})</strong>
          </div>
          <div class="player-data-row">
            <span>BIRTHPLACE / HOMETOWN</span>
            <strong>${escapeHtml(p.birthplace || 'Arua City')}</strong>
          </div>
          <div class="player-data-row">
            <span>HEIGHT / PREFERRED FOOT</span>
            <strong>${p.height || '180 cm'} · ${p.foot || 'Right'} Foot</strong>
          </div>
          <div class="player-data-row">
            <span>HOME STADIUM / GROUND</span>
            <strong>Alua Primary Playground</strong>
          </div>
        </div>

        <div style="border-top:1px solid var(--border);padding-top:14px">
          <span style="font-size:11px;font-weight:800;color:var(--navy);text-transform:uppercase;letter-spacing:0.5px">Player Biography & Background</span>
          <p class="player-bio-text">${escapeHtml(p.bio)}</p>
        </div>

        <div style="margin-top:18px;display:flex;gap:10px;justify-content:space-between;align-items:center;flex-wrap:wrap">
          <small style="font-size:11px;color:var(--text-muted)">Motto: <b>"NEVER GIVE UP"</b> · Daystar United FC</small>
          <button type="button" class="hero-btn" onclick="openDonationModal()" style="padding:8px 16px;font-size:11.5px">
            💛 Support Daystar FC
          </button>
        </div>
      </div>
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

  modal.innerHTML = `
    <div class="player-modal-card" style="max-width:550px" role="dialog" aria-modal="true">
      <button type="button" class="modal-close-btn" onclick="closePlayerModal()">✕</button>

      <div class="player-hero-header">
        <div class="player-avatar-large" style="background:#fee2e2;color:var(--red)">
          👔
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

  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = nav.classList.toggle('open');
    toggle.classList.toggle('active', isOpen);
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  // Close when clicking any nav link
  nav.querySelectorAll('.nav-link, .portal-cta').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Close when tapping outside
  document.addEventListener('click', (e) => {
    if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) {
      nav.classList.remove('open');
      toggle.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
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

function renderFullLeagueSchedule() {
  const container = document.getElementById('fullLeagueFixturesContainer');
  if (!container) return;

  fetch('data/season-2026-2027-fixtures.json')
    .then(r => (r.ok ? r.json() : Promise.reject(new Error('Failed to load schedule'))))
    .then(schedule => {
      const fixtures = Array.isArray(schedule.fixtures) ? schedule.fixtures : [];
      if (!fixtures.length) return;

      const byMd = {};
      fixtures.forEach(f => {
        const key = f.matchday || 1;
        if (!byMd[key]) byMd[key] = [];
        byMd[key].push(f);
      });

      const mdHtml = Object.keys(byMd).sort((a, b) => Number(a) - Number(b)).map(md => {
        const rows = byMd[md];
        const first = rows[0] || {};
        return `
          <div style="margin-bottom:18px;border:1px solid var(--border);border-radius:10px;overflow:hidden;background:#fff">
            <div style="background:#071d3b;color:#fff;padding:10px 16px;font-size:12px;font-weight:800;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px">
              <span>MATCH DAY ${escapeHtml(md)}</span>
              <span style="color:var(--gold)">${escapeHtml(first.displayDate || '')}${first.day ? ' · ' + escapeHtml(first.day) : ''}</span>
            </div>
            <div style="overflow-x:auto">
              <table style="width:100%;border-collapse:collapse;font-size:12px">
                <thead>
                  <tr style="background:#f8fafc;color:var(--text-muted);text-align:left;border-bottom:1px solid var(--border)">
                    <th style="padding:8px 12px;width:54px">S/No</th>
                    <th style="padding:8px 12px">Home Team</th>
                    <th style="padding:8px 12px;width:44px;text-align:center">Vs</th>
                    <th style="padding:8px 12px">Away Team</th>
                    <th style="padding:8px 12px">Time</th>
                    <th style="padding:8px 12px">Venue</th>
                  </tr>
                </thead>
                <tbody>
                  ${rows.map(m => {
                    const isDs = String(m.home || '').includes('DAYSTAR') || String(m.away || '').includes('DAYSTAR');
                    return `
                      <tr style="border-bottom:1px solid #f1f5f9;${isDs ? 'background:#fff5f5;font-weight:800;color:var(--navy)' : ''}">
                        <td style="padding:8px 12px">${escapeHtml(m.sno)}.</td>
                        <td style="padding:8px 12px;${String(m.home || '').includes('DAYSTAR') ? 'color:var(--red)' : ''}">${escapeHtml(m.home)}</td>
                        <td style="padding:8px 12px;text-align:center;color:var(--text-muted)">Vs</td>
                        <td style="padding:8px 12px;${String(m.away || '').includes('DAYSTAR') ? 'color:var(--red)' : ''}">${escapeHtml(m.away)}</td>
                        <td style="padding:8px 12px">${escapeHtml(m.time || '4:00PM')}</td>
                        <td style="padding:8px 12px">${escapeHtml(m.venue)}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;
      }).join('');

      container.innerHTML = `
        <div style="margin-top:36px">
          <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px;margin-bottom:16px;border-bottom:2px solid var(--navy);padding-bottom:10px">
            <div>
              <span class="academy-head-tag">OFFICIAL ADFA FIXTURE SHEET · 2026–2027</span>
              <h3 style="font-size:19px;font-weight:900;color:var(--navy);margin:4px 0 2px">Complete Arua City Zone 5th Division Schedule (All 36 Fixtures)</h3>
              <p style="font-size:12px;color:var(--text-muted);margin:0">9 Participating Clubs · Match Days 1–9 · ${escapeHtml(schedule.note || 'Fixtures are subject to changes')}</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <a href="data/official-fixtures-2026-2027.html" class="hero-btn" style="padding:8px 13px;font-size:11px">📄 Printable Official Sheet</a>
              <a href="data/season-2026-2027-fixtures.csv" download class="hero-btn" style="background:#0f766e;padding:8px 13px;font-size:11px">⬇ CSV</a>
              <a href="data/season-2026-2027.ics" download class="hero-btn" style="background:var(--navy);padding:8px 13px;font-size:11px">📅 Calendar (.ics)</a>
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

function fetchPublicProfileFromApi() {
  if (!window.location.protocol.startsWith('http')) return;
  fetch(`${PUBLIC_API_BASE}/public/profile`, { signal: AbortSignal.timeout(1500) })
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

// Auto-detect page and initialize
document.addEventListener('DOMContentLoaded', () => {
  initMobileNavigation();
  syncClubBrandingAcrossDOM();
  fetchPublicProfileFromApi();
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

  // Open shared story if deep-linked via #story=<id>
  if (window.location.hash && window.location.hash.startsWith('#story=')) {
    const storyId = decodeURIComponent(window.location.hash.slice('#story='.length));
    if (storyId) openStory(storyId);
  }

  // Register offline-first PWA Service Worker
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});
