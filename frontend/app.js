/* DAYSTAR UNITED FC MANAGEMENT SYSTEM
 * Client-Side Application with Strict Role Isolation & Audit Logging
 */
'use strict';

const API_BASE = window.DAYSTAR_API_BASE || (
  typeof window !== 'undefined' && window.location.protocol.startsWith('http') && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1'
    ? `${window.location.origin}/api`
    : 'http://localhost:8000/api'
);
const LOCAL_DB_KEY = 'daystar_fc_db_v2';
const AUTH_KEY = 'daystar_user_session';
const AUDIT_KEY = 'daystar_audit_log';

const DEFAULT_PROFILE = {
  clubName: 'DAYSTAR UNITED FC',
  shortName: 'Daystar United FC',
  seoTitle: 'Daystar United FC',
  seoDescription: 'Official website of Daystar United FC in Oluko Subcounty, Ayivu East, Arua City, Uganda. Fixtures, standings, squad and youth academy.',
  seoKeywords: 'Daystar United FC, Daystar FC, Arua City football, West Nile Regional League, Oluko, Ayivu East',
  founded: '2015',
  location: 'Oluko Subcounty, Ayivu East Constituency, Arua City, West Nile Region, Uganda',
  homeGround: 'Alua Primary School Playground',
  poBox: 'P.O. Box 309 Arua City',
  email: 'info@daystarunitedfc.org',
  phone: '+256 772 123 456',
  motto: 'NEVER GIVE UP',
  colors: 'Navy Blue, Red, Gold, White',
  vision: 'To be a premier grassroots football club and community development hub nurturing champions and fostering youth discipline in West Nile and Uganda.',
  mission: 'To develop elite football talent, empower young people through education and character mentorship, and achieve competitive excellence on and off the pitch.'
};

const SCHEMAS = {
  members: {
    label: 'Members & Supporters', singular: 'Member / supporter', icon: '♙',
    fields: [
      ['fullName', 'Full name', 'text', 1],
      ['memberNo', 'Member ID', 'text'],
      ['category', 'Category', 'select', ['Community Member', 'Supporter', 'Volunteer', 'Parent / Guardian', 'Donor', 'Alumni', 'Other']],
      ['phone', 'Phone number', 'tel'],
      ['email', 'Email', 'email'],
      ['area', 'Village / Area', 'text'],
      ['joined', 'Date joined', 'date'],
      ['status', 'Status', 'select', ['Active', 'Inactive', 'Pending']],
      ['notes', 'Notes', 'textarea']
    ]
  },
  players: {
    label: 'Players Management', singular: 'Player', icon: '♟',
    fields: [
      ['fullName', 'Player full name', 'text', 1],
      ['playerId', 'Player ID / Registration No.', 'text'],
      ['jersey', 'Squad / Jersey number', 'number'],
      ['position', 'Playing position', 'select', ['Goalkeeper', 'Defender', 'Midfielder', 'Forward', 'Utility']],
      ['roleTitle', 'Specific Role / Tactical Position', 'text'],
      ['team', 'Team / Category', 'select', ['Senior', 'Youth', 'Academy']],
      ['dob', 'Born (Date of birth)', 'date'],
      ['birthplace', 'Birthplace / Hometown', 'text'],
      ['nationality', 'Nationality', 'text'],
      ['height', 'Height (e.g. 182 cm)', 'text'],
      ['preferredFoot', 'Preferred Foot', 'select', ['Right', 'Left', 'Both']],
      ['joined', 'Joined Club (Date)', 'date'],
      ['previousClubs', 'Previous Clubs', 'text'],
      ['phone', 'Phone / Guardian contact', 'tel'],
      ['appearances', 'Appearances (Season)', 'number'],
      ['goals', 'Goals (Season)', 'number'],
      ['assists', 'Assists (Season)', 'number'],
      ['cleanSheets', 'Clean Sheets (Season)', 'number'],
      ['minutesPlayed', 'Minutes Played', 'number'],
      ['status', 'Squad Status', 'select', ['Active', 'Injured', 'Suspended', 'Trial', 'Released']],
      ['quote', 'Highlight Quote / Scout Tagline', 'text'],
      ['bio', 'Player Biography (Displayed on Public Profile)', 'textarea'],
      ['notes', 'Medical / contract notes (Internal)', 'textarea']
    ]
  },
  academy: {
    label: 'Youth Academy', singular: 'Academy Scholar', icon: '🌱',
    fields: [
      ['fullName', 'Player Full Name', 'text', 1],
      ['academyId', 'Registration ID', 'text'],
      ['ageCategory', 'Age Category', 'select', ['U-12 Cubs (Ages 8-12)', 'U-15 Juniors (Ages 13-15)', 'U-17 Youth (Ages 16-17)', 'U-20 Development (Ages 18-20)']],
      ['dob', 'Date of Birth', 'date', 1],
      ['position', 'Position', 'select', ['Goalkeeper', 'Defender', 'Midfielder', 'Forward', 'Winger', 'Utility']],
      ['jersey', 'Training Jersey #', 'number'],
      ['school', 'School Attended', 'text', 1],
      ['guardianName', 'Parent / Guardian Name', 'text', 1],
      ['guardianPhone', 'Parent / Guardian Phone', 'tel', 1],
      ['village', 'Village / Area', 'text'],
      ['academicGrade', 'Academic Conduct', 'select', ['Excellent (Top 10%)', 'Very Good', 'Satisfactory', 'Needs Tutoring']],
      ['joined', 'Enrollment Date', 'date'],
      ['status', 'Status', 'select', ['Active Scholar', 'Graduated to Senior', 'On Trial', 'Inactive']],
      ['notes', 'Development & Coach Notes', 'textarea']
    ]
  },
  staff: {
    label: 'Team Management', singular: 'Staff member', icon: '♧',
    fields: [
      ['fullName', 'Full name', 'text', 1],
      ['role', 'Role / Position', 'text', 1],
      ['department', 'Department', 'select', ['Management', 'Technical', 'Medical', 'Administration', 'Transport', 'Media / Design', 'Other']],
      ['phone', 'Phone number', 'tel'],
      ['email', 'Email', 'email'],
      ['startDate', 'Start date', 'date'],
      ['status', 'Status', 'select', ['Active', 'On leave', 'Inactive']],
      ['notes', 'Notes', 'textarea']
    ]
  },
  matches: {
    label: 'Matches & Competitions', singular: 'Match / fixture', icon: '⚽',
    fields: [
      ['date', 'Match date', 'date', 1],
      ['opponent', 'Opponent', 'text', 1],
      ['competition', 'Competition', 'text'],
      ['venue', 'Venue', 'text'],
      ['type', 'Fixture type', 'select', ['Friendly', 'League', 'Cup', 'Zonal', 'Tournament', 'Other']],
      ['homeAway', 'Home / Away', 'select', ['Home', 'Away', 'Neutral']],
      ['daystarGoals', 'Daystar goals', 'number'],
      ['opponentGoals', 'Opponent goals', 'number'],
      ['status', 'Status', 'select', ['Scheduled', 'Played', 'Postponed', 'Cancelled']],
      ['notes', 'Match report / notes', 'textarea']
    ]
  },
  activities: {
    label: 'Activities & Events', singular: 'Activity / event', icon: '▤',
    fields: [
      ['title', 'Activity / event title', 'text', 1],
      ['date', 'Date', 'date', 1],
      ['category', 'Activity type', 'select', ['Community outreach', 'Fundraising', 'Meeting', 'Tournament', 'Training', 'Youth development', 'Club event', 'Other']],
      ['venue', 'Venue', 'text'],
      ['lead', 'Responsible person', 'text'],
      ['budget', 'Planned budget (UGX)', 'number'],
      ['attendance', 'Attendance', 'number'],
      ['status', 'Status', 'select', ['Planned', 'In progress', 'Completed', 'Cancelled']],
      ['details', 'Description / outcomes', 'textarea']
    ]
  },
  contributions: {
    label: 'Contributions & Support', singular: 'Contribution / support record', icon: '♡',
    fields: [
      ['date', 'Date received / pledged', 'date', 1],
      ['supporter', 'Supporter / contributor name', 'text', 1],
      ['phone', 'Phone number', 'tel'],
      ['category', 'Support category', 'select', ['Membership dues', 'Community contribution', 'Donation', 'Fundraising', 'Player support', 'Transport support', 'Boots / Equipment', 'Medical support', 'Pledge', 'Other']],
      ['purpose', 'Purpose / campaign', 'text', 1],
      ['amount', 'Amount pledged (UGX)', 'number', 1],
      ['paid', 'Amount received (UGX)', 'number', 1],
      ['method', 'Payment method', 'select', ['Cash', 'Bank transfer', 'Mobile Money', 'In-kind', 'Other']],
      ['reference', 'Receipt / transaction reference', 'text'],
      ['receivedBy', 'Received by', 'text'],
      ['status', 'Status', 'select', ['Pledged', 'Partially paid', 'Paid', 'Cancelled']],
      ['notes', 'Notes', 'textarea']
    ]
  },
  expenses: {
    label: 'Expenses & Budget', singular: 'Expense / budget record', icon: '▣',
    fields: [
      ['date', 'Date', 'date', 1],
      ['category', 'Expense category', 'select', ['Transport', 'Feeding', 'Registration / Affiliation', 'Equipment', 'Medical', 'Staff / Allowance', 'Training', 'Venue', 'Administration', 'Community activity', 'Other']],
      ['description', 'Description', 'text', 1],
      ['amount', 'Amount (UGX)', 'number', 1],
      ['paidTo', 'Paid to', 'text'],
      ['method', 'Payment method', 'select', ['Cash', 'Bank transfer', 'Mobile Money', 'Other']],
      ['reference', 'Receipt / voucher number', 'text'],
      ['approvedBy', 'Approved by', 'text'],
      ['activity', 'Related activity / match', 'text'],
      ['notes', 'Notes', 'textarea']
    ]
  },
  sponsors: {
    label: 'Sponsors & Partners', singular: 'Sponsor / partner', icon: '🤝',
    fields: [
      ['name', 'Organisation / sponsor name', 'text', 1],
      ['contact', 'Contact person', 'text'],
      ['phone', 'Phone number', 'tel'],
      ['email', 'Email', 'email'],
      ['supportType', 'Support type', 'text'],
      ['pledged', 'Pledged value (UGX)', 'number'],
      ['received', 'Received value (UGX)', 'number'],
      ['startDate', 'Start date', 'date'],
      ['endDate', 'End date', 'date'],
      ['status', 'Status', 'select', ['Prospective', 'Active', 'Completed', 'Inactive']],
      ['notes', 'Notes', 'textarea']
    ]
  },
  users: {
    label: 'Management & Users', singular: 'Management user', icon: '♜',
    fields: [
      ['fullName', 'Full name', 'text', 1],
      ['username', 'Username / Login ID', 'text', 1],
      ['role', 'Management role', 'select', ['Admin', 'Chairman', 'Head of Trustees', 'Secretary', 'Treasurer', 'Team Manager', 'Viewer'], 1],
      ['department', 'Department', 'text'],
      ['email', 'Email address', 'email'],
      ['phone', 'Phone number', 'tel'],
      ['status', 'Account status', 'select', ['Active', 'Pending', 'Suspended'], 1],
      ['joined', 'Appointment / start date', 'date'],
      ['notes', 'Responsibilities / notes', 'textarea']
    ]
  }
};

/* Authorized Users and Roles */
const ACCOUNTS_STORAGE_KEY = 'daystar_user_accounts';
const CMS_DELEGATION_KEY = 'daystar_cms_delegation';

const ROLE_TEMPLATES = {
  Admin: {
    defaultTitle: 'Club CEO / Administrator',
    badgeClass: 'admin',
    allowedPages: ['dashboard', 'chat', 'profile', 'members', 'inquiries', 'players', 'academy', 'staff', 'matches', 'activities', 'contributions', 'expenses', 'requisitions', 'sponsors', 'reports', 'cms', 'audit', 'users', 'settings'],
    canEdit: ['chat', 'profile', 'members', 'inquiries', 'players', 'academy', 'staff', 'matches', 'activities', 'contributions', 'expenses', 'requisitions', 'sponsors', 'cms', 'users', 'settings']
  },
  Chairman: {
    defaultTitle: 'Club Chairman',
    badgeClass: 'viewer',
    allowedPages: ['dashboard', 'chat', 'profile', 'members', 'players', 'academy', 'staff', 'matches', 'activities', 'contributions', 'expenses', 'sponsors', 'reports'],
    canEdit: ['chat']
  },
  'Head of Trustees': {
    defaultTitle: 'Head of Trustees',
    badgeClass: 'viewer',
    allowedPages: ['dashboard', 'chat', 'profile', 'members', 'players', 'academy', 'staff', 'matches', 'activities', 'contributions', 'expenses', 'sponsors', 'reports'],
    canEdit: ['chat']
  },
  Treasurer: {
    defaultTitle: 'Club Treasurer / Finance Officer',
    badgeClass: 'treasurer',
    allowedPages: ['dashboard', 'chat', 'contributions', 'expenses', 'requisitions', 'sponsors', 'reports', 'cms'],
    canEdit: ['chat', 'contributions', 'expenses', 'requisitions', 'sponsors', 'cms']
  },
  'Team Manager': {
    defaultTitle: 'Head Coach / Team Manager',
    badgeClass: 'manager',
    allowedPages: ['dashboard', 'chat', 'players', 'academy', 'staff', 'matches', 'activities'],
    canEdit: ['chat', 'players', 'academy', 'staff', 'matches', 'activities']
  },
  Secretary: {
    defaultTitle: 'Secretary General',
    badgeClass: 'secretary',
    allowedPages: ['dashboard', 'chat', 'profile', 'members', 'inquiries', 'academy', 'activities'],
    canEdit: ['chat', 'profile', 'members', 'inquiries', 'academy', 'activities']
  },
  Viewer: {
    defaultTitle: 'Read-only Viewer',
    badgeClass: 'viewer',
    allowedPages: ['dashboard', 'chat', 'profile', 'members', 'players', 'academy', 'matches', 'activities'],
    canEdit: []
  }
};

function normalizeRole(role) {
  const raw = String(role || '').trim();
  if (['Admin', 'Super Administrator', 'Club CEO'].includes(raw)) return 'Admin';
  if (['Team Manager', 'Head Coach', 'Manager'].includes(raw)) return 'Team Manager';
  if (raw === 'Treasurer') return 'Treasurer';
  if (raw === 'Head of Trustees') return 'Head of Trustees';
  if (raw === 'Chairman') return 'Chairman';
  if (raw === 'Secretary') return 'Secretary';
  if (raw === 'Viewer') return 'Viewer';
  return 'Viewer';
}

function getRolePermissions(role) {
  const canonical = normalizeRole(role);
  const tpl = ROLE_TEMPLATES[canonical] || ROLE_TEMPLATES.Viewer;
  const allowedPages = [...tpl.allowedPages];
  const canEditList = [...tpl.canEdit];
  const delegation = loadCmsDelegation();

  const applyCms = (allow) => {
    if (allow) {
      if (!allowedPages.includes('cms')) allowedPages.push('cms');
      if (!canEditList.includes('cms')) canEditList.push('cms');
    } else {
      const i1 = allowedPages.indexOf('cms');
      if (i1 >= 0) allowedPages.splice(i1, 1);
      const i2 = canEditList.indexOf('cms');
      if (i2 >= 0) canEditList.splice(i2, 1);
    }
  };

  if (canonical === 'Secretary') applyCms(!!delegation.allowSecretary);
  if (canonical === 'Team Manager') applyCms(!!delegation.allowManager);
  if (canonical === 'Treasurer') applyCms(!!delegation.allowTreasurer);

  return {
    role: canonical,
    defaultTitle: tpl.defaultTitle,
    badgeClass: tpl.badgeClass,
    allowedPages,
    canEdit: canEditList
  };
}

function loadCmsDelegation() {
  try {
    const raw = localStorage.getItem(CMS_DELEGATION_KEY);
    return raw ? JSON.parse(raw) : { allowSecretary: true, allowManager: false, allowTreasurer: false };
  } catch(e) {
    return { allowSecretary: true, allowManager: false, allowTreasurer: false };
  }
}

function saveCmsDelegation(d) {
  try {
    localStorage.setItem(CMS_DELEGATION_KEY, JSON.stringify(d));
    AUTHORIZED_ACCOUNTS = loadAccounts();
    if (typeof reconcileUsersAndAccounts === 'function') reconcileUsersAndAccounts();
    saveAccounts();
  } catch(e) {}
}

const DEFAULT_AUTHORIZED_ACCOUNTS = {
  admin: {
    password: 'password',
    fullName: 'Otuti Ronald',
    role: 'Admin',
    title: 'Club CEO / Administrator',
    badgeClass: 'admin',
    allowedPages: [...ROLE_TEMPLATES.Admin.allowedPages],
    canEdit: [...ROLE_TEMPLATES.Admin.canEdit]
  },
  treasurer: {
    password: 'DemoTreasurer!2026#',
    fullName: 'Demo Treasurer',
    role: 'Treasurer',
    title: 'Club Treasurer / Finance Officer',
    badgeClass: 'treasurer',
    allowedPages: [...ROLE_TEMPLATES.Treasurer.allowedPages],
    canEdit: [...ROLE_TEMPLATES.Treasurer.canEdit]
  },
  manager: {
    password: 'DemoManager!2026#',
    fullName: 'Demo Team Manager',
    role: 'Team Manager',
    title: 'Head Coach / Team Manager',
    badgeClass: 'manager',
    allowedPages: [...ROLE_TEMPLATES['Team Manager'].allowedPages],
    canEdit: [...ROLE_TEMPLATES['Team Manager'].canEdit]
  },
  secretary: {
    password: 'DemoSecretary!2026#',
    fullName: 'Demo Secretary',
    role: 'Secretary',
    title: 'Secretary General',
    badgeClass: 'secretary',
    allowedPages: [...ROLE_TEMPLATES.Secretary.allowedPages],
    canEdit: [...ROLE_TEMPLATES.Secretary.canEdit]
  },
  viewer: {
    password: 'DemoViewer!2026#',
    fullName: 'Demo Viewer',
    role: 'Viewer',
    title: 'Read-only Viewer',
    badgeClass: 'viewer',
    allowedPages: [...ROLE_TEMPLATES.Viewer.allowedPages],
    canEdit: []
  }
};

let AUTHORIZED_ACCOUNTS = loadAccounts();

function loadAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const merged = { ...DEFAULT_AUTHORIZED_ACCOUNTS, ...parsed };

    if (merged.admin && (merged.admin.password === 'DemoAdmin!2026#' || !merged.admin.password)) {
      merged.admin.password = 'password';
    }

    // Apply canonical role permissions & CMS delegation consistently to all accounts
    Object.entries(merged).forEach(([uname, acc]) => {
      if (!acc || typeof acc !== 'object') return;
      const def = DEFAULT_AUTHORIZED_ACCOUNTS[uname];
      const perm = getRolePermissions(acc.role || def?.role || 'Viewer');
      merged[uname] = {
        ...def,
        ...acc,
        password: acc.password || def?.password || '',
        role: perm.role,
        title: acc.title || def?.title || perm.defaultTitle,
        badgeClass: perm.badgeClass,
        allowedPages: perm.allowedPages,
        canEdit: perm.canEdit
      };
    });

    return merged;
  } catch (e) {
    return { ...DEFAULT_AUTHORIZED_ACCOUNTS };
  }
}

function saveAccounts() {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(AUTHORIZED_ACCOUNTS));
  } catch (e) {}
}

function syncUserAccountFromRecord(userObj, newPassword = '', oldUsername = '') {
  if (!userObj || !userObj.username) return;
  const userKey = String(userObj.username).trim().toLowerCase();
  const prevKey = String(oldUsername || '').trim().toLowerCase();
  if (!userKey) return;

  const prevAcc = (prevKey && AUTHORIZED_ACCOUNTS[prevKey]) ? AUTHORIZED_ACCOUNTS[prevKey] : AUTHORIZED_ACCOUNTS[userKey];
  if (prevKey && prevKey !== userKey && AUTHORIZED_ACCOUNTS[prevKey]) {
    delete AUTHORIZED_ACCOUNTS[prevKey];
  }

  const perm = getRolePermissions(userObj.role || prevAcc?.role || 'Viewer');
  const resolvedPassword = newPassword ? String(newPassword) : (prevAcc?.password || '');

  AUTHORIZED_ACCOUNTS[userKey] = {
    ...(prevAcc || {}),
    password: resolvedPassword,
    fullName: userObj.fullName || prevAcc?.fullName || userKey,
    role: perm.role,
    title: userObj.department || prevAcc?.title || perm.defaultTitle,
    badgeClass: perm.badgeClass,
    email: userObj.email || prevAcc?.email || '',
    photo: userObj.photo !== undefined ? userObj.photo : (prevAcc?.photo || ''),
    status: userObj.status || prevAcc?.status || 'Active',
    allowedPages: perm.allowedPages,
    canEdit: perm.canEdit
  };
  saveAccounts();
}

function reconcileUsersAndAccounts() {
  if (typeof db === 'undefined' || !db || !Array.isArray(db.users)) return;
  let changed = false;
  db.users.forEach(u => {
    const uname = String(u.username || '').trim().toLowerCase();
    if (!uname) return;
    if (AUTHORIZED_ACCOUNTS[uname]) {
      const perm = getRolePermissions(u.role || AUTHORIZED_ACCOUNTS[uname].role);
      AUTHORIZED_ACCOUNTS[uname] = {
        ...AUTHORIZED_ACCOUNTS[uname],
        fullName: u.fullName || AUTHORIZED_ACCOUNTS[uname].fullName,
        role: perm.role,
        title: u.department || AUTHORIZED_ACCOUNTS[uname].title || perm.defaultTitle,
        badgeClass: perm.badgeClass,
        email: u.email || AUTHORIZED_ACCOUNTS[uname].email || '',
        photo: u.photo || AUTHORIZED_ACCOUNTS[uname].photo || '',
        status: u.status || 'Active',
        allowedPages: perm.allowedPages,
        canEdit: perm.canEdit
      };
      changed = true;
    }
  });
  if (changed) saveAccounts();
}

const INITIAL_AUDIT_LOGS = [
  { id: 'a1', timestamp: new Date(Date.now() - 3600000 * 24).toISOString(), user: 'admin', fullName: 'Otuti Ronald', role: 'Admin', type: 'create', action: 'Approved budget for Regional Zonal Tournament' },
  { id: 'a2', timestamp: new Date(Date.now() - 3600000 * 18).toISOString(), user: 'treasurer', fullName: 'Demo Treasurer', role: 'Treasurer', type: 'create', action: 'Recorded contribution of UGX 500,000 (Arua Business Forum)' },
  { id: 'a3', timestamp: new Date(Date.now() - 3600000 * 12).toISOString(), user: 'manager', fullName: 'Demo Team Manager', role: 'Team Manager', type: 'create', action: 'Scheduled friendly fixture: Daystar United FC vs Nebbi Central' },
  { id: 'a4', timestamp: new Date(Date.now() - 3600000 * 6).toISOString(), user: 'secretary', fullName: 'Demo Secretary', role: 'Secretary', type: 'create', action: 'Registered 3 new community supporters from Ayivu East' },
  { id: 'a5', timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), user: 'treasurer', fullName: 'Demo Treasurer', role: 'Treasurer', type: 'create', action: 'Logged transport expense UGX 180,000 for training session' }
];

const DEFAULT_ACADEMY_SEED = () => [
  {
    id: 'acad_1',
    fullName: 'Brian Anguyo',
    academyId: 'DFA-U12-001',
    ageCategory: 'U-12 Cubs (Ages 8-12)',
    dob: '2014-04-12',
    position: 'Forward',
    jersey: 9,
    school: 'Alua Primary School',
    guardianName: 'Charles Anguyo',
    guardianPhone: '+256 772 123 456',
    village: 'Alua Village, Oluko',
    academicGrade: 'Excellent (Top 10%)',
    joined: '2024-02-10',
    status: 'Active Scholar',
    notes: 'Gifted dribbler with natural acceleration; captain of U-12 Cubs team.'
  },
  {
    id: 'acad_2',
    fullName: 'Joel Candia',
    academyId: 'DFA-U15-014',
    ageCategory: 'U-15 Juniors (Ages 13-15)',
    dob: '2011-08-19',
    position: 'Midfielder',
    jersey: 8,
    school: 'Oluko Secondary School',
    guardianName: 'Grace Candia',
    guardianPhone: '+256 701 987 654',
    village: 'Bunyu, Ayivu East',
    academicGrade: 'Very Good',
    joined: '2023-05-15',
    status: 'Active Scholar',
    notes: 'Excellent pitch vision and passing accuracy; designated set-piece specialist.'
  },
  {
    id: 'acad_3',
    fullName: 'Kennedy Onzima',
    academyId: 'DFA-U17-007',
    ageCategory: 'U-17 Youth (Ages 16-17)',
    dob: '2009-02-28',
    position: 'Winger',
    jersey: 11,
    school: 'Mvara Secondary School',
    guardianName: 'Moses Onzima',
    guardianPhone: '+256 752 443 322',
    village: 'Yivu, Oluko',
    academicGrade: 'Satisfactory',
    joined: '2022-09-01',
    status: 'Active Scholar',
    notes: 'Outstanding sprint speed; prime candidate for senior first team promotion.'
  },
  {
    id: 'acad_4',
    fullName: 'Francis Alionzi',
    academyId: 'DFA-U17-003',
    ageCategory: 'U-17 Youth (Ages 16-17)',
    dob: '2009-11-14',
    position: 'Goalkeeper',
    jersey: 1,
    school: 'Alua Seed Secondary',
    guardianName: 'David Alionzi',
    guardianPhone: '+256 788 556 778',
    village: 'Alua, Oluko',
    academicGrade: 'Very Good',
    joined: '2023-01-20',
    status: 'Active Scholar',
    notes: 'Brave shot stopper with confident command of his penalty area.'
  },
  {
    id: 'acad_5',
    fullName: 'Ronald Otuti Junior',
    academyId: 'DFA-U20-002',
    ageCategory: 'U-20 Development (Ages 18-20)',
    dob: '2007-06-10',
    position: 'Forward',
    jersey: 10,
    school: 'Arua Comprehensive School',
    guardianName: 'Otuti Ronald',
    guardianPhone: '+256 700 000 000',
    village: 'Oluko Subcounty',
    academicGrade: 'Excellent (Top 10%)',
    joined: '2021-03-12',
    status: 'Active Scholar',
    notes: 'Clinical finisher; regular attendee at senior team first XI training sessions.'
  },
  {
    id: 'acad_6',
    fullName: 'Derrick Draniku',
    academyId: 'DFA-U20-005',
    ageCategory: 'U-20 Development (Ages 18-20)',
    dob: '2007-01-05',
    position: 'Defender',
    jersey: 4,
    school: 'St. Joseph College Ombaci',
    guardianName: 'Beatrice Draniku',
    guardianPhone: '+256 774 332 211',
    village: 'Ayivu East',
    academicGrade: 'Excellent (Top 10%)',
    joined: '2021-07-18',
    status: 'Graduated to Senior',
    notes: 'Promoted to Daystar United FC senior squad backline this season.'
  }
];

const PLAYERS_SEEDED_KEY = 'daystar_players_seeded_v1';
const DEFAULT_SENIOR_PLAYERS_SEED = () => [
  { id: 'pl_1', fullName: 'Alex Koma', playerId: 'DFC-SEN-001', jersey: 1, position: 'Goalkeeper', roleTitle: 'First Choice Goalkeeper', team: 'Senior', dob: '2000-05-14', birthplace: 'Arua City, West Nile', nationality: 'Ugandan', height: '188 cm', preferredFoot: 'Right', joined: '2021-08-01', previousClubs: 'Arua Young Stars', appearances: 14, goals: 0, assists: 1, cleanSheets: 8, minutesPlayed: 1260, status: 'Active', quote: 'Clean sheets start with organization, communication, and total focus until the final whistle.', bio: 'Commanding shot-stopper who leads the West Nile Regional League clean sheet table with 8 shutouts in 14 fixtures. Known for sharp reflexes, vocal box command, and decisive penalty saves that secured crucial away victories.' },
  { id: 'pl_2', fullName: 'David Andama', playerId: 'DFC-SEN-018', jersey: 18, position: 'Goalkeeper', roleTitle: 'Goalkeeper / Academy Graduate', team: 'Senior', dob: '2003-04-18', birthplace: 'Arua District', nationality: 'Ugandan', height: '185 cm', preferredFoot: 'Right', joined: '2023-02-10', previousClubs: 'Daystar Youth Academy', appearances: 2, goals: 0, assists: 0, cleanSheets: 1, minutesPlayed: 180, status: 'Active', quote: 'Every training session alongside our senior keepers pushes me to be ready when called.', bio: 'Agile young keeper with strong aerial dominance and rapid distribution. Earned a clean sheet in cup competition after graduating through Daystar Youth Academy.' },
  { id: 'pl_3', fullName: 'Rashid Ezama', playerId: 'DFC-SEN-003', jersey: 3, position: 'Defender', roleTitle: 'Center Back (Vice Captain)', team: 'Senior', dob: '1998-09-17', birthplace: 'Ayivu East, Arua', nationality: 'Ugandan', height: '185 cm', preferredFoot: 'Right', joined: '2019-07-15', previousClubs: 'Oluko Select FC', appearances: 14, goals: 1, assists: 2, cleanSheets: 8, minutesPlayed: 1245, status: 'Active', quote: 'Defending is about brotherhood, anticipation, and protecting our badge on every set piece.', bio: 'Daystar United FC defensive wall and organizing marshal. Renowned for fearless aerial clearances, precise tackling, and leadership in high-pressure derbies.' },
  { id: 'pl_4', fullName: 'Geoffrey Bada', playerId: 'DFC-SEN-004', jersey: 4, position: 'Defender', roleTitle: 'Center Back / Stopper', team: 'Senior', dob: '2001-01-29', birthplace: 'Oluko Subcounty', nationality: 'Ugandan', height: '184 cm', preferredFoot: 'Right', joined: '2021-07-30', previousClubs: 'Ayivu Central FC', appearances: 13, goals: 1, assists: 0, cleanSheets: 7, minutesPlayed: 1170, status: 'Active', quote: 'Stay composed under pressure, win your duels early, and play forward with purpose.', bio: 'Composed ball-playing defender who excels in one-on-one duels and progressive distribution from the backline. Scored a towering header against Moyo Town Council.' },
  { id: 'pl_5', fullName: 'Derrick Draniku', playerId: 'DFC-SEN-002', jersey: 2, position: 'Defender', roleTitle: 'Right Back (Academy Graduate)', team: 'Senior', dob: '2005-06-19', birthplace: 'Alua Village, Oluko', nationality: 'Ugandan', height: '175 cm', preferredFoot: 'Right', joined: '2024-01-15', previousClubs: 'Daystar Youth Academy', appearances: 11, goals: 0, assists: 3, cleanSheets: 6, minutesPlayed: 965, status: 'Active', quote: 'Coming up from Alua Primary Playground to the senior XI is a dream every Oluko kid shares.', bio: 'Daystar Youth Football Academy graduate who joined at age 14 from Alua Primary School. Promoted to the senior squad in 2024, Derrick is a tireless overlapping right-back.' },
  { id: 'pl_6', fullName: 'Innocent Candia', playerId: 'DFC-SEN-005', jersey: 5, position: 'Defender', roleTitle: 'Left Back', team: 'Senior', dob: '2002-12-10', birthplace: 'Ayivu East', nationality: 'Ugandan', height: '178 cm', preferredFoot: 'Left', joined: '2022-03-04', previousClubs: 'Ediofe Youth', appearances: 12, goals: 0, assists: 4, cleanSheets: 6, minutesPlayed: 1050, status: 'Active', quote: 'Discipline out of possession creates the freedom to attack down the left flank.', bio: 'Tenacious left full-back who combines defensive compactness with overlapping attacking runs and dangerous whipped crosses into the penalty area.' },
  { id: 'pl_7', fullName: 'Emmanuel Drani', playerId: 'DFC-SEN-008', jersey: 8, position: 'Midfielder', roleTitle: 'Central Midfielder / Playmaker', team: 'Senior', dob: '2002-03-11', birthplace: 'Oluko Subcounty', nationality: 'Ugandan', height: '178 cm', preferredFoot: 'Right', joined: '2021-01-20', previousClubs: 'Arua Technical FC', appearances: 14, goals: 6, assists: 9, cleanSheets: 0, minutesPlayed: 1215, status: 'Active', quote: 'Control the tempo in midfield and the whole team plays with confidence.', bio: 'The engine room and midfield architect of Daystar United FC. Dictates rhythm, breaks opposition lines with incisive passes, and delivered the 88th-minute winner against Nebbi Central.' },
  { id: 'pl_8', fullName: 'Denis Aliga', playerId: 'DFC-SEN-007', jersey: 7, position: 'Midfielder', roleTitle: 'Attacking Winger / Vice Captain', team: 'Senior', dob: '2001-08-22', birthplace: 'Arua City', nationality: 'Ugandan', height: '176 cm', preferredFoot: 'Right', joined: '2020-09-12', previousClubs: 'West Nile Stars', appearances: 14, goals: 8, assists: 6, cleanSheets: 0, minutesPlayed: 1230, status: 'Active', quote: 'Take on your marker with courage and deliver for the teammates arriving in the box.', bio: 'Explosive wide forward and vice captain renowned for direct dribbling, set-piece delivery, and clinical finishing from the right flank.' },
  { id: 'pl_9', fullName: 'Patrick Anguyo', playerId: 'DFC-SEN-006', jersey: 6, position: 'Midfielder', roleTitle: 'Defensive Midfielder / Anchor', team: 'Senior', dob: '1999-07-04', birthplace: 'Arua City', nationality: 'Ugandan', height: '181 cm', preferredFoot: 'Right', joined: '2020-02-01', previousClubs: 'Oluko United', appearances: 13, goals: 1, assists: 2, cleanSheets: 0, minutesPlayed: 1120, status: 'Active', quote: 'Winning the second ball gives our attackers the platform to shine.', bio: 'Disciplined midfield anchor who shields the back four, disrupts opposition transitions, and recycles possession calmly under pressure.' },
  { id: 'pl_10', fullName: 'Stephen Mundua', playerId: 'DFC-SEN-016', jersey: 16, position: 'Midfielder', roleTitle: 'Attacking Midfielder', team: 'Senior', dob: '2004-10-15', birthplace: 'Bunyu Parish, Ayivu East', nationality: 'Ugandan', height: '174 cm', preferredFoot: 'Right', joined: '2023-08-18', previousClubs: 'Daystar Youth Academy', appearances: 9, goals: 3, assists: 3, cleanSheets: 0, minutesPlayed: 640, status: 'Active', quote: 'Find pockets of space between the lines and turn defence into attack in two touches.', bio: 'Creative young playmaker with quick footwork and eye for goal from edge-of-the-box combinations.' },
  { id: 'pl_11', fullName: 'Otuti Ronald', playerId: 'DFC-SEN-010', jersey: 10, position: 'Forward', roleTitle: 'Forward / Club Captain', team: 'Senior', dob: '1999-04-09', birthplace: 'Oluko, Arua City', nationality: 'Ugandan', height: '180 cm', preferredFoot: 'Right', joined: '2015-05-01', previousClubs: 'Daystar Founding Squad', appearances: 14, goals: 11, assists: 5, cleanSheets: 0, minutesPlayed: 1240, status: 'Active', quote: 'Never Give Up — every time we step onto Alua Playground we play for the entire Oluko community.', bio: 'Club Captain, founding talisman, and leading goalscorer of Daystar United FC. Combines relentless pressing, leadership by example, and clinical finishing across regional competitions.' },
  { id: 'pl_12', fullName: 'Samuel Draniku', playerId: 'DFC-SEN-009', jersey: 9, position: 'Forward', roleTitle: 'Center Forward / Striker', team: 'Senior', dob: '2002-11-03', birthplace: 'Ayivu East', nationality: 'Ugandan', height: '183 cm', preferredFoot: 'Right', joined: '2022-07-11', previousClubs: 'Mvara Youth FC', appearances: 12, goals: 7, assists: 2, cleanSheets: 0, minutesPlayed: 980, status: 'Active', quote: 'Hold up the play, attack the near post, and finish with conviction.', bio: 'Powerful central striker with aerial strength and sharp movement inside the six-yard box.' },
  { id: 'pl_13', fullName: 'Ronald Otuti Junior', playerId: 'DFC-SEN-019', jersey: 19, position: 'Forward', roleTitle: 'Forward (Academy Scholar)', team: 'Senior', dob: '2005-09-21', birthplace: 'Oluko Subcounty', nationality: 'Ugandan', height: '177 cm', preferredFoot: 'Left', joined: '2024-03-01', previousClubs: 'Daystar Youth Academy', appearances: 8, goals: 4, assists: 2, cleanSheets: 0, minutesPlayed: 510, status: 'Active', quote: 'Learning from senior captains every day motivates me to earn every minute on the pitch.', bio: 'Prodigious young forward who rose through Daystar U-17 and U-20 academy ranks and burst onto the senior stage with 4 vital goals this season.' }
];

const EMPTY_DB = () => ({
  profile: { ...DEFAULT_PROFILE },
  members: [],
  players: [],
  academy: DEFAULT_ACADEMY_SEED(),
  staff: [],
  matches: [],
  activities: [],
  contributions: [],
  expenses: [],
  requisitions: [],
  sponsors: [],
  users: [
    { id: 'u1', fullName: 'Otuti Ronald', username: 'admin', role: 'Admin', department: 'Executive Management', email: 'daystarfc.champs@gmail.com', status: 'Active' },
    { id: 'u2', fullName: 'Demo Treasurer', username: 'treasurer', role: 'Treasurer', department: 'Finance & Accounts', email: 'treasurer@daystar.test', status: 'Active' },
    { id: 'u3', fullName: 'Demo Team Manager', username: 'manager', role: 'Team Manager', department: 'Technical & Coaching', email: 'coach@daystar.test', status: 'Active' },
    { id: 'u4', fullName: 'Demo Secretary', username: 'secretary', role: 'Secretary', department: 'Secretariat & Administration', email: 'secretary@daystar.test', status: 'Active' },
    { id: 'u5', fullName: 'Demo Viewer', username: 'viewer', role: 'Viewer', department: 'Community Stakeholder', email: 'viewer@daystar.test', status: 'Active' }
  ]
});

let db = loadDB();
reconcileUsersAndAccounts();
let auditLogs = loadAuditLogs();
let page = 'dashboard';
let editing = null;
let currentUser = null;
let isConnectedToBackend = false;

const SUPPORTER_QUEUE_KEY = 'daystar_supporter_registrations';
const CONTACT_INQUIRIES_KEY = 'daystar_contact_inquiries';

// Helpers
function esc(v) { return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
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

function readLogoFileAsDataUrl(file, maxSize = 256) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No file selected.'));
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, maxSize / Math.max(img.width || maxSize, img.height || maxSize));
          const w = Math.max(1, Math.round((img.width || maxSize) * scale));
          const h = Math.max(1, Math.round((img.height || maxSize) * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/png'));
        } catch (err) {
          resolve(String(reader.result || ''));
        }
      };
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}
function readPlayerPhotoAsDataUrl(file, maxSize = 420) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No file selected.'));
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, maxSize / Math.max(img.width || maxSize, img.height || maxSize));
          const w = Math.max(1, Math.round((img.width || maxSize) * scale));
          const h = Math.max(1, Math.round((img.height || maxSize) * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#081c38';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.86));
        } catch (err) {
          resolve(String(reader.result || ''));
        }
      };
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

function readStoryImageAsDataUrl(file, maxWidth = 960) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No file selected.'));
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const attempts = [
            { width: maxWidth, quality: 0.78 },
            { width: 800, quality: 0.72 },
            { width: 640, quality: 0.65 },
            { width: 480, quality: 0.6 }
          ];
          let output = '';
          for (const opt of attempts) {
            const scale = Math.min(1, opt.width / Math.max(img.width || opt.width, img.height || opt.width));
            const w = Math.max(1, Math.round((img.width || opt.width) * scale));
            const h = Math.max(1, Math.round((img.height || opt.width) * scale));
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#071d3b';
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            output = canvas.toDataURL('image/jpeg', opt.quality);
            if (output.length <= 58000) break;
          }
          resolve(output);
        } catch (err) {
          resolve(String(reader.result || ''));
        }
      };
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}
function playerInitials(name) {
  const parts = String(name || 'DF').trim().split(/\s+/).filter(Boolean);
  return (parts.map(n => n[0]).join('').slice(0, 2) || 'DF').toUpperCase();
}
function num(v) { return Number(v) || 0; }
function fmtMoney(v) { return 'UGX ' + num(v).toLocaleString('en-UG', { maximumFractionDigits: 0 }); }
function fmtDate(v) { if (!v) return '—'; const d = new Date(v + 'T00:00:00'); return isNaN(d) ? esc(v) : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); }
function fmtTime(v) { if (!v) return '—'; const d = new Date(v); return isNaN(d) ? esc(v) : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
function id() { return (crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2); }

async function apiRequest(endpoint, options = {}) {
  const token = currentUser?.token;
  const headers = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };
  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `API Error (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

function toast(msg, type = '') {
  const root = document.getElementById('toastRoot');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// Storage
function loadDB() {
  try {
    const raw = localStorage.getItem(LOCAL_DB_KEY);
    const base = EMPTY_DB();
    const res = raw
      ? { ...base, ...JSON.parse(raw), profile: { ...DEFAULT_PROFILE, ...(JSON.parse(raw).profile || {}) } }
      : base;
    if (!res.academy || !res.academy.length) {
      res.academy = DEFAULT_ACADEMY_SEED();
    }
    if ((!res.players || !res.players.length) && !localStorage.getItem(PLAYERS_SEEDED_KEY)) {
      res.players = DEFAULT_SENIOR_PLAYERS_SEED();
      localStorage.setItem(PLAYERS_SEEDED_KEY, '1');
      localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(res));
    }
    if (!Array.isArray(res.requisitions)) {
      res.requisitions = [];
    }
    // Ingest any public Supporter Club registrations queued before portal DB existed
    try {
      const qRaw = localStorage.getItem(SUPPORTER_QUEUE_KEY);
      if (qRaw) {
        const queued = JSON.parse(qRaw);
        if (Array.isArray(queued) && queued.length) {
          const existingIds = new Set(res.members.map(m => m.memberNo || m.id));
          let added = false;
          queued.forEach(item => {
            const key = item.memberNo || item.id;
            if (!existingIds.has(key)) {
              res.members.unshift(item);
              existingIds.add(key);
              added = true;
            }
          });
          localStorage.removeItem(SUPPORTER_QUEUE_KEY);
          if (added) {
            localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(res));
          }
        }
      }
    } catch (e2) {}
    return res;
  } catch (e) {
    return EMPTY_DB();
  }
}

function saveDB() {
  try {
    localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
    return true;
  } catch (e) {
    toast('Could not save to browser storage.', 'error');
    return false;
  }
}

function calcAgeFromDob(dob) {
  if (!dob) return '';
  const d = new Date(dob + 'T00:00:00');
  if (isNaN(d)) return '';
  const diff = Date.now() - d.getTime();
  return Math.max(14, Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000)));
}

function syncPortalPlayersToPublicContent() {
  try {
    if (typeof loadPublicContent !== 'function' || typeof savePublicContent !== 'function') return;
    const content = loadPublicContent();
    const list = Array.isArray(db.players) ? db.players : [];
    const activeVisible = list.filter(pl => pl && pl.status !== 'Released');
    const toPublicCard = (pl) => ({
      id: pl.id,
      name: pl.fullName || 'Daystar Player',
      number: String(pl.jersey || '—'),
      role: pl.roleTitle || pl.position || 'First Team Player',
      position: pl.position || 'Utility',
      team: pl.team || 'Senior',
      dob: pl.dob || '',
      age: calcAgeFromDob(pl.dob) || '',
      birthplace: pl.birthplace || 'Arua City, Uganda',
      nationality: pl.nationality || 'Ugandan',
      height: pl.height || '180 cm',
      foot: pl.preferredFoot || 'Right',
      joined: pl.joined || '',
      previousClubs: pl.previousClubs || 'Daystar United FC',
      appearances: num(pl.appearances),
      goals: num(pl.goals),
      assists: num(pl.assists),
      cleanSheets: num(pl.cleanSheets),
      minutesPlayed: num(pl.minutesPlayed),
      quote: pl.quote || '',
      bio: pl.bio || pl.notes || '',
      status: pl.status || 'Active',
      photo: pl.photo ? safeUrl(pl.photo, '') : '',
      initials: playerInitials(pl.fullName)
    });
    const sorted = [...activeVisible].sort((a, b) => (num(a.jersey) || 999) - (num(b.jersey) || 999)).map(toPublicCard);
    const prevSquad = content.squad || {};
    const staffCards = (Array.isArray(db.staff) && db.staff.length)
      ? db.staff.map(st => ({ name: st.fullName, role: st.role || st.department || 'Technical Staff', photo: st.photo ? safeUrl(st.photo, '') : '' }))
      : (prevSquad.technicalStaff || []);

    content.squad = {
      ...prevSquad,
      goalkeepers: sorted.filter(p => p.position === 'Goalkeeper'),
      defenders: sorted.filter(p => p.position === 'Defender'),
      midfielders: sorted.filter(p => p.position === 'Midfielder'),
      forwards: sorted.filter(p => p.position === 'Forward' || !['Goalkeeper', 'Defender', 'Midfielder'].includes(p.position)),
      technicalStaff: staffCards
    };
    savePublicContent(content);
  } catch (e) {}
}

window.importDefaultSquadToPlayers = function() {
  const seeds = DEFAULT_SENIOR_PLAYERS_SEED();
  const existingNames = new Set((db.players || []).map(p => String(p.fullName || '').trim().toLowerCase()));
  let added = 0;
  seeds.forEach(s => {
    if (!existingNames.has(s.fullName.toLowerCase())) {
      db.players.push({ ...s, id: id() });
      added++;
    }
  });
  localStorage.setItem(PLAYERS_SEEDED_KEY, '1');
  saveDB();
  syncPortalPlayersToPublicContent();
  logActivity('create', `Imported ${added} default squad player profiles into Players Register`);
  toast(`Loaded ${added} senior squad player profile(s) into Admin management.`, 'success');
  render();
};

function applyBrandToPortalDOM(profile = db.profile) {
  const p = { ...DEFAULT_PROFILE, ...(profile || {}) };
  const displayName = (p.clubName || DEFAULT_PROFILE.clubName).trim();
  const shortName = (p.shortName || displayName || 'Daystar United FC').trim();
  const motto = (p.motto || DEFAULT_PROFILE.motto).trim();

  const topTitle = document.getElementById('topbarClubTitle') || document.querySelector('.topbar h1');
  if (topTitle) topTitle.textContent = displayName;

  const topSub = document.getElementById('topbarClubSub') || document.querySelector('.topbar p');
  if (topSub) topSub.innerHTML = `COMMUNITY-BASED ORGANISATION <i>•</i> ${esc(motto)}`;

  const sideBrand = document.querySelector('.sidebar .brand strong');
  if (sideBrand) sideBrand.textContent = displayName;

  const sideFoot = document.querySelector('.sidebar-foot small');
  if (sideFoot) sideFoot.textContent = `${displayName} · OPERATIONS`;

  const sideMotto = document.querySelector('.sidebar-foot b');
  if (sideMotto) sideMotto.textContent = motto;

  const loginName = document.querySelector('.login-club-name');
  if (loginName) loginName.textContent = displayName;

  const loginMobileName = document.querySelector('.login-mobile-brand strong');
  if (loginMobileName) loginMobileName.textContent = displayName;

  const loginMotto = document.querySelector('.login-motto-badge');
  if (loginMotto) loginMotto.textContent = `"${motto}"`;

  document.title = `Portal | ${shortName}`;
}

function syncBrandEverywhere(updatedFields = {}, opts = {}) {
  db.profile = { ...DEFAULT_PROFILE, ...(db.profile || {}), ...updatedFields };
  saveDB();

  try {
    const content = loadPublicContent();
    content.brandIdentity = {
      clubName: db.profile.clubName,
      shortName: db.profile.shortName || db.profile.clubName,
      seoTitle: db.profile.seoTitle || db.profile.shortName || db.profile.clubName,
      seoDescription: db.profile.seoDescription || DEFAULT_PROFILE.seoDescription,
      seoKeywords: db.profile.seoKeywords || DEFAULT_PROFILE.seoKeywords,
      motto: db.profile.motto || DEFAULT_PROFILE.motto,
      founded: db.profile.founded || DEFAULT_PROFILE.founded,
      location: db.profile.location || DEFAULT_PROFILE.location,
      homeGround: db.profile.homeGround || DEFAULT_PROFILE.homeGround,
      email: db.profile.email || DEFAULT_PROFILE.email,
      phone: db.profile.phone || DEFAULT_PROFILE.phone,
      updatedAt: new Date().toISOString()
    };
    savePublicContent(content);
  } catch (e) {}

  applyBrandToPortalDOM(db.profile);

  if (!opts.skipApi && isConnectedToBackend && currentUser?.token) {
    apiRequest('/profile', {
      method: 'PUT',
      body: JSON.stringify({
        club_name: db.profile.clubName,
        short_name: db.profile.shortName,
        seo_title: db.profile.seoTitle,
        seo_description: db.profile.seoDescription,
        seo_keywords: db.profile.seoKeywords,
        founded: db.profile.founded,
        location: db.profile.location,
        home_ground: db.profile.homeGround,
        po_box: db.profile.poBox,
        email: db.profile.email,
        phone: db.profile.phone,
        motto: db.profile.motto,
        colors: db.profile.colors,
        vision: db.profile.vision,
        mission: db.profile.mission
      })
    }).catch(() => {});
  }
}

function buildClubProfileSchemaObject(profile = db.profile) {
  const p = { ...DEFAULT_PROFILE, ...(profile || {}) };
  const shortName = (p.shortName || p.clubName || 'Daystar United FC').trim();
  const keywords = String(p.seoKeywords || '').split(',').map(s => s.trim()).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'SportsTeam',
    name: shortName,
    alternateName: Array.from(new Set([p.clubName, shortName, ...keywords.slice(0, 4)].filter(Boolean))),
    sport: 'Association Football',
    foundingDate: p.founded || '2015',
    slogan: p.motto || 'NEVER GIVE UP',
    description: p.seoDescription || DEFAULT_PROFILE.seoDescription,
    legalStatus: 'Registered Community-Based Organisation (CBO)',
    memberOf: {
      '@type': 'SportsOrganization',
      name: 'Arua District Football Association (ADFA) — Arua City Zone 5th Division',
      parentOrganization: {
        '@type': 'SportsOrganization',
        name: 'Federation of Uganda Football Associations (FUFA)'
      }
    },
    location: {
      '@type': 'Place',
      name: p.homeGround || 'Alua Primary School Playground (Alua P/S)',
      address: {
        '@type': 'PostalAddress',
        streetAddress: p.homeGround || 'Alua Primary School Playground, Oluko Subcounty',
        addressLocality: p.location || 'Ayivu East, Arua City',
        addressRegion: 'West Nile Region',
        addressCountry: 'UG'
      }
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: p.phone || '+256772123456',
      email: p.email || 'info@daystarunitedfc.org',
      contactType: 'Club Secretariat'
    }
  };
}

function exportClubProfileJson() {
  const schemaObj = buildClubProfileSchemaObject(db.profile);
  const blob = new Blob([JSON.stringify(schemaObj, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'club-profile.json';
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Downloaded updated club-profile.json for search engines & AI crawlers!', 'success');
}

function copyLlmsHeaderSnippet() {
  const p = { ...DEFAULT_PROFILE, ...(db.profile || {}) };
  const shortName = (p.shortName || p.clubName || 'Daystar United FC').trim();
  const snippet = `# ${shortName}\n\n> ${p.seoDescription || DEFAULT_PROFILE.seoDescription} Official name: ${p.clubName}. Motto: "${p.motto}". Home ground: ${p.homeGround}.`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(snippet).then(() => {
      toast('Copied AI llms.txt header snippet to clipboard!', 'success');
    }).catch(() => toast('Could not copy automatically.', 'error'));
  } else {
    toast('Clipboard API unavailable in this browser.', 'error');
  }
}

function loadAuditLogs() {
  try {
    const raw = localStorage.getItem(AUDIT_KEY);
    return raw ? JSON.parse(raw) : INITIAL_AUDIT_LOGS;
  } catch (e) {
    return INITIAL_AUDIT_LOGS;
  }
}

function logActivity(type, action) {
  if (!currentUser) return;
  const entry = {
    id: id(),
    timestamp: new Date().toISOString(),
    user: currentUser.username,
    fullName: currentUser.fullName,
    role: currentUser.role,
    type: type,
    action: action
  };
  auditLogs.unshift(entry);
  if (auditLogs.length > 200) auditLogs = auditLogs.slice(0, 200);
  try {
    localStorage.setItem(AUDIT_KEY, JSON.stringify(auditLogs));
  } catch (e) {}
}

// Session
function getSession() {
  try {
    const raw = sessionStorage.getItem(AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function setSession(user) {
  sessionStorage.setItem(AUTH_KEY, JSON.stringify(user));
  currentUser = user;
}

function clearSession() {
  sessionStorage.removeItem(AUTH_KEY);
  currentUser = null;
}

// Strict Role Checks
function getUserAccessConfig(user = currentUser) {
  if (!user) return null;
  const acc = user.username ? AUTHORIZED_ACCOUNTS[user.username] : null;
  const perm = getRolePermissions(user.role || acc?.role || 'Viewer');
  return {
    role: perm.role,
    title: user.title || acc?.title || perm.defaultTitle,
    badgeClass: perm.badgeClass,
    allowedPages: !user.token && acc && Array.isArray(acc.allowedPages) ? acc.allowedPages : perm.allowedPages,
    canEdit: !user.token && acc && Array.isArray(acc.canEdit) ? acc.canEdit : perm.canEdit
  };
}

function canAccessPage(p) {
  if (!currentUser) return false;
  if (p === 'chat') return true;
  const conf = getUserAccessConfig(currentUser);
  return !!(conf && conf.allowedPages.includes(p));
}

function canEdit(module) {
  if (!currentUser) return false;
  const conf = getUserAccessConfig(currentUser);
  if (!conf) return false;
  if (module === 'chat') return conf.role !== 'Viewer';
  return conf.canEdit.includes(module);
}

// Initialize Application
async function initApp() {
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(registration => registration.update()).catch(() => {});
  }
  // Check backend health
  try {
    const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(1000) });
    if (res.ok) {
      isConnectedToBackend = true;
      updateStatusBadge(true);
    } else {
      updateStatusBadge(false);
    }
  } catch (e) {
    isConnectedToBackend = false;
    updateStatusBadge(false);
  }

  // Apply saved club branding immediately
  applyBrandToPortalDOM(db.profile);

  // Check existing session (supports both local accounts and backend token sessions)
  const session = getSession();
  const sessionKey = session?.username ? String(session.username).trim().toLowerCase() : '';
  const dbRecord = sessionKey ? (db.users || []).find(u => String(u.username || '').trim().toLowerCase() === sessionKey) : null;
  const isSuspendedOrPending = dbRecord && (dbRecord.status === 'Suspended' || dbRecord.status === 'Pending');
  const hasValidLocal = !!(sessionKey && AUTHORIZED_ACCOUNTS[sessionKey]);
  const hasValidBackend = !!(sessionKey && session?.token && session?.role && isConnectedToBackend);

  if (session && !isSuspendedOrPending && (hasValidLocal || hasValidBackend)) {
    currentUser = session;
    showApp();
  } else {
    if (session && isSuspendedOrPending) clearSession();
    showLogin();
  }

  setupEventListeners();
}

function updateStatusBadge(isOnline) {
  const dot = document.getElementById('systemLiveDot');
  const title = document.getElementById('systemModeTitle');
  const desc = document.getElementById('systemModeDesc');
  const chip = document.getElementById('chipText');

  if (isOnline) {
    if (dot) dot.className = 'live-dot';
    if (title) title.textContent = 'LARAVEL API CONNECTED';
    if (desc) desc.textContent = 'Multi-user sync active';
    if (chip) chip.textContent = 'LARAVEL LIVE';
  } else {
    if (dot) dot.className = 'live-dot';
    if (title) title.textContent = 'AUTHENTICATED SESSION';
    if (desc) desc.textContent = 'Role permissions active';
    if (chip) chip.textContent = 'PORTAL ACTIVE';
  }
}

function setPasswordVisibility(visible) {
  const pass = document.getElementById('passwordInput');
  const toggleBtn = document.getElementById('togglePasswordBtn');
  if (!pass || !toggleBtn) return;
  pass.type = visible ? 'text' : 'password';
  toggleBtn.setAttribute('aria-pressed', visible ? 'true' : 'false');
  toggleBtn.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
  toggleBtn.title = visible ? 'Hide password' : 'Show password';
  const openIcon = toggleBtn.querySelector('.eye-open');
  const closedIcon = toggleBtn.querySelector('.eye-closed');
  if (openIcon) openIcon.style.display = visible ? 'none' : '';
  if (closedIcon) closedIcon.style.display = visible ? '' : 'none';
}

function showLogin() {
  if (typeof setMobileSidebarOpen === 'function') setMobileSidebarOpen(false);
  document.getElementById('loginScreen').style.display = 'grid';
  document.getElementById('appContainer').style.display = 'none';
  const pass = document.getElementById('passwordInput');
  if (pass) pass.value = '';
  setPasswordVisibility(false);
}

function updateSidebarUserAvatar() {
  const avatar = document.getElementById('userAvatar');
  if (!avatar || !currentUser) return;
  const uname = String(currentUser.username || '').trim().toLowerCase();
  const dbMatch = (db.users || []).find(u => String(u.username || '').trim().toLowerCase() === uname);
  const rawPhoto = currentUser.photo || dbMatch?.photo || AUTHORIZED_ACCOUNTS[uname]?.photo || '';
  const photoSrc = rawPhoto ? safeUrl(rawPhoto, '') : '';
  const names = (currentUser.fullName || currentUser.username).split(' ');
  const initials = names.map(n => n[0]).join('').slice(0, 2).toUpperCase();
  if (photoSrc) {
    avatar.innerHTML = `<img src="${esc(photoSrc)}" alt="${esc(currentUser.fullName || 'Official')}">`;
  } else {
    avatar.textContent = initials;
  }
}

function showApp() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('appContainer').style.display = '';
  if (typeof setMobileSidebarOpen === 'function') setMobileSidebarOpen(false);

  const userConf = getUserAccessConfig(currentUser) || { role: currentUser.role, badgeClass: 'viewer', allowedPages: ['dashboard', 'chat'] };

  // Update User Profile in Sidebar
  const nameEl = document.getElementById('userFullName');
  const roleTitleEl = document.getElementById('userRoleTitle');
  const roleBadge = document.getElementById('userRoleBadge');

  updateSidebarUserAvatar();
  if (nameEl) nameEl.textContent = currentUser.fullName;
  if (roleTitleEl) roleTitleEl.textContent = currentUser.title || currentUser.role;
  if (roleBadge) {
    roleBadge.textContent = userConf.role || currentUser.role;
    roleBadge.className = 'role-badge ' + (userConf.badgeClass || 'viewer');
  }

  // Filter Navigation Items strictly according to user's allowed scope
  document.querySelectorAll('#navigation .nav-item').forEach(btn => {
    const p = btn.dataset.page;
    if (!p) return; // Keep non-page navigation items (like public website link) visible
    if (userConf.allowedPages.includes(p)) {
      btn.style.display = 'flex';
    } else {
      btn.style.display = 'none'; // Strictly hide unauthorized pages
    }
  });

  applyBrandToPortalDOM(db.profile);
  startAlarmMonitor();
  fetchChatMessagesFromApi();
  setPage('dashboard');
  updateChatUnreadBadge();
  updateRequisitionBadge();
  updateNotificationBell(true);
}

// Strict Authentication Handler (Supports Laravel Sanctum API + Standalone Fallback)
async function handleLogin(username, password) {
  const errBox = document.getElementById('loginError');
  const loginBtn = document.getElementById('loginBtn');
  const btnText = loginBtn?.querySelector('.login-btn-text');
  const defaultBtnText = btnText ? btnText.textContent : 'Sign In to Management Portal';

  errBox.style.display = 'none';
  if (loginBtn) {
    loginBtn.disabled = true;
    if (btnText) btnText.textContent = 'Verifying Credentials...';
  }

  try {
    const loginInput = String(username || '').trim().toLowerCase();

    // If Laravel API backend is reachable, authenticate via Sanctum API first
    if (isConnectedToBackend) {
      try {
        const resp = await apiRequest('/login', {
          method: 'POST',
          body: JSON.stringify({ username: loginInput, password })
        });
        if (resp && resp.token && resp.user) {
          const perm = getRolePermissions(resp.user.role);
          const resolvedUsername = String(resp.user.username || loginInput).trim().toLowerCase();
          syncUserAccountFromRecord({
            fullName: resp.user.full_name || resolvedUsername,
            username: resolvedUsername,
            role: perm.role,
            department: resp.user.department || perm.defaultTitle,
            email: resp.user.email || '',
            status: 'Active'
          });
          setSession({
            id: resp.user.id,
            username: resolvedUsername,
            fullName: resp.user.full_name || resolvedUsername,
            role: perm.role,
            title: resp.user.department || perm.defaultTitle,
            badgeClass: perm.badgeClass,
            token: resp.token
          });
          logActivity('login', `User @${resolvedUsername} (${resp.user.full_name} - ${perm.role}) signed in via Laravel API`);
          toast(`Welcome back, ${resp.user.full_name}!`, 'success');
          await syncFromBackend();
          reconcileUsersAndAccounts();
          showApp();
          return;
        }
      } catch (apiErr) {
        if (apiErr.status === 401 || apiErr.status === 403) {
          errBox.textContent = apiErr.message || 'Invalid username or password.';
          errBox.style.display = 'block';
          return;
        }
        // Network/other error: gracefully fall through to standalone check
      }
    }

    // Resolve user by username or email in standalone mode
    let userKey = loginInput;
    let dbUser = (db.users || []).find(u => String(u.username || '').trim().toLowerCase() === userKey);
    if (!AUTHORIZED_ACCOUNTS[userKey] && !dbUser && loginInput.includes('@')) {
      const byDbEmail = (db.users || []).find(u => String(u.email || '').trim().toLowerCase() === loginInput);
      if (byDbEmail && byDbEmail.username) {
        dbUser = byDbEmail;
        userKey = String(byDbEmail.username).trim().toLowerCase();
      } else {
        const byAccEmail = Object.entries(AUTHORIZED_ACCOUNTS).find(([, a]) => String(a.email || '').trim().toLowerCase() === loginInput);
        if (byAccEmail) {
          userKey = byAccEmail[0];
          dbUser = (db.users || []).find(u => String(u.username || '').trim().toLowerCase() === userKey);
        }
      }
    }

    const acc = AUTHORIZED_ACCOUNTS[userKey];
    const effectiveStatus = dbUser?.status || acc?.status || 'Active';

    if (dbUser && (effectiveStatus === 'Suspended' || effectiveStatus === 'Pending')) {
      errBox.textContent = `Your account (@${userKey}) is currently ${effectiveStatus}. Contact the Club Administrator.`;
      errBox.style.display = 'block';
      return;
    }

    if (!acc) {
      if (dbUser) {
        errBox.textContent = `Account @${userKey} does not have a login password set yet. Ask the Club Administrator to set or reset a password in Management & Users.`;
      } else {
        errBox.textContent = 'Unauthorized username or email. Access is restricted to registered club officials.';
      }
      errBox.style.display = 'block';
      return;
    }

    if (!acc.password) {
      errBox.textContent = `Account @${userKey} does not have a login password set yet. Ask the Club Administrator to reset it.`;
      errBox.style.display = 'block';
      return;
    }

    if (acc.password !== password) {
      errBox.textContent = `Incorrect password for @${userKey}. Please verify your password or ask the Club Administrator to reset it.`;
      errBox.style.display = 'block';
      return;
    }

    const perm = getRolePermissions(dbUser?.role || acc.role);

    // Set session
    setSession({
      id: dbUser?.id || userKey,
      username: userKey,
      fullName: dbUser?.fullName || acc.fullName,
      role: perm.role,
      title: dbUser?.department || acc.title || perm.defaultTitle,
      badgeClass: perm.badgeClass
    });

    logActivity('login', `User @${userKey} (${currentUser.fullName} - ${perm.role}) signed in`);
    toast(`Welcome back, ${currentUser.fullName}!`, 'success');
    showApp();
  } finally {
    if (loginBtn) {
      loginBtn.disabled = false;
      if (btnText) btnText.textContent = defaultBtnText;
    }
  }
}

async function syncFromBackend() {
  if (!isConnectedToBackend || !currentUser?.token) return;
  const endpoints = [
    ['members', '/members'],
    ['players', '/players'],
    ['academy', '/academy'],
    ['staff', '/staff'],
    ['matches', '/matches'],
    ['activities', '/activities'],
    ['contributions', '/contributions'],
    ['expenses', '/expenses'],
    ['sponsors', '/sponsors'],
    ['users', '/users']
  ];
  await Promise.all(endpoints.map(async ([key, ep]) => {
    try {
      const rows = await apiRequest(ep);
      if (Array.isArray(rows)) {
        db[key] = rows.map(r => mapApiRecordToLocal(key, r));
      }
    } catch (e) { /* Role-restricted endpoints return 403; skip silently */ }
  }));
  try {
    const prof = await apiRequest('/profile');
    if (prof && typeof prof === 'object') {
      syncBrandEverywhere({
        clubName: prof.club_name || db.profile.clubName,
        shortName: prof.short_name || db.profile.shortName,
        seoTitle: prof.seo_title || db.profile.seoTitle,
        seoDescription: prof.seo_description || db.profile.seoDescription,
        seoKeywords: prof.seo_keywords || db.profile.seoKeywords,
        founded: prof.founded || db.profile.founded,
        location: prof.location || db.profile.location,
        homeGround: prof.home_ground || db.profile.homeGround,
        poBox: prof.po_box || db.profile.poBox,
        email: prof.email || db.profile.email,
        phone: prof.phone || db.profile.phone,
        motto: prof.motto || db.profile.motto,
        colors: prof.colors || db.profile.colors,
        vision: prof.vision || db.profile.vision,
        mission: prof.mission || db.profile.mission
      }, { skipApi: true });
    }
  } catch (e) { /* Non-admin/secretary roles skip silently */ }
  try {
    let articleRows = null;
    try {
      articleRows = await apiRequest('/articles');
    } catch (err) {
      articleRows = await apiRequest('/public/articles');
    }
    if (Array.isArray(articleRows) && typeof loadPublicContent === 'function' && typeof savePublicContent === 'function') {
      // Keep a recoverable copy of browser-only stories.
      try {
        const existingRaw = localStorage.getItem(PUBLIC_CONTENT_KEY);
        const backupKey = `${PUBLIC_CONTENT_KEY}_legacy_backup_v1`;
        if (existingRaw && !localStorage.getItem(backupKey)) {
          localStorage.setItem(backupKey, existingRaw);
        }
      } catch (backupError) {}

      const content = loadPublicContent();
      const mappedStories = articleRows.map(mapApiArticleToStory);
      if (!mappedStories.some(s => s.isHero) && mappedStories.length) {
        mappedStories[0].isHero = true;
      }
      content.stories = mappedStories;
      savePublicContent(content);
    }
  } catch (e) { /* Skip silently if articles endpoint unavailable */ }
  saveDB();
}

function mapApiRecordToLocal(key, r) {
  if (!r || typeof r !== 'object') return r;
  return {
    ...r,
    id: r.id != null ? String(r.id) : id(),
    fullName: r.full_name ?? r.fullName,
    playerId: r.player_id ?? r.playerId,
    memberNo: r.member_no ?? r.memberNo,
    academyId: r.academy_id ?? r.academyId,
    ageCategory: r.age_category ?? r.ageCategory,
    guardianName: r.guardian_name ?? r.guardianName,
    guardianPhone: r.guardian_phone ?? r.guardianPhone,
    academicGrade: r.academic_grade ?? r.academicGrade,
    startDate: r.start_date ?? r.startDate,
    endDate: r.end_date ?? r.endDate,
    homeAway: r.home_away ?? r.homeAway,
    daystarGoals: r.daystar_goals ?? r.daystarGoals,
    opponentGoals: r.opponent_goals ?? r.opponentGoals,
    receivedBy: r.received_by ?? r.receivedBy,
    paidTo: r.paid_to ?? r.paidTo,
    approvedBy: r.approved_by ?? r.approvedBy,
    supportType: r.support_type ?? r.supportType,
    roleTitle: r.role_title ?? r.roleTitle,
    preferredFoot: r.preferred_foot ?? r.preferredFoot,
    previousClubs: r.previous_clubs ?? r.previousClubs,
    cleanSheets: r.clean_sheets ?? r.cleanSheets,
    minutesPlayed: r.minutes_played ?? r.minutesPlayed,
    photo: r.photo ?? '',
    status: r.status ?? (r.active === false ? 'Suspended' : r.active === true ? 'Active' : undefined)
  };
}

function mapLocalRecordToApi(key, obj) {
  const map = {
    fullName: 'full_name',
    playerId: 'player_id',
    memberNo: 'member_no',
    academyId: 'academy_id',
    ageCategory: 'age_category',
    guardianName: 'guardian_name',
    guardianPhone: 'guardian_phone',
    academicGrade: 'academic_grade',
    startDate: 'start_date',
    endDate: 'end_date',
    homeAway: 'home_away',
    daystarGoals: 'daystar_goals',
    opponentGoals: 'opponent_goals',
    receivedBy: 'received_by',
    paidTo: 'paid_to',
    approvedBy: 'approved_by',
    supportType: 'support_type',
    roleTitle: 'role_title',
    preferredFoot: 'preferred_foot',
    previousClubs: 'previous_clubs',
    cleanSheets: 'clean_sheets',
    minutesPlayed: 'minutes_played'
  };
  const out = {};
  Object.entries(obj).forEach(([k, v]) => {
    if (k === 'id') return;
    out[map[k] || k] = v === '' ? null : v;
  });
  return out;
}

async function handleLogout() {
  if (isConnectedToBackend && currentUser?.token) {
    apiRequest('/logout', { method: 'POST' }).catch(() => {});
  }
  if (currentUser) {
    logActivity('login', `User @${currentUser.username} (${currentUser.fullName}) signed out`);
  }
  clearSession();
  toast('Signed out successfully.');
  showLogin();
}

function setMobileSidebarOpen(open) {
  const sidebar = document.getElementById('portalSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  const toggle = document.getElementById('mobileSidebarToggle');
  const shouldOpen = !!open && window.innerWidth <= 850;
  if (sidebar) sidebar.classList.toggle('open', shouldOpen);
  if (backdrop) {
    backdrop.classList.toggle('open', shouldOpen);
    backdrop.setAttribute('aria-hidden', shouldOpen ? 'false' : 'true');
  }
  if (toggle) {
    toggle.classList.toggle('active', shouldOpen);
    toggle.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
    toggle.setAttribute('aria-label', shouldOpen ? 'Close navigation menu' : 'Open navigation menu');
  }
  document.body.classList.toggle('sidebar-open', shouldOpen);
}

function initMobileSidebar() {
  const toggle = document.getElementById('mobileSidebarToggle');
  const closeBtn = document.getElementById('mobileSidebarClose');
  const backdrop = document.getElementById('sidebarBackdrop');
  const sidebar = document.getElementById('portalSidebar');

  if (toggle) {
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = sidebar?.classList.contains('open');
      setMobileSidebarOpen(!isOpen);
    });
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', () => setMobileSidebarOpen(false));
  }
  if (backdrop) {
    backdrop.addEventListener('click', () => setMobileSidebarOpen(false));
  }
  if (sidebar) {
    sidebar.querySelectorAll('a.nav-item').forEach(link => {
      link.addEventListener('click', () => setMobileSidebarOpen(false));
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar?.classList.contains('open')) {
      setMobileSidebarOpen(false);
    }
  });

  if (window.matchMedia) {
    const mq = window.matchMedia('(min-width: 851px)');
    const handleViewport = (ev) => {
      if (ev.matches) setMobileSidebarOpen(false);
    };
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', handleViewport);
    else if (typeof mq.addListener === 'function') mq.addListener(handleViewport);
  }
}

// Event Listeners Setup
function setupEventListeners() {
  initMobileSidebar();

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', e => {
      e.preventDefault();
      const u = document.getElementById('usernameInput').value;
      const p = document.getElementById('passwordInput').value;
      handleLogin(u, p);
    });
  }

  const togglePassBtn = document.getElementById('togglePasswordBtn');
  if (togglePassBtn) {
    togglePassBtn.addEventListener('click', () => {
      const passField = document.getElementById('passwordInput');
      if (passField) setPasswordVisibility(passField.type === 'password');
    });
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', () => {
    setMobileSidebarOpen(false);
    handleLogout();
  });

  const nav = document.getElementById('navigation');
  if (nav) {
    nav.addEventListener('click', e => {
      const b = e.target.closest('[data-page]');
      if (b) {
        const targetPage = b.dataset.page;
        if (!canAccessPage(targetPage)) {
          toast(`Access denied: Your role (${currentUser.role}) does not have permission to access ${b.textContent.trim()}.`, 'error');
          return;
        }
        setPage(targetPage);
        setMobileSidebarOpen(false);
      }
    });
  }

  const todayEl = document.getElementById('todayLabel');
  if (todayEl) {
    todayEl.textContent = new Date().toLocaleDateString(undefined, { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
  }

  initNotificationBell();
}

/* ==========================================================================
   NOTIFICATION BELL & REAL-TIME ALARM ENGINE
   ========================================================================== */
const NOTIF_STATE_KEY = 'daystar_notif_state_v1';
const ADMIN_ALARMS_KEY = 'daystar_admin_alarms_v1';
let alarmMonitorTimer = null;
let notifDropdownOpen = false;

function loadNotifState() {
  try {
    const raw = localStorage.getItem(NOTIF_STATE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      readIds: Array.isArray(parsed.readIds) ? parsed.readIds : [],
      dismissedIds: Array.isArray(parsed.dismissedIds) ? parsed.dismissedIds : [],
      soundEnabled: parsed.soundEnabled !== false,
      lastChimeMap: parsed.lastChimeMap && typeof parsed.lastChimeMap === 'object' ? parsed.lastChimeMap : {}
    };
  } catch (e) {
    return { readIds: [], dismissedIds: [], soundEnabled: true, lastChimeMap: {} };
  }
}

function saveNotifState(state) {
  try {
    localStorage.setItem(NOTIF_STATE_KEY, JSON.stringify(state));
  } catch (e) {}
}

function loadAdminAlarms() {
  try {
    const raw = localStorage.getItem(ADMIN_ALARMS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    return [];
  }
}

function saveAdminAlarms(alarms) {
  try {
    localStorage.setItem(ADMIN_ALARMS_KEY, JSON.stringify(alarms));
  } catch (e) {}
}

function playAlarmChime(severity = 'urgent', force = false) {
  const state = loadNotifState();
  if (!state.soundEnabled && !force) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = severity === 'urgent'
      ? [880, 1046.5, 880, 1174.66]
      : [659.25, 880];
    const now = ctx.currentTime;
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = severity === 'urgent' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.16);
      gain.gain.setValueAtTime(0.001, now + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.16 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.16 + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.16);
      osc.stop(now + i * 0.16 + 0.16);
    });
    setTimeout(() => { try { ctx.close(); } catch (e) {} }, 1200);
  } catch (e) {}
}

function collectSystemNotifications() {
  if (!currentUser) return [];
  const state = loadNotifState();
  const dismissed = new Set(state.dismissedIds);
  const read = new Set(state.readIds);
  const role = currentUser.role;
  const alerts = [];
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);

  // 1. Custom Admin / Official Scheduled Alarms
  const customAlarms = loadAdminAlarms();
  customAlarms.forEach(a => {
    const triggerTime = a.triggerAt ? new Date(a.triggerAt) : null;
    const isDue = !triggerTime || isNaN(triggerTime.getTime()) || triggerTime <= now;
    if (!a.acknowledged && isDue) {
      alerts.push({
        id: `custom_alarm_${a.id}`,
        customAlarmId: a.id,
        severity: a.severity || 'urgent',
        icon: '⏰',
        title: `ALARM: ${a.title}`,
        desc: `${a.notes ? a.notes + ' · ' : ''}${a.triggerAt ? 'Scheduled: ' + new Date(a.triggerAt).toLocaleString() : 'Immediate reminder'}`,
        page: a.targetPage || 'dashboard',
        isCustomAlarm: true,
        isRinging: true,
        unread: !read.has(`custom_alarm_${a.id}`)
      });
    }
  });

  // 2. Default Password Security Alarm (Admin)
  if (role === 'Admin' && AUTHORIZED_ACCOUNTS.admin?.password === 'password') {
    alerts.push({
      id: 'sec_default_password',
      severity: 'urgent',
      icon: '🔐',
      title: 'Security Alarm: Default Admin Password Active',
      desc: 'Your hosted admin account still uses the starter password. Change it now to protect club records.',
      actionFn: 'openChangeMyPasswordModal',
      isRinging: true,
      unread: !read.has('sec_default_password')
    });
  }

  // 3. Search & AI Name Width Check (Admin / Secretary)
  if (canAccessPage('profile')) {
    const shortLen = (db.profile.shortName || db.profile.clubName || '').trim().length;
    const seoLen = (db.profile.seoTitle || db.profile.shortName || db.profile.clubName || '').trim().length;
    if (shortLen > 28 || seoLen > 55) {
      alerts.push({
        id: 'seo_wide_name',
        severity: 'warning',
        icon: '🏷️',
        title: 'Search Name Too Wide for Google & AI',
        desc: `Current search title is ${seoLen} chars (short name: ${shortLen} chars). Keep it concise so search engines display a clean club name.`,
        page: 'dashboard',
        focusId: 'dashboardBrandSection',
        unread: !read.has('seo_wide_name')
      });
    }
  }

  // 4. Upcoming Matches within 7 days & Overdue Match Results
  if (canAccessPage('matches')) {
    const upcomingSoon = (db.matches || []).filter(m => {
      if (m.status !== 'Scheduled' || !m.date) return false;
      const diffDays = (new Date(m.date + 'T16:00:00') - now) / (1000 * 60 * 60 * 24);
      return diffDays >= -0.25 && diffDays <= 7;
    });
    if (upcomingSoon.length) {
      const nextM = upcomingSoon[0];
      const isToday = nextM.date === todayStr;
      alerts.push({
        id: `match_soon_${nextM.id}_${nextM.date}`,
        severity: isToday ? 'urgent' : 'warning',
        icon: '⚽',
        title: isToday ? `Matchday Alarm Today: vs ${nextM.opponent}` : `Upcoming Match (${fmtDate(nextM.date)}): vs ${nextM.opponent}`,
        desc: `${nextM.venue || db.profile.homeGround} · Confirm squad readiness & matchday logistics.`,
        page: 'matches',
        isRinging: isToday,
        unread: !read.has(`match_soon_${nextM.id}_${nextM.date}`)
      });
    }

    const overdueMatches = (db.matches || []).filter(m => m.status === 'Scheduled' && m.date && m.date < todayStr);
    if (overdueMatches.length) {
      alerts.push({
        id: `overdue_matches_${overdueMatches.length}`,
        severity: 'warning',
        icon: '📝',
        title: `${overdueMatches.length} Scheduled Match(es) Missing Score`,
        desc: `Update final scores or mark postponed for past fixtures (e.g. vs ${overdueMatches[0].opponent}).`,
        page: 'matches',
        unread: !read.has(`overdue_matches_${overdueMatches.length}`)
      });
    }
  }

  // 5. Public Inquiries Waiting Reply
  if (canAccessPage('inquiries')) {
    try {
      const inq = JSON.parse(localStorage.getItem('daystar_contact_inquiries') || '[]');
      const openInq = Array.isArray(inq) ? inq.filter(x => x.status !== 'Resolved') : [];
      if (openInq.length) {
        alerts.push({
          id: `open_inquiries_${openInq.length}`,
          severity: 'warning',
          icon: '✉️',
          title: `${openInq.length} Public Inquiry Message(s)`,
          desc: `Latest from ${openInq[0].name || 'Visitor'}: "${String(openInq[0].subject || openInq[0].message || '').slice(0, 55)}"`,
          page: 'inquiries',
          unread: !read.has(`open_inquiries_${openInq.length}`)
        });
      }
    } catch (e) {}
  }

  // 6. Pending Youth Academy Trial Applications
  if (canAccessPage('academy')) {
    try {
      const apps = loadAcademyApplications();
      const pendingApps = apps.filter(a => !a.status || a.status === 'Pending' || a.status === 'Pending Review');
      if (pendingApps.length) {
        alerts.push({
          id: `pending_academy_${pendingApps.length}`,
          severity: 'info',
          icon: '🌱',
          title: `${pendingApps.length} Pending Academy Trial Application(s)`,
          desc: `Review parent registration for ${pendingApps[0].childName || pendingApps[0].fullName || 'new applicant'}.`,
          page: 'academy',
          unread: !read.has(`pending_academy_${pendingApps.length}`)
        });
      }
    } catch (e) {}
  }

  // 7. Injured / Suspended Players
  if (canAccessPage('players')) {
    const unavailable = (db.players || []).filter(p => p.status === 'Injured' || p.status === 'Suspended');
    if (unavailable.length) {
      alerts.push({
        id: `players_unavail_${unavailable.length}`,
        severity: 'info',
        icon: '🩺',
        title: `${unavailable.length} Player(s) Injured or Suspended`,
        desc: `${unavailable.slice(0, 2).map(p => p.fullName).join(', ')}${unavailable.length > 2 ? '…' : ''}`,
        page: 'players',
        unread: !read.has(`players_unavail_${unavailable.length}`)
      });
    }
  }

  // 8. Financial Pledges / Negative Balance Alarm
  if (canAccessPage('contributions')) {
    const out = allOutstanding();
    const bal = balance();
    if (bal < 0) {
      alerts.push({
        id: `neg_balance_${Math.round(bal)}`,
        severity: 'urgent',
        icon: '🚨',
        title: `Treasury Alert: Negative Balance (${fmtMoney(bal)})`,
        desc: 'Recorded expenses exceed received income. Review contributions and budgets.',
        page: 'expenses',
        isRinging: true,
        unread: !read.has(`neg_balance_${Math.round(bal)}`)
      });
    } else if (out > 0) {
      alerts.push({
        id: `outstanding_pledges_${Math.round(out)}`,
        severity: 'info',
        icon: '💳',
        title: `Outstanding Pledges: ${fmtMoney(out)}`,
        desc: 'Follow up on partially paid or pledged community contributions.',
        page: 'contributions',
        unread: !read.has(`outstanding_pledges_${Math.round(out)}`)
      });
    }
  }

  // 8b. Matchday Treasury Requisitions Alerts (Admin & Treasurer)
  if (canAccessPage('requisitions')) {
    const reqs = Array.isArray(db.requisitions) ? db.requisitions : [];
    const normRole = normalizeRole(role);
    if (normRole === 'Admin') {
      const pendingReqs = reqs.filter(r => r.status === 'Pending Approval');
      pendingReqs.forEach(r => {
        const alertId = `pending_req_${r.id}_${r.submittedAt || ''}`;
        alerts.push({
          id: alertId,
          severity: 'urgent',
          icon: '📑',
          title: `Approval Needed: ${r.reqNo} (${r.matchTitle})`,
          desc: `${fmtMoney(r.totalAmount ?? computeRequisitionTotal(r.items))} requested by ${r.requestedBy || 'Treasurer'}. Click Open to review & stamp.`,
          page: 'requisitions',
          reqId: r.id,
          isRinging: true,
          unread: !read.has(alertId)
        });
      });
    } else if (normRole === 'Treasurer') {
      reqs.forEach(r => {
        if (r.status === 'Returned') {
          const alertId = `treasurer_req_${r.id}_Returned_${r.adminRemarks || ''}`;
          alerts.push({
            id: alertId,
            severity: 'urgent',
            icon: '↩️',
            title: `Requisition ${r.reqNo} Returned by Admin`,
            desc: `${r.matchTitle}: ${r.adminRemarks || 'Please revise quantities/costs and resubmit.'}`,
            page: 'requisitions',
            reqId: r.id,
            isRinging: true,
            unread: !read.has(alertId)
          });
        } else if (r.status === 'Approved') {
          const alertId = `treasurer_req_${r.id}_Approved_${r.approvalCode || ''}`;
          alerts.push({
            id: alertId,
            severity: 'warning',
            icon: '✅',
            title: `Requisition ${r.reqNo} Approved & Stamped!`,
            desc: `${r.matchTitle} (${fmtMoney(r.totalAmount ?? computeRequisitionTotal(r.items))}) approved by ${r.approvedBy || 'Admin'}. PDF is ready to download & print.`,
            page: 'requisitions',
            reqId: r.id,
            isRinging: true,
            unread: !read.has(alertId)
          });
        } else if (r.status === 'Pending Approval') {
          const alertId = `treasurer_req_${r.id}_Pending`;
          alerts.push({
            id: alertId,
            severity: 'info',
            icon: '⏳',
            title: `Awaiting Admin Approval: ${r.reqNo}`,
            desc: `${r.matchTitle} (${fmtMoney(r.totalAmount ?? computeRequisitionTotal(r.items))}) is waiting for Admin sign-off.`,
            page: 'requisitions',
            reqId: r.id,
            unread: !read.has(alertId)
          });
        }
      });
    }
  }

  // 9. Unread Urgent Management Chat Broadcasts
  try {
    const unreadChat = getUnreadChatMessages();
    const urgentChat = unreadChat.filter(m => m.priority === 'urgent');
    if (urgentChat.length) {
      const latest = urgentChat[urgentChat.length - 1];
      alerts.push({
        id: `chat_urgent_${latest.id}`,
        severity: 'urgent',
        icon: '💬',
        title: `Urgent Management Chat (${latest.fullName})`,
        desc: `#${latest.channel}: "${String(latest.message || '').slice(0, 70)}"`,
        page: 'chat',
        isRinging: true,
        unread: !read.has(`chat_urgent_${latest.id}`)
      });
    }
  } catch (e) {}

  return alerts.filter(a => !dismissed.has(a.id));
}

function updateNotificationBell(triggerAudio = false) {
  const bellBtn = document.getElementById('notifBellBtn');
  const badge = document.getElementById('notifBadge');
  if (!bellBtn || !badge) return;

  const alerts = collectSystemNotifications();
  const unreadAlerts = alerts.filter(a => a.unread);
  const urgentAlerts = unreadAlerts.filter(a => a.severity === 'urgent' || a.isRinging);

  if (unreadAlerts.length > 0) {
    badge.textContent = unreadAlerts.length > 99 ? '99+' : String(unreadAlerts.length);
    badge.style.display = 'grid';
  } else {
    badge.style.display = 'none';
  }

  bellBtn.classList.toggle('has-urgent', urgentAlerts.length > 0);
  bellBtn.classList.toggle('ringing', urgentAlerts.some(a => a.isRinging));

  if (triggerAudio && urgentAlerts.length > 0) {
    const state = loadNotifState();
    const nowTs = Date.now();
    const freshUrgent = urgentAlerts.find(a => {
      const last = state.lastChimeMap[a.id] || 0;
      return nowTs - last > 10 * 60 * 1000;
    });
    if (freshUrgent) {
      state.lastChimeMap[freshUrgent.id] = nowTs;
      saveNotifState(state);
      playAlarmChime('urgent');
    }
  }

  if (notifDropdownOpen) renderNotificationDropdown();
}

function renderNotificationDropdown() {
  const dd = document.getElementById('notifDropdown');
  if (!dd) return;
  const state = loadNotifState();
  const alerts = collectSystemNotifications();

  dd.innerHTML = `
    <div class="notif-head">
      <h4>🔔 Club Alarms &amp; Alerts (${alerts.length})</h4>
      <div class="notif-controls">
        <button type="button" class="notif-mini-btn ${state.soundEnabled ? 'active-sound' : 'muted-sound'}" onclick="toggleAlarmSound()" title="Toggle alarm chime sound">
          ${state.soundEnabled ? '🔊 Sound On' : '🔇 Muted'}
        </button>
        <button type="button" class="notif-mini-btn" onclick="testAlarmChime()" title="Test notification alarm chime">▶ Test</button>
        <button type="button" class="notif-mini-btn" onclick="openCreateAlarmModal()" title="Set a custom club alarm">+ Alarm</button>
      </div>
    </div>
    <div class="notif-list">
      ${alerts.length ? alerts.map(a => `
        <div class="notif-item ${a.severity} ${a.unread ? 'unread' : ''}">
          <div class="notif-icon">${a.icon}</div>
          <div class="notif-body">
            <div class="notif-title">
              <span>${esc(a.title)}</span>
              <span class="notif-sev ${a.severity}">${a.isRinging ? 'ALARM' : a.severity}</span>
            </div>
            <div class="notif-desc">${esc(a.desc)}</div>
            <div class="notif-actions">
              <button type="button" class="btn light small" style="padding:3px 8px;font-size:10px" onclick="handleNotifAction('${esc(a.id)}')">Open →</button>
              ${a.isCustomAlarm
                ? `<button type="button" class="btn red small" style="padding:3px 8px;font-size:10px" onclick="acknowledgeCustomAlarm('${esc(a.customAlarmId)}')">✓ Stop Alarm</button>`
                : `<button type="button" class="btn light small" style="padding:3px 8px;font-size:10px" onclick="dismissNotification('${esc(a.id)}')">Dismiss</button>`}
            </div>
          </div>
        </div>
      `).join('') : `
        <div style="text-align:center;padding:28px 16px;color:#64748b;font-size:12px">
          <div style="font-size:26px;margin-bottom:6px">✅</div>
          <b>All clear!</b> No active alarms or pending alerts right now.
        </div>`}
    </div>
    <div class="notif-foot">
      <button type="button" class="btn light small" onclick="markAllNotificationsRead()">✓ Mark all read</button>
      <button type="button" class="btn blue small" onclick="openCreateAlarmModal()">⏰ Schedule Club Alarm</button>
    </div>
  `;
}

function initNotificationBell() {
  const bellBtn = document.getElementById('notifBellBtn');
  const wrap = document.getElementById('notifWrap');
  const dd = document.getElementById('notifDropdown');
  if (!bellBtn || !dd) return;

  if (!bellBtn.dataset.wired) {
    bellBtn.dataset.wired = '1';
    bellBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notifDropdownOpen = !notifDropdownOpen;
      dd.style.display = notifDropdownOpen ? 'flex' : 'none';
      bellBtn.setAttribute('aria-expanded', notifDropdownOpen ? 'true' : 'false');
      if (notifDropdownOpen) renderNotificationDropdown();
    });

    document.addEventListener('click', (e) => {
      if (notifDropdownOpen && wrap && !wrap.contains(e.target)) {
        notifDropdownOpen = false;
        dd.style.display = 'none';
        bellBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }
}

function startAlarmMonitor() {
  if (alarmMonitorTimer) clearInterval(alarmMonitorTimer);
  alarmMonitorTimer = setInterval(() => {
    if (!currentUser) return;
    if (isConnectedToBackend) fetchChatMessagesFromApi();
    updateChatUnreadBadge();
    updateRequisitionBadge();
    updateNotificationBell(true);
  }, 15000);
}

function updateRequisitionBadge() {
  const badge = document.getElementById('navReqBadge');
  if (!badge || !currentUser) return;
  const normRole = normalizeRole(currentUser.role);
  const reqs = Array.isArray(db.requisitions) ? db.requisitions : [];
  let count = 0;
  if (normRole === 'Admin') {
    count = reqs.filter(r => r.status === 'Pending Approval').length;
  } else if (normRole === 'Treasurer') {
    count = reqs.filter(r => r.status === 'Approved' || r.status === 'Returned').length;
  }
  if (count > 0) {
    badge.textContent = count > 99 ? '99+' : String(count);
    badge.style.display = 'inline-block';
  } else {
    badge.style.display = 'none';
  }
}

window.openNotificationsPanel = function() {
  const bellBtn = document.getElementById('notifBellBtn');
  const dd = document.getElementById('notifDropdown');
  if (!dd) return;
  notifDropdownOpen = true;
  dd.style.display = 'flex';
  if (bellBtn) bellBtn.setAttribute('aria-expanded', 'true');
  renderNotificationDropdown();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.toggleAlarmSound = function() {
  const state = loadNotifState();
  state.soundEnabled = !state.soundEnabled;
  saveNotifState(state);
  if (state.soundEnabled) playAlarmChime('info', true);
  toast(state.soundEnabled ? '🔊 Notification alarm sound enabled.' : '🔇 Notification alarm sound muted.', 'info');
  renderNotificationDropdown();
};

window.testAlarmChime = function() {
  playAlarmChime('urgent', true);
  toast('🔔 Alarm chime tested!', 'info');
};

window.markAllNotificationsRead = function() {
  const state = loadNotifState();
  const alerts = collectSystemNotifications();
  const set = new Set(state.readIds);
  alerts.forEach(a => set.add(a.id));
  state.readIds = Array.from(set);
  saveNotifState(state);
  updateNotificationBell(false);
  if (page === 'dashboard') render();
};

window.dismissNotification = function(alertId) {
  const state = loadNotifState();
  if (!state.dismissedIds.includes(alertId)) state.dismissedIds.push(alertId);
  saveNotifState(state);
  updateNotificationBell(false);
  if (page === 'dashboard') render();
};

window.acknowledgeCustomAlarm = function(alarmId) {
  const alarms = loadAdminAlarms();
  const target = alarms.find(a => String(a.id) === String(alarmId));
  if (target) {
    target.acknowledged = true;
    saveAdminAlarms(alarms);
  }
  toast('Alarm stopped and acknowledged.', 'success');
  updateNotificationBell(false);
  if (page === 'dashboard') render();
};

window.handleNotifAction = function(alertId) {
  const alerts = collectSystemNotifications();
  const item = alerts.find(a => a.id === alertId);
  if (!item) return;

  const state = loadNotifState();
  if (!state.readIds.includes(alertId)) {
    state.readIds.push(alertId);
    saveNotifState(state);
  }

  notifDropdownOpen = false;
  const dd = document.getElementById('notifDropdown');
  if (dd) dd.style.display = 'none';

  if (item.actionFn === 'openChangeMyPasswordModal') {
    openChangeMyPasswordModal();
  } else if (item.reqId) {
    setPage('requisitions');
    setTimeout(() => openRequisitionViewModal(item.reqId), 40);
  } else if (item.page) {
    setPage(item.page);
    if (item.focusId) {
      setTimeout(() => {
        const el = document.getElementById(item.focusId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  }
  updateNotificationBell(false);
};

window.openCreateAlarmModal = function() {
  const modal = document.getElementById('modalRoot');
  if (!modal) return;
  const defaultDt = new Date(Date.now() + 5 * 60000);
  const localIso = new Date(defaultDt.getTime() - defaultDt.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

  modal.innerHTML = `
    <div class="modal-backdrop" id="modalBackdrop">
      <section class="modal" style="max-width:520px">
        <div class="modal-head">
          <h3>⏰ Set Club Alarm / Reminder</h3>
          <button class="btn light" type="button" id="closeAlarmModalBtn">✕ Close</button>
        </div>
        <form id="createAlarmForm">
          <div class="form-grid" style="grid-template-columns:1fr;gap:12px">
            <div class="field">
              <label>Alarm Title *</label>
              <input type="text" id="alarmTitleInput" required placeholder="e.g. Confirm ADFA Matchday Squad & Referees">
            </div>
            <div class="form-grid">
              <div class="field">
                <label>Trigger Date &amp; Time *</label>
                <input type="datetime-local" id="alarmTimeInput" required value="${localIso}">
              </div>
              <div class="field">
                <label>Priority *</label>
                <select id="alarmSeverityInput">
                  <option value="urgent">🚨 Urgent Alarm (Rings Bell + Chime)</option>
                  <option value="warning">⚠️ Warning Reminder</option>
                  <option value="info">ℹ️ Info Notice</option>
                </select>
              </div>
            </div>
            <div class="field">
              <label>Link to Portal Module</label>
              <select id="alarmTargetPageInput">
                <option value="dashboard">Dashboard</option>
                <option value="matches">Matches &amp; Fixtures</option>
                <option value="players">Players Management</option>
                <option value="contributions">Contributions &amp; Support</option>
                <option value="expenses">Expenses &amp; Budget</option>
                <option value="academy">Youth Academy</option>
                <option value="inquiries">Public Inquiries</option>
                <option value="profile">Club Profile &amp; SEO</option>
              </select>
            </div>
            <div class="field">
              <label>Notes (Optional)</label>
              <textarea id="alarmNotesInput" placeholder="Details for when the alarm rings..."></textarea>
            </div>
          </div>
          <div class="form-actions">
            <button type="button" class="btn light" id="cancelAlarmModalBtn">Cancel</button>
            <button type="submit" class="btn red">🔔 Save &amp; Arm Alarm</button>
          </div>
        </form>
      </section>
    </div>
  `;

  document.getElementById('closeAlarmModalBtn').onclick = () => { modal.innerHTML = ''; };
  document.getElementById('cancelAlarmModalBtn').onclick = () => { modal.innerHTML = ''; };
  document.getElementById('createAlarmForm').onsubmit = (e) => {
    e.preventDefault();
    const title = document.getElementById('alarmTitleInput').value.trim();
    const triggerAt = document.getElementById('alarmTimeInput').value;
    const severity = document.getElementById('alarmSeverityInput').value;
    const targetPage = document.getElementById('alarmTargetPageInput').value;
    const notes = document.getElementById('alarmNotesInput').value.trim();
    if (!title) return;

    const alarms = loadAdminAlarms();
    alarms.unshift({
      id: id(),
      title,
      triggerAt,
      severity,
      targetPage,
      notes,
      acknowledged: false,
      createdAt: new Date().toISOString()
    });
    saveAdminAlarms(alarms);
    logActivity('create', `Armed club alarm "${title}" (${severity})`);
    modal.innerHTML = '';
    toast(`⏰ Alarm "${title}" armed!`, 'success');
    updateNotificationBell(true);
    if (page === 'dashboard') render();
  };
};

// Navigation & Rendering
function setPage(p) {
  if (!canAccessPage(p)) {
    page = 'unauthorized';
  } else {
    page = p;
  }
  document.querySelectorAll('#navigation .nav-item').forEach(b => b.classList.toggle('active', b.dataset.page === page));
  render();
}

window.goToCmsDonations = function() {
  if (!canAccessPage('cms')) {
    toast('Access restricted: Only Admin and Treasurer can edit public donation accounts.', 'error');
    return;
  }
  page = 'cms';
  activeCmsTab = 'donations';
  document.querySelectorAll('#navigation .nav-item').forEach(b => b.classList.toggle('active', b.dataset.page === 'cms'));
  render();
  setTimeout(() => {
    const el = document.getElementById('cmsTabDonations');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 60);
};

window.goToCmsMatchCenter = function() {
  if (!canAccessPage('cms')) {
    toast('Access restricted: Only Admin and authorized officials can edit the public Match Center.', 'error');
    return;
  }
  page = 'cms';
  activeCmsTab = 'match';
  document.querySelectorAll('#navigation .nav-item').forEach(b => b.classList.toggle('active', b.dataset.page === 'cms'));
  render();
  setTimeout(() => {
    const el = document.getElementById('cmsTabMatch');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, 50);
};

window.goToCmsTeamLogos = function() {
  if (!canAccessPage('cms')) {
    toast('Access restricted: Only Admin and authorized officials can manage team logos.', 'error');
    return;
  }
  page = 'cms';
  activeCmsTab = 'match';
  document.querySelectorAll('#navigation .nav-item').forEach(b => b.classList.toggle('active', b.dataset.page === 'cms'));
  render();
  setTimeout(() => {
    const el = document.getElementById('cmsTeamLogosSection');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 60);
};

window.goToCmsSocial = function() {
  if (!canAccessPage('cms')) {
    toast('Access restricted: Only Admin and authorized officials can edit social media links.', 'error');
    return;
  }
  page = 'cms';
  activeCmsTab = 'social';
  document.querySelectorAll('#navigation .nav-item').forEach(b => b.classList.toggle('active', b.dataset.page === 'cms'));
  render();
  setTimeout(() => {
    const el = document.getElementById('cmsTabSocial');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 60);
};

window.goToCmsBulletins = function() {
  if (!canAccessPage('cms')) {
    toast('Access restricted: Only Admin and authorized officials can edit bulletins.', 'error');
    return;
  }
  page = 'cms';
  activeCmsTab = 'bulletins';
  document.querySelectorAll('#navigation .nav-item').forEach(b => b.classList.toggle('active', b.dataset.page === 'cms'));
  render();
  setTimeout(() => {
    const el = document.getElementById('cmsTabBulletins');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 60);
};

function render() {
  const root = document.getElementById('pageRoot');
  if (!root) return;

  if (page === 'unauthorized') root.innerHTML = accessDeniedHTML();
  else if (page === 'dashboard') root.innerHTML = dashboardHTML();
  else if (page === 'chat') root.innerHTML = chatHTML();
  else if (page === 'profile') root.innerHTML = profileHTML();
  else if (page === 'inquiries') root.innerHTML = inquiriesHTML();
  else if (page === 'reports') root.innerHTML = reportsHTML();
  else if (page === 'requisitions') root.innerHTML = requisitionsHTML();
  else if (page === 'audit') root.innerHTML = auditLogHTML();
  else if (page === 'settings') root.innerHTML = settingsHTML();
  else if (page === 'cms') root.innerHTML = cmsHTML();
  else root.innerHTML = moduleHTML(page);

  wireCommon();
  wirePage();
  updateRequisitionBadge();
  updateNotificationBell(false);
}

function accessDeniedHTML() {
  return `
    <div class="access-denied-box">
      <h3>🚫 Access Restricted</h3>
      <p>Your assigned role (<b>${esc(currentUser.role)}</b>) is not authorized to view or edit this module.</p>
      <button class="btn red" onclick="setPage('dashboard')">Return to My Dashboard</button>
    </div>`;
}

// Financial Computations
function allOutstanding() {
  return db.contributions.reduce((s, r) => s + Math.max(0, num(r.amount) - num(r.paid)), 0);
}
function totalIncome() {
  return db.contributions.reduce((s, r) => s + num(r.paid), 0) + db.sponsors.reduce((s, r) => s + num(r.received), 0);
}
function totalExpenses() {
  return db.expenses.reduce((s, r) => s + num(r.amount), 0);
}
function balance() {
  return totalIncome() - totalExpenses();
}
function resultCounts() {
  const a = db.matches.filter(m => m.status === 'Played' && m.daystarGoals !== '' && m.opponentGoals !== '');
  return a.reduce((o, m) => {
    const x = num(m.daystarGoals), y = num(m.opponentGoals);
    o[x > y ? 'W' : x === y ? 'D' : 'L']++;
    return o;
  }, { W: 0, D: 0, L: 0 });
}

// Dashboard tailored strictly by Role
function dashboardHTML() {
  const r = normalizeRole(currentUser.role);

  if (r === 'Treasurer') {
    return treasurerDashboardHTML();
  } else if (r === 'Team Manager') {
    return managerDashboardHTML();
  } else if (r === 'Secretary') {
    return secretaryDashboardHTML();
  } else if (r === 'Admin') {
    return superAdminDashboardHTML();
  } else if (r === 'Chairman' || r === 'Head of Trustees') {
    return oversightDashboardHTML();
  } else {
    return viewerDashboardHTML();
  }
}

// Read-only dashboard for Chairman and Head of Trustees
function oversightDashboardHTML() {
  const rc = resultCounts();
  const recent = [...db.matches]
    .filter(x => x.status === 'Played')
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 5);

  const upcoming = [...db.matches]
    .filter(x => x.status === 'Scheduled')
    .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
    .slice(0, 5);

  const outstanding = allOutstanding();
  const sponsorOutstanding = (db.sponsors || []).reduce(
    (sum, r) => sum + Math.max(0, num(r.pledged) - num(r.received)), 0
  );

  return `
    <div class="page-heading">
      <div>
        <h2>Club Oversight Dashboard</h2>
        <p>Welcome, ${esc(currentUser.fullName)} · ${esc(currentUser.title)} · Read-only oversight</p>
      </div>
      <div class="heading-actions">
        <span class="status-chip"><span class="live-dot warn"></span> Oversight Access</span>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi green">
        <div class="kpi-label">Total Club Income</div>
        <div class="kpi-value" style="font-size:20px">${fmtMoney(totalIncome())}</div>
        <div class="kpi-note">Contributions and sponsor receipts</div>
      </div>
      <div class="kpi red">
        <div class="kpi-label">Total Expenses</div>
        <div class="kpi-value" style="font-size:20px">${fmtMoney(totalExpenses())}</div>
        <div class="kpi-note">${(db.expenses || []).length} recorded expense entries</div>
      </div>
      <div class="kpi gold">
        <div class="kpi-label">Recorded Balance</div>
        <div class="kpi-value" style="font-size:20px">${fmtMoney(balance())}</div>
        <div class="kpi-note">Income less recorded expenses</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Outstanding Collections</div>
        <div class="kpi-value" style="font-size:20px">${fmtMoney(outstanding + sponsorOutstanding)}</div>
        <div class="kpi-note">Member and sponsor commitments</div>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi">
        <div class="kpi-label">Registered Members</div>
        <div class="kpi-value">${(db.members || []).length}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Squad Players</div>
        <div class="kpi-value">${(db.players || []).length}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Academy Scholars</div>
        <div class="kpi-value">${(db.academy || []).length}</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Club Activities</div>
        <div class="kpi-value">${(db.activities || []).length}</div>
      </div>
    </div>

    <div class="dashboard-grid" style="grid-template-columns:1fr 1fr">
      <section class="panel">
        <div class="panel-head">
          <h3>Recent Match Results</h3>
          <button class="btn light small" data-goto="matches">View Matches</button>
        </div>
        ${recent.length ? `
          <div class="match-list">
            ${recent.map(m => {
              const g = num(m.daystarGoals), o = num(m.opponentGoals);
              const cls = g > o ? 'win' : g < o ? 'loss' : '';
              return `
                <div class="match-row">
                  <span>${fmtDate(m.date)}</span>
                  <div><b>${esc(m.opponent)}</b><small>${esc(m.venue || m.competition || 'Match')}</small></div>
                  <span class="score ${cls}">${g} - ${o}</span>
                </div>`;
            }).join('')}
          </div>` : '<div class="empty-state">No match results recorded yet.</div>'}
      </section>

      <section class="panel">
        <div class="panel-head">
          <h3>Upcoming Matches</h3>
          <button class="btn light small" data-goto="activities">View Activities</button>
        </div>
        ${upcoming.length ? `
          <div class="match-list">
            ${upcoming.map(m => `
              <div class="match-row" style="grid-template-columns:85px 1fr">
                <span>${fmtDate(m.date)}</span>
                <div><b>vs ${esc(m.opponent)}</b><small>${esc(m.venue || 'Alua Playground')} · ${esc(m.competition || 'Fixture')}</small></div>
              </div>`).join('')}
          </div>` : '<div class="empty-state">No upcoming matches scheduled.</div>'}
      </section>
    </div>

    <section class="panel">
      <div class="panel-head">
        <h3>Management and Financial Reports</h3>
        <button class="btn light small" data-goto="reports">Open Reports</button>
      </div>
      <p class="muted">You can review club financial records, operations and management discussions. Editing records, managing user accounts and changing system settings are not available to oversight roles.</p>
      <p><b>Match record:</b> ${rc.W} wins · ${rc.D} draws · ${rc.L} losses</p>
    </section>`;
}

// 5. Read-Only Viewer Dashboard (Zero financial, admin, or audit exposure)
function viewerDashboardHTML() {
  const activePlayers = db.players.filter(x => x.status === 'Active').length;
  const rc = resultCounts();
  const recent = [...db.matches].filter(x => x.status === 'Played').sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);
  const upcoming = [...db.matches].filter(x => x.status === 'Scheduled').sort((a, b) => (a.date || '').localeCompare(b.date || '')).slice(0, 5);

  return `
    <div class="page-heading">
      <div>
        <h2>Welcome, ${esc(currentUser.fullName)}</h2>
        <p>👁️ ${esc(currentUser.title)} · Read-Only Club Overview · ${esc(db.profile.clubName)}</p>
      </div>
      <div class="heading-actions">
        <span class="status-chip"><span class="live-dot warn"></span> Read-Only Access</span>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi">
        <div class="kpi-label">Registered Squad Players</div>
        <div class="kpi-value">${db.players.length}</div>
        <div class="kpi-note">${activePlayers} active players</div>
      </div>
      <div class="kpi green">
        <div class="kpi-label">Youth Academy Scholars</div>
        <div class="kpi-value">${db.academy.length}</div>
        <div class="kpi-note">U-12 through U-20 divisions</div>
      </div>
      <div class="kpi gold">
        <div class="kpi-label">Match Record</div>
        <div class="kpi-value" style="font-size:22px">${rc.W}W · ${rc.D}D · ${rc.L}L</div>
        <div class="kpi-note">Played fixtures</div>
      </div>
      <div class="kpi red">
        <div class="kpi-label">Club Activities</div>
        <div class="kpi-value">${db.activities.length}</div>
        <div class="kpi-note">Community & club events</div>
      </div>
    </div>

    <div class="dashboard-grid" style="grid-template-columns:1fr 1fr">
      <section class="panel">
        <div class="panel-head">
          <h3>Recent Match Results</h3>
          <button class="btn light small" data-goto="matches">View Fixtures</button>
        </div>
        ${recent.length ? `
          <div class="match-list">
            ${recent.map(m => {
              const g = num(m.daystarGoals), o = num(m.opponentGoals);
              const cls = g > o ? 'win' : g < o ? 'loss' : '';
              return `
                <div class="match-row">
                  <span>${fmtDate(m.date)}</span>
                  <div><b>${esc(m.opponent)}</b><small>${esc(m.venue || m.competition || 'Match')}</small></div>
                  <span class="score ${cls}">${g} - ${o}</span>
                </div>`;
            }).join('')}
          </div>` : '<div class="empty-state"><b>No match results recorded yet.</b></div>'}
      </section>

      <section class="panel">
        <div class="panel-head">
          <h3>Upcoming Scheduled Matches</h3>
          <button class="btn light small" data-goto="activities">Activities</button>
        </div>
        ${upcoming.length ? `
          <div class="match-list">
            ${upcoming.map(m => `
              <div class="match-row" style="grid-template-columns:85px 1fr">
                <span>${fmtDate(m.date)}</span>
                <div><b>vs ${esc(m.opponent)}</b><small>${esc(m.venue || 'Alua Playground')} · ${esc(m.competition || 'Fixture')}</small></div>
              </div>`).join('')}
          </div>` : '<div class="empty-state"><b>No upcoming matches scheduled yet.</b></div>'}
      </section>
    </div>`;
}

// Public Contact Inquiries Desk (Admin & Secretary)
function loadContactInquiries() {
  try {
    const raw = localStorage.getItem(CONTACT_INQUIRIES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveContactInquiries(list) {
  try {
    localStorage.setItem(CONTACT_INQUIRIES_KEY, JSON.stringify(list));
  } catch (e) {}
}

function inquiriesHTML() {
  if (!canAccessPage('inquiries')) return accessDeniedHTML();
  const list = loadContactInquiries();
  const unreadCount = list.filter(x => x.status !== 'Resolved').length;
  const editable = canEdit('inquiries');

  return `
    <div class="page-heading">
      <div>
        <h2>✉️ Public Website Inquiries</h2>
        <p>Messages submitted through the "Contact Secretariat" modal on the public website.</p>
      </div>
      <div class="heading-actions">
        <span class="status-chip"><span class="live-dot ${unreadCount ? 'warn' : ''}"></span> ${unreadCount} Open Inquiry(s)</span>
      </div>
    </div>

    <section class="panel">
      <div class="panel-head">
        <h3>Secretariat Inbox (${list.length})</h3>
      </div>
      ${list.length ? `
        <div style="display:grid;gap:12px">
          ${list.map(inq => {
            const isResolved = inq.status === 'Resolved';
            const cleanDigits = String(inq.contact || '').replace(/[^0-9]/g, '');
            const replyLink = inq.contact && inq.contact.includes('@')
              ? `mailto:${encodeURIComponent(inq.contact)}?subject=${encodeURIComponent('Re: ' + (inq.subject || 'Daystar United FC Inquiry'))}`
              : (cleanDigits ? `https://wa.me/${cleanDigits}` : '');
            return `
              <div style="border:1px solid var(--line);border-left:4px solid ${isResolved ? '#16a34a' : 'var(--red)'};border-radius:8px;padding:14px;background:${isResolved ? '#f8fafc' : '#fff'}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px">
                  <div>
                    <strong style="color:var(--navy);font-size:13px">${esc(inq.name)}</strong>
                    <span class="muted" style="font-size:11px;margin-left:8px">📞/✉️ ${esc(inq.contact)}</span>
                  </div>
                  <div style="display:flex;gap:8px;align-items:center">
                    <span class="audit-badge ${isResolved ? 'create' : 'update'}">${esc(inq.status || 'Unread')}</span>
                    <small class="muted">${fmtTime(inq.submittedAt)}</small>
                  </div>
                </div>
                <div style="font-size:11px;font-weight:700;color:var(--red);margin-bottom:6px">Subject: ${esc(inq.subject || 'General Inquiry')}</div>
                <p style="margin:0 0 10px;font-size:12px;color:var(--ink);line-height:1.55;white-space:pre-line">${esc(inq.message)}</p>
                <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">
                  ${replyLink ? `<a href="${esc(replyLink)}" target="_blank" rel="noopener noreferrer" class="btn light small">↩ Reply</a>` : ''}
                  ${editable ? `<button type="button" class="btn ${isResolved ? 'light' : 'green'} small" onclick="toggleInquiryStatus('${esc(inq.id)}')">${isResolved ? 'Reopen' : '✓ Mark Resolved'}</button>` : ''}
                  ${editable ? `<button type="button" class="btn danger small" onclick="deleteInquiry('${esc(inq.id)}')">🗑️ Delete</button>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : '<div class="empty-state"><b>No public inquiries yet</b>Messages submitted via the Contact Secretariat form on the public website will appear here.</div>'}
    </section>`;
}

window.toggleInquiryStatus = function(inqId) {
  const list = loadContactInquiries();
  const target = list.find(x => x.id === inqId);
  if (!target) return;
  target.status = target.status === 'Resolved' ? 'Unread' : 'Resolved';
  saveContactInquiries(list);
  logActivity('update', `Marked public inquiry from ${target.name} as ${target.status}`);
  render();
};

window.deleteInquiry = function(inqId) {
  if (!confirm('Delete this inquiry message?')) return;
  const list = loadContactInquiries().filter(x => x.id !== inqId);
  saveContactInquiries(list);
  toast('Inquiry deleted.');
  render();
};

let reqInitialFilter = '';

window.openRequisitionsFiltered = function(statusFilter = '') {
  reqInitialFilter = statusFilter;
  setPage('requisitions');
};

function requisitionApprovalStatusCardHTML(isAdmin) {
  const reqs = Array.isArray(db.requisitions) ? db.requisitions : [];
  const pending = reqs.filter(r => r.status === 'Pending Approval');
  const approved = reqs.filter(r => r.status === 'Approved');
  const returned = reqs.filter(r => r.status === 'Returned');
  const drafts = reqs.filter(r => r.status === 'Draft');
  const displayRows = [...pending, ...returned, ...approved, ...drafts].slice(0, 6);
  const unreadNotifs = collectSystemNotifications().filter(a => a.unread).length;

  return `
    <section class="panel" style="border-top:3px solid #c8001a">
      <div class="panel-head">
        <div>
          <h3>📑 Matchday Requisition Approval Status &amp; Alarms</h3>
          <div class="panel-sub">${isAdmin ? 'Live queue of Treasury matchday requisitions awaiting your approval stamp &amp; PDF sign-off.' : 'Track Admin approval status, download stamped PDFs, or revise returned requisitions.'}</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <button type="button" class="btn light small" onclick="openNotificationsPanel()">🔔 Notifications${unreadNotifs ? ` (${unreadNotifs})` : ''}</button>
          <button type="button" class="btn light small" onclick="testAlarmChime()">🔊 Test Alarm</button>
          <button type="button" class="btn red small" onclick="openRequisitionFormModal()">＋ New Requisition</button>
          <button type="button" class="btn blue small" onclick="openRequisitionsFiltered('')">All Requisitions →</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0 14px">
        <button type="button" onclick="openRequisitionsFiltered('Pending Approval')" style="text-align:left;cursor:pointer;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:10px 12px">
          <div style="font-size:10.5px;font-weight:800;color:#b45309;text-transform:uppercase">⏳ Pending Approval</div>
          <div style="font-size:20px;font-weight:900;color:#92400e;margin-top:2px">${pending.length}</div>
        </button>
        <button type="button" onclick="openRequisitionsFiltered('Approved')" style="text-align:left;cursor:pointer;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:10px 12px">
          <div style="font-size:10.5px;font-weight:800;color:#15803d;text-transform:uppercase">✅ Approved &amp; Stamped</div>
          <div style="font-size:20px;font-weight:900;color:#166534;margin-top:2px">${approved.length}</div>
        </button>
        <button type="button" onclick="openRequisitionsFiltered('Returned')" style="text-align:left;cursor:pointer;background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:10px 12px">
          <div style="font-size:10.5px;font-weight:800;color:#b91c1c;text-transform:uppercase">↩ Returned</div>
          <div style="font-size:20px;font-weight:900;color:#991b1b;margin-top:2px">${returned.length}</div>
        </button>
        <button type="button" onclick="openRequisitionsFiltered('Draft')" style="text-align:left;cursor:pointer;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:10px 12px">
          <div style="font-size:10.5px;font-weight:800;color:#475569;text-transform:uppercase">📝 Drafts</div>
          <div style="font-size:20px;font-weight:900;color:#334155;margin-top:2px">${drafts.length}</div>
        </button>
      </div>

      ${displayRows.length ? `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Req. No</th>
                <th>Matchday</th>
                <th>Total</th>
                <th>Approval Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${displayRows.map(r => {
                const total = num(r.totalAmount ?? computeRequisitionTotal(r.items));
                const canModify = r.status === 'Draft' || r.status === 'Returned' || (isAdmin && r.status !== 'Approved');
                return `
                  <tr>
                    <td><b>${esc(r.reqNo)}</b></td>
                    <td><b>${esc(r.matchTitle)}</b><br><small class="muted">${fmtDate(r.matchDate)} · ${esc(r.venue || '')}</small></td>
                    <td><b>${fmtMoney(total)}</b></td>
                    <td>${requisitionStatusPill(r.status)}${r.status === 'Approved' && r.approvalCode ? `<br><small style="color:#15803d;font-weight:700">${esc(r.approvalCode)}</small>` : ''}</td>
                    <td class="row-actions">
                      <button type="button" class="icon-btn" onclick="openRequisitionViewModal('${esc(r.id)}')">👁️ ${isAdmin && r.status === 'Pending Approval' ? 'Review' : 'View'}</button>
                      ${isAdmin && r.status === 'Pending Approval' ? `<button type="button" class="icon-btn" style="color:#15803d;font-weight:800" onclick="approveRequisition('${esc(r.id)}')">✅ Approve</button>` : ''}
                      ${isAdmin && r.status === 'Pending Approval' ? `<button type="button" class="icon-btn" style="color:#b91c1c" onclick="returnRequisition('${esc(r.id)}')">↩ Return</button>` : ''}
                      ${canModify ? `<button type="button" class="icon-btn" style="color:#0369a1;font-weight:700" onclick="openRequisitionFormModal('${esc(r.id)}')">✏️ Edit</button>` : ''}
                      ${(r.status === 'Draft' || r.status === 'Returned') ? `<button type="button" class="icon-btn" style="color:#c8001a;font-weight:700" onclick="submitRequisitionToAdmin('${esc(r.id)}')">📤 Submit</button>` : ''}
                      <button type="button" class="icon-btn" style="color:#b91c1c;font-weight:800" onclick="downloadRequisitionPDF('${esc(r.id)}')" title="Download PDF">⬇ PDF</button>
                      <button type="button" class="icon-btn" onclick="printRequisitionDocument('${esc(r.id)}')" title="Print Requisition">🖨️ Print</button>
                      ${r.status === 'Approved' && !r.postedExpenseId ? `<button type="button" class="icon-btn" style="color:#0369a1;font-weight:700" onclick="postRequisitionToExpenses('${esc(r.id)}')" title="Record into Expenses">📒 Expense</button>` : ''}
                    </td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>` : `
        <div class="empty-state">
          <b>No matchday requisitions created yet</b>
          ${isAdmin ? 'Submitted requisitions from the Treasurer will trigger an alarm here for your approval.' : 'Click "＋ New Requisition" to prepare a matchday item list and submit it to Admin.'}
        </div>`}
    </section>`;
}

let adminFeaturedPlayerId = '';

window.switchPortalPlayerTab = function(tabName, btnEl) {
  const root = btnEl?.closest('.ars-player-profile');
  if (!root) return;
  root.querySelectorAll('.ars-player-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
  root.querySelectorAll('[data-tab-panel]').forEach(p => {
    p.style.display = p.dataset.tabPanel === tabName ? '' : 'none';
  });
};

window.selectAdminFeaturedPlayer = function(playerId) {
  adminFeaturedPlayerId = String(playerId || '');
  const mount = document.getElementById('adminArsenalPreviewMount');
  const pl = (db.players || []).find(p => String(p.id) === adminFeaturedPlayerId) || (db.players || [])[0];
  if (mount && pl) {
    mount.innerHTML = renderArsenalPlayerProfileHTML(pl, { showEditBar: true });
    wireCommon();
  }
};

function renderArsenalPlayerProfileHTML(pl, opts = {}) {
  const isAdmin = normalizeRole(currentUser?.role) === 'Admin';
  const photoSrc = pl.photo ? safeUrl(pl.photo, '') : '';
  const initials = playerInitials(pl.fullName);
  const nameParts = String(pl.fullName || 'Daystar Player').trim().split(/\s+/).filter(Boolean);
  const firstName = nameParts.length > 1 ? nameParts.slice(0, -1).join(' ') : 'DAYSTAR';
  const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : (nameParts[0] || 'PLAYER');
  const jerseyTxt = pl.jersey ? String(pl.jersey).padStart(2, '0') : '—';
  const statusCls = String(pl.status || 'Active').toLowerCase().replace(/[^a-z]/g, '');
  const bioText = pl.bio || pl.notes || `${pl.fullName} represents Daystar United FC with discipline, commitment, and pride at Alua Primary School Playground.`;
  const bioParagraphs = String(bioText).split(/\n+/).map(s => s.trim()).filter(Boolean);
  const clubName = db.profile?.clubName || 'Daystar United FC';

  return `
    <div class="ars-player-profile">
      <div class="ars-player-hero">
        <div class="ars-player-hero-watermark" aria-hidden="true">${esc(jerseyTxt)}</div>
        <div class="ars-player-hero-copy">
          <div class="ars-player-kicker">
            <span>⚽ ${esc((pl.position || 'Player').toUpperCase())}</span>
            <span>·</span>
            <span>${esc((pl.team || 'Senior').toUpperCase())} FIRST TEAM</span>
          </div>
          <div class="ars-player-number-badge">#${esc(pl.jersey || '—')}</div>
          <h4 class="ars-player-name-stack">
            <span class="ars-player-first">${esc(firstName)}</span>
            <span class="ars-player-last">${esc(lastName)}</span>
          </h4>
          <div class="ars-player-hero-tags">
            <span class="ars-player-tag">🇺🇬 ${esc(pl.nationality || 'Ugandan')}</span>
            <span class="ars-player-tag">🛡️ ${esc(pl.roleTitle || pl.position || 'First Team')}</span>
            <span class="player-status-pill ${esc(statusCls)}">${esc(pl.status || 'Active')}</span>
          </div>
          ${pl.quote ? `<blockquote class="ars-player-quote">“${esc(pl.quote)}”</blockquote>` : ''}
        </div>
        <div class="ars-player-hero-portrait">
          <div class="ars-player-portrait-box">
            ${photoSrc
              ? `<img src="${esc(photoSrc)}" alt="${esc(pl.fullName)} portrait">`
              : `<span class="ars-player-portrait-monogram">${esc(initials)}</span>`}
          </div>
        </div>
      </div>

      <div class="ars-player-tabs" role="tablist">
        <button type="button" class="ars-player-tab active" data-tab="profile" onclick="switchPortalPlayerTab('profile', this)">Profile</button>
        <button type="button" class="ars-player-tab" data-tab="stats" onclick="switchPortalPlayerTab('stats', this)">Stats</button>
        <button type="button" class="ars-player-tab" data-tab="bio" onclick="switchPortalPlayerTab('bio', this)">Biography</button>
        ${opts.showEditBar && isAdmin ? `
          <div style="margin-left:auto;display:flex;gap:6px;padding:6px 0">
            <button type="button" class="btn small" data-edit="players" data-id="${esc(pl.id)}">📷 Edit Photo, Stats &amp; Bio</button>
            <a href="squad.html?player=${encodeURIComponent(pl.fullName || '')}" target="_blank" rel="noopener" class="btn light small">🌐 Public Profile ↗</a>
          </div>
        ` : ''}
      </div>

      <div class="ars-player-panel-body">
        <div data-tab-panel="profile">
          <div class="ars-player-facts-grid">
            <div class="ars-player-fact"><span>Born</span><strong>${pl.dob ? fmtDate(pl.dob) : '—'}${pl.birthplace ? ` · ${esc(pl.birthplace)}` : ''}</strong></div>
            <div class="ars-player-fact"><span>Joined</span><strong>${pl.joined ? fmtDate(pl.joined) : '—'}</strong></div>
            <div class="ars-player-fact"><span>Position</span><strong>${esc(pl.roleTitle || pl.position || '—')}</strong></div>
            <div class="ars-player-fact"><span>Squad Number</span><strong>#${esc(pl.jersey || '—')}</strong></div>
            <div class="ars-player-fact"><span>Nationality</span><strong>${esc(pl.nationality || 'Ugandan')}</strong></div>
            <div class="ars-player-fact"><span>Height / Foot</span><strong>${esc(pl.height || '180 cm')} · ${esc(pl.preferredFoot || 'Right')}</strong></div>
            <div class="ars-player-fact"><span>Previous Clubs</span><strong>${esc(pl.previousClubs || 'Daystar Youth Academy')}</strong></div>
            <div class="ars-player-fact"><span>Registration ID</span><strong>${esc(pl.playerId || '—')}</strong></div>
          </div>

          <div class="ars-player-stats-grid">
            <div class="ars-player-stat-box"><span>Appearances</span><b>${num(pl.appearances)}</b></div>
            <div class="ars-player-stat-box accent"><span>Goals</span><b>${num(pl.goals)}</b></div>
            <div class="ars-player-stat-box"><span>Assists</span><b>${num(pl.assists)}</b></div>
            <div class="ars-player-stat-box gold"><span>Clean Sheets</span><b>${num(pl.cleanSheets)}</b></div>
            <div class="ars-player-stat-box"><span>Minutes Played</span><b>${num(pl.minutesPlayed).toLocaleString()}</b></div>
          </div>
        </div>

        <div data-tab-panel="stats" style="display:none">
          <div class="ars-player-stats-grid">
            <div class="ars-player-stat-box"><span>Appearances</span><b>${num(pl.appearances)}</b></div>
            <div class="ars-player-stat-box accent"><span>Goals</span><b>${num(pl.goals)}</b></div>
            <div class="ars-player-stat-box"><span>Assists</span><b>${num(pl.assists)}</b></div>
            <div class="ars-player-stat-box gold"><span>Clean Sheets</span><b>${num(pl.cleanSheets)}</b></div>
            <div class="ars-player-stat-box"><span>Minutes Played</span><b>${num(pl.minutesPlayed).toLocaleString()}</b></div>
          </div>
          <div class="notice" style="background:#f8fafc;border-color:var(--line);color:var(--ink)">
            <b>Season Output Summary:</b> ${esc(pl.fullName)} has logged <b>${num(pl.appearances)}</b> appearance(s), <b>${num(pl.goals)}</b> goal(s), <b>${num(pl.assists)}</b> assist(s), and <b>${num(pl.minutesPlayed).toLocaleString()}</b> minute(s) for ${esc(clubName)} this campaign.
          </div>
        </div>

        <div data-tab-panel="bio" style="display:none">
          <div class="ars-player-bio-layout">
            <div class="ars-player-bio-copy">
              <h4>Player Biography &amp; Career Story</h4>
              ${bioParagraphs.map(p => `<p>${esc(p)}</p>`).join('')}
            </div>
            <div class="ars-player-club-card">
              <h4>Club Dossier</h4>
              <div style="display:grid;gap:9px;font-size:12px">
                <div><span class="muted">Current Club:</span> <b>${esc(clubName)}</b></div>
                <div><span class="muted">Previous Clubs:</span> <b>${esc(pl.previousClubs || 'Daystar Youth Academy')}</b></div>
                <div><span class="muted">Contact:</span> <b>${esc(pl.phone || 'Club Secretariat')}</b></div>
                ${pl.notes ? `<div><span class="muted">Internal Notes:</span><br><span>${esc(pl.notes)}</span></div>` : ''}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`;
}

// 1. Super Admin / CEO Dashboard (Full Oversight + Brand/SEO Identity + Live Alarms)
function adminDashboardPlayersSectionHTML() {
  const players = Array.isArray(db.players) ? db.players : [];
  const withPhotoCount = players.filter(p => !!p.photo).length;
  const sortedPlayers = [...players].sort((a, b) => (num(a.jersey) || 999) - (num(b.jersey) || 999));
  const featured = sortedPlayers.find(p => String(p.id) === String(adminFeaturedPlayerId)) || sortedPlayers[0] || null;
  if (featured) adminFeaturedPlayerId = String(featured.id);

  return `
    <section class="panel" id="adminPlayersShowcase" style="border-top:3px solid var(--red)">
      <div class="panel-head">
        <div>
          <h3>📸 Squad Player Profiles &amp; Official Portraits (Arsenal Reference Layout)</h3>
          <div class="panel-sub">Full Admin authority over player photos, bio facts, season stats &amp; public squad sync (${players.length} total · ${withPhotoCount} with photo).</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <span class="admin-authority-pill">Admin Authority</span>
          ${!players.length ? `<button type="button" class="btn blue small" onclick="importDefaultSquadToPlayers()">📥 Import Default Squad</button>` : ''}
          <button type="button" class="btn red small" data-new="players">＋ Add Player &amp; Photo</button>
          <button type="button" class="btn light small" data-goto="players">Full Register (${players.length}) →</button>
        </div>
      </div>

      ${featured ? `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px;padding:10px 12px;background:#f8fafc;border:1px solid var(--line);border-radius:9px">
          <label for="adminPlayerPreviewSelect" style="font-size:11.5px;font-weight:800;color:var(--navy);margin:0">🌟 Live Player Profile Inspector (Synced to Public Squad Page):</label>
          <select id="adminPlayerPreviewSelect" class="filter" style="min-width:230px;padding:7px 10px;font-size:12px" onchange="selectAdminFeaturedPlayer(this.value)">
            ${sortedPlayers.map(p => `<option value="${esc(p.id)}" ${String(p.id) === String(featured.id) ? 'selected' : ''}>#${esc(p.jersey || '—')} ${esc(p.fullName)} (${esc(p.position || 'Player')})</option>`).join('')}
          </select>
        </div>
        <div id="adminArsenalPreviewMount" style="margin-bottom:18px">
          ${renderArsenalPlayerProfileHTML(featured, { showEditBar: true })}
        </div>

        <div class="panel-head" style="margin-top:4px;margin-bottom:10px">
          <h4 style="margin:0;font-size:13px;color:var(--navy);font-weight:800">All Squad Player Cards (${sortedPlayers.length})</h4>
          <a href="squad.html" target="_blank" rel="noopener" class="btn light small">🌐 Open Public Squad Page ↗</a>
        </div>
        <div class="admin-players-grid">
          ${sortedPlayers.map(pl => {
            const photoSrc = pl.photo ? safeUrl(pl.photo, '') : '';
            const statusCls = String(pl.status || 'Active').toLowerCase().replace(/[^a-z]/g, '');
            const initials = playerInitials(pl.fullName);
            return `
              <article class="admin-player-card">
                <div class="admin-player-banner">
                  <div class="admin-player-avatar">
                    ${photoSrc ? `<img src="${esc(photoSrc)}" alt="${esc(pl.fullName)} portrait">` : esc(initials)}
                  </div>
                  <div class="admin-player-head">
                    <b title="${esc(pl.fullName)}">${esc(pl.fullName || 'Unnamed Player')}</b>
                    <small>${esc(pl.roleTitle || pl.position || 'Player')} · ${esc(pl.team || 'Senior')}</small>
                  </div>
                  <span class="admin-player-jersey">#${esc(pl.jersey || '—')}</span>
                </div>
                <div class="admin-player-body">
                  <div class="admin-player-meta">
                    <span class="player-status-pill ${esc(statusCls)}">${esc(pl.status || 'Active')}</span>
                    <span class="muted">Apps: <b>${num(pl.appearances)}</b> · G: <b>${num(pl.goals)}</b></span>
                  </div>
                  <div class="muted" style="font-size:10.5px">
                    ${esc(pl.nationality || 'Ugandan')}${pl.joined ? ` · Joined ${fmtDate(pl.joined)}` : ''}
                  </div>
                </div>
                <div class="admin-player-foot">
                  <button type="button" class="btn light small" onclick="openPortalPlayerProfileModal('${esc(pl.id)}')">👁️ Profile</button>
                  <button type="button" class="btn small" data-edit="players" data-id="${esc(pl.id)}">📷 Edit / Photo</button>
                </div>
              </article>`;
          }).join('')}
        </div>
      ` : `
        <div class="empty-state" style="padding:26px 14px">
          <b>No player profiles registered yet</b>
          <p class="muted" style="margin:0 0 12px">Add senior or development squad players with official profile pictures under Admin authority, or import the default first-team squad.</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
            <button type="button" class="btn red" data-new="players">📸 Register First Player &amp; Photo</button>
            <button type="button" class="btn blue" onclick="importDefaultSquadToPlayers()">📥 Import Default First-Team Squad</button>
          </div>
        </div>
      `}
    </section>`;
}

window.openPortalPlayerProfileModal = function(playerId) {
  const pl = (db.players || []).find(x => String(x.id) === String(playerId));
  if (!pl) return;
  const isAdmin = normalizeRole(currentUser?.role) === 'Admin';
  const modal = document.getElementById('modalRoot');
  modal.innerHTML = `
    <div class="modal-backdrop" id="modalBackdrop">
      <section class="modal" style="max-width:860px;padding:16px">
        <div class="modal-head" style="margin-bottom:12px">
          <h3>⚽ Official Player Profile</h3>
          <button class="btn light" type="button" id="closeModal">✕ Close</button>
        </div>
        ${renderArsenalPlayerProfileHTML(pl, { showEditBar: false })}
        <div class="form-actions" style="margin-top:14px">
          <a href="squad.html?player=${encodeURIComponent(pl.fullName || '')}" target="_blank" rel="noopener" class="btn light">🌐 Open Public Profile ↗</a>
          <button type="button" class="btn light" id="closePlayerViewBtn">Close</button>
          ${isAdmin ? `<button type="button" class="btn red" id="editPlayerFromViewBtn">📷 Edit Profile, Photo &amp; Stats</button>` : ''}
        </div>
      </section>
    </div>`;
  const close = () => modal.innerHTML = '';
  document.getElementById('closeModal').onclick = close;
  document.getElementById('closePlayerViewBtn').onclick = close;
  document.getElementById('modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop') close(); });
  const editBtn = document.getElementById('editPlayerFromViewBtn');
  if (editBtn) editBtn.onclick = () => openForm('players', pl.id);
};

function adminDashboardManagementSectionHTML() {
  const usersList = Array.isArray(db.users) ? db.users : [];
  const staffList = Array.isArray(db.staff) ? db.staff : [];
  const combined = [
    ...usersList.map(u => ({
      sourceKey: 'users',
      id: u.id,
      fullName: u.fullName || u.username,
      subtitle: u.department || u.role || 'Management Official',
      badge: u.role || 'Official',
      meta: u.username ? `@${u.username}` : 'Portal Official',
      contact: u.phone || u.email || 'No contact set',
      status: u.status || 'Active',
      photo: u.photo || AUTHORIZED_ACCOUNTS[String(u.username || '').trim().toLowerCase()]?.photo || ''
    })),
    ...staffList.map(st => ({
      sourceKey: 'staff',
      id: st.id,
      fullName: st.fullName,
      subtitle: st.role || 'Technical Staff',
      badge: st.department || 'Technical',
      meta: 'Team Management',
      contact: st.phone || st.email || 'No contact set',
      status: st.status || 'Active',
      photo: st.photo || ''
    }))
  ];
  const withPhotoCount = combined.filter(m => !!m.photo).length;
  const displayItems = combined.slice(0, 8);

  return `
    <section class="panel" id="adminManagementShowcase" style="border-top:3px solid var(--gold)">
      <div class="panel-head">
        <div>
          <h3>👔 Management &amp; Technical Staff Profiles</h3>
          <div class="panel-sub">Admin-controlled official directory (${usersList.length} portal officials · ${staffList.length} team staff · ${withPhotoCount} with photo). Upload management portraits as Admin.</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <span class="admin-authority-pill">Admin Authority</span>
          <button type="button" class="btn red small" data-new="users">＋ Add Official &amp; Photo</button>
          <button type="button" class="btn small" data-new="staff">＋ Add Team Staff &amp; Photo</button>
          <button type="button" class="btn light small" data-goto="users">All Management (${usersList.length}) →</button>
        </div>
      </div>
      ${displayItems.length ? `
        <div class="admin-players-grid">
          ${displayItems.map(m => {
            const photoSrc = m.photo ? safeUrl(m.photo, '') : '';
            const statusCls = String(m.status || 'Active').toLowerCase().replace(/[^a-z]/g, '');
            const initials = playerInitials(m.fullName);
            return `
              <article class="admin-player-card">
                <div class="admin-player-banner">
                  <div class="admin-player-avatar">
                    ${photoSrc ? `<img src="${esc(photoSrc)}" alt="${esc(m.fullName)} portrait">` : esc(initials)}
                  </div>
                  <div class="admin-player-head">
                    <b title="${esc(m.fullName)}">${esc(m.fullName || 'Official')}</b>
                    <small>${esc(m.subtitle)}</small>
                  </div>
                  <span class="admin-player-jersey" style="background:var(--gold);color:var(--navy)">${esc(m.badge)}</span>
                </div>
                <div class="admin-player-body">
                  <div class="admin-player-meta">
                    <span class="player-status-pill ${esc(statusCls)}">${esc(m.status || 'Active')}</span>
                    <span class="muted">${esc(m.meta)}</span>
                  </div>
                  <div class="muted" style="font-size:10.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                    📞 ${esc(m.contact)}
                  </div>
                </div>
                <div class="admin-player-foot">
                  <button type="button" class="btn light small" onclick="openPortalManagementProfileModal('${esc(m.sourceKey)}','${esc(m.id)}')">👁️ View</button>
                  <button type="button" class="btn small" data-edit="${esc(m.sourceKey)}" data-id="${esc(m.id)}">📷 Edit / Photo</button>
                </div>
              </article>`;
          }).join('')}
        </div>
      ` : `
        <div class="empty-state" style="padding:26px 14px">
          <b>No management or technical staff records yet</b>
          <p class="muted" style="margin:0 0 12px">Add management officials or technical staff with profile portraits under Admin authority.</p>
          <button type="button" class="btn red" data-new="users">📷 Add First Official &amp; Photo</button>
        </div>
      `}
    </section>`;
}

window.openPortalManagementProfileModal = function(sourceKey, recordId) {
  const list = sourceKey === 'staff' ? (db.staff || []) : (db.users || []);
  const m = list.find(x => String(x.id) === String(recordId));
  if (!m) return;
  const isAdmin = normalizeRole(currentUser?.role) === 'Admin';
  const rawPhoto = m.photo || (sourceKey === 'users' ? AUTHORIZED_ACCOUNTS[String(m.username || '').trim().toLowerCase()]?.photo : '') || '';
  const photoSrc = rawPhoto ? safeUrl(rawPhoto, '') : '';
  const statusCls = String(m.status || 'Active').toLowerCase().replace(/[^a-z]/g, '');
  const modal = document.getElementById('modalRoot');
  modal.innerHTML = `
    <div class="modal-backdrop" id="modalBackdrop">
      <section class="modal" style="max-width:560px">
        <div class="modal-head">
          <h3>👔 ${sourceKey === 'staff' ? 'Team Management Staff Profile' : 'Management Official Profile'}</h3>
          <button class="btn light" type="button" id="closeModal">✕ Close</button>
        </div>
        <div style="background:linear-gradient(135deg,#081c38 0%,#123564 100%);color:#fff;border-radius:12px;padding:18px;display:flex;align-items:center;gap:16px;flex-wrap:wrap;border-bottom:4px solid var(--gold);margin-bottom:16px">
          <div style="width:88px;height:88px;border-radius:14px;overflow:hidden;border:3px solid var(--gold);background:rgba(255,255,255,.12);display:grid;place-items:center;font-size:28px;font-weight:900;color:var(--gold);flex-shrink:0">
            ${photoSrc ? `<img src="${esc(photoSrc)}" alt="${esc(m.fullName)}" style="width:100%;height:100%;object-fit:cover">` : esc(playerInitials(m.fullName))}
          </div>
          <div style="flex:1;min-width:180px">
            <span style="display:inline-block;background:var(--gold);color:var(--navy);font-size:10px;font-weight:800;padding:2px 8px;border-radius:999px;margin-bottom:5px">${esc(m.role || 'Official')}${m.department ? ` · ${esc(m.department)}` : ''}</span>
            <h4 style="margin:0;font-size:20px;font-weight:850">${esc(m.fullName)}</h4>
            <div style="font-size:12px;color:#cbd5e1;margin-top:3px">${sourceKey === 'users' && m.username ? `@${esc(m.username)}` : 'Daystar United FC Technical & Operations'}</div>
          </div>
        </div>
        <div class="form-grid" style="margin-bottom:14px">
          <div class="report-box" style="padding:11px"><span class="muted" style="font-size:10px">Status</span><div style="margin-top:5px"><span class="player-status-pill ${esc(statusCls)}">${esc(m.status || 'Active')}</span></div></div>
          <div class="report-box" style="padding:11px"><span class="muted" style="font-size:10px">Email</span><b style="font-size:13px;word-break:break-all">${esc(m.email || '—')}</b></div>
          <div class="report-box" style="padding:11px"><span class="muted" style="font-size:10px">Phone</span><b style="font-size:14px">${esc(m.phone || '—')}</b></div>
          <div class="report-box" style="padding:11px"><span class="muted" style="font-size:10px">${sourceKey === 'staff' ? 'Start Date' : 'Appointment Date'}</span><b style="font-size:14px">${fmtDate(m.startDate || m.joined)}</b></div>
        </div>
        ${m.notes ? `<div class="notice" style="background:#f8fafc;border-color:var(--line);color:var(--ink)"><b>Responsibilities / Notes:</b><br>${esc(m.notes)}</div>` : ''}
        <div class="form-actions">
          <button type="button" class="btn light" id="closeMgmtViewBtn">Close</button>
          ${isAdmin ? `<button type="button" class="btn red" id="editMgmtFromViewBtn">📷 Edit Profile &amp; Photo</button>` : ''}
        </div>
      </section>
    </div>`;
  const close = () => modal.innerHTML = '';
  document.getElementById('closeModal').onclick = close;
  document.getElementById('closeMgmtViewBtn').onclick = close;
  document.getElementById('modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop') close(); });
  const editBtn = document.getElementById('editMgmtFromViewBtn');
  if (editBtn) editBtn.onclick = () => openForm(sourceKey, m.id);
};

function superAdminDashboardHTML() {
  const activeMembers = db.members.filter(x => x.status !== 'Inactive').length;
  const activePlayers = db.players.filter(x => x.status === 'Active').length;
  const received = db.contributions.reduce((s, r) => s + num(r.paid), 0);
  const recent = [...db.matches].filter(x => x.status === 'Played').sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);
  const upcoming = [...db.matches].filter(x => x.status === 'Scheduled').sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const nextMatch = upcoming[0] || null;
  const openInquiries = loadContactInquiries().filter(x => x.status !== 'Resolved').length;
  const pendingAcademy = loadAcademyApplications().filter(a => !a.status || a.status === 'Pending' || a.status === 'Pending Review').length;
  const injuredCount = db.players.filter(p => p.status === 'Injured' || p.status === 'Suspended').length;

  const p = { ...DEFAULT_PROFILE, ...(db.profile || {}) };
  const shortName = (p.shortName || p.clubName || 'Daystar United FC').trim();
  const seoTitle = (p.seoTitle || shortName).trim();
  const seoDesc = (p.seoDescription || DEFAULT_PROFILE.seoDescription).trim();
  const shortLen = shortName.length;
  const titleLen = seoTitle.length;
  const shortMeterCls = shortLen <= 28 ? 'ok' : shortLen <= 36 ? 'warn' : 'bad';
  const titleMeterCls = titleLen <= 55 ? 'ok' : titleLen <= 62 ? 'warn' : 'bad';

  const alerts = collectSystemNotifications();
  const ringingAlarms = alerts.filter(a => a.isRinging || a.severity === 'urgent');

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
  const monthly = months.map((m, i) => ({
    m,
    inc: db.contributions.filter(r => r.date && new Date(r.date + 'T00:00:00').getMonth() === i).reduce((s, r) => s + num(r.paid), 0)
       + db.sponsors.filter(r => r.startDate && new Date(r.startDate + 'T00:00:00').getMonth() === i).reduce((s, r) => s + num(r.received), 0),
    exp: db.expenses.filter(r => r.date && new Date(r.date + 'T00:00:00').getMonth() === i).reduce((s, r) => s + num(r.amount), 0)
  }));
  const max = Math.max(1, ...monthly.flatMap(x => [x.inc, x.exp]));

  return `
    <div class="page-heading">
      <div>
        <h2>Welcome, ${esc(currentUser.fullName)}</h2>
        <p>👑 ${esc(currentUser.title)} · Full Executive Oversight · ${esc(p.clubName)}</p>
      </div>
      <div class="heading-actions">
        <button type="button" class="btn red small" onclick="openNotificationsPanel()">🔔 Notifications${alerts.filter(a => a.unread).length ? ` (${alerts.filter(a => a.unread).length})` : ''}</button>
        <button type="button" class="btn light small" onclick="openCreateAlarmModal()">⏰ Set Alarm</button>
        <button type="button" class="btn blue small" onclick="document.getElementById('dashboardBrandSection')?.scrollIntoView({behavior:'smooth'})">🏷️ Team Name &amp; AI SEO</button>
        <span class="status-chip" style="background:#fce8e6;color:#c91525;border-color:#f5c2c7">
          <span class="live-dot" style="background:#c91525"></span> Full Administrative Privileges
        </span>
      </div>
    </div>

    ${ringingAlarms.length ? `
      <div class="alarm-banner" role="alert">
        <div class="alarm-banner-left">
          <span class="alarm-pulse" aria-hidden="true"></span>
          <div>
            <strong style="font-size:13px;display:block">🔔 ${ringingAlarms.length} Active Alarm${ringingAlarms.length > 1 ? 's' : ''}: ${esc(ringingAlarms[0].title)}</strong>
            <span style="font-size:11px;opacity:.92">${esc(ringingAlarms[0].desc)}</span>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn light small" onclick="testAlarmChime()">🔊 Chime</button>
          <button type="button" class="btn light small" onclick="handleNotifAction('${esc(ringingAlarms[0].id)}')">Open Alert →</button>
          ${ringingAlarms[0].isCustomAlarm
            ? `<button type="button" class="btn small" style="background:#111827;color:#fff" onclick="acknowledgeCustomAlarm('${esc(ringingAlarms[0].customAlarmId)}')">✓ Stop Alarm</button>`
            : `<button type="button" class="btn small" style="background:#111827;color:#fff" onclick="dismissNotification('${esc(ringingAlarms[0].id)}')">Acknowledge</button>`}
        </div>
      </div>` : ''}

    <!-- Default Password Security Advisory -->
    ${AUTHORIZED_ACCOUNTS.admin?.password === 'password' ? `
      <div class="notice" style="margin-bottom:16px;border-left:4px solid #d97706">
        <b>⚠️ Security Reminder Before Public Hosting:</b> The <code>admin</code> account is still using the default starter password (<code>password</code>). Click <b>"🔑 Password"</b> in the sidebar to set a strong private password before going live.
      </div>` : ''}

    <!-- Executive KPIs -->
    <div class="kpi-grid">
      <div class="kpi">
        <div class="kpi-label">Registered Players</div>
        <div class="kpi-value">${db.players.length}</div>
        <div class="kpi-note">${activePlayers} active · ${injuredCount} unavailable</div>
      </div>
      <div class="kpi red">
        <div class="kpi-label">Members & Supporters</div>
        <div class="kpi-value">${activeMembers}</div>
        <div class="kpi-note">${db.members.length} registered · ${openInquiries} open inquiries</div>
      </div>
      <div class="kpi green">
        <div class="kpi-label">Total Club Income</div>
        <div class="kpi-value" style="font-size:21px">${fmtMoney(totalIncome())}</div>
        <div class="kpi-note">${fmtMoney(received)} contrib. + ${fmtMoney(db.sponsors.reduce((s, r) => s + num(r.received), 0))} sponsor · ${fmtMoney(allOutstanding())} due</div>
      </div>
      <div class="kpi gold">
        <div class="kpi-label">Net Club Balance</div>
        <div class="kpi-value" style="font-size:21px">${fmtMoney(balance())}</div>
        <div class="kpi-note">${fmtMoney(totalExpenses())} expenses · ${pendingAcademy} academy trial(s)</div>
      </div>
    </div>

    <!-- Quick Actions -->
    <section class="panel">
      <div class="panel-head">
        <h3>Executive Actions</h3>
        <span class="muted" style="font-size:10px">Manage any club department</span>
      </div>
      <div class="quick-grid" style="grid-template-columns:repeat(auto-fit,minmax(145px,1fr))">
        <button class="quick-btn accent-navy" data-new="contributions"><span>＋</span>Record Contribution</button>
        <button class="quick-btn accent-blue" data-goto="sponsors"><span>🤝</span>Sponsors &amp; Grants</button>
        <button class="quick-btn accent-green" onclick="goToCmsDonations()"><span>💳</span>Donation &amp; Bank Accounts</button>
        <button class="quick-btn accent-navy" data-new="expenses"><span>▤</span>Approve Expense</button>
        <button class="quick-btn accent-red" data-goto="requisitions"><span>📑</span>Requisitions${(db.requisitions || []).filter(r => r.status === 'Pending Approval').length ? ` (${(db.requisitions || []).filter(r => r.status === 'Pending Approval').length})` : ''}</button>
        <button class="quick-btn accent-red" data-new="players"><span>📸</span>Register Player &amp; Photo</button>
        <button class="quick-btn accent-gold" data-new="users"><span>👔</span>Add Management &amp; Photo</button>
        <button class="quick-btn accent-navy" data-new="matches"><span>⚽</span>Schedule Match</button>
        <button class="quick-btn accent-gold" onclick="openCreateAlarmModal()"><span>⏰</span>Set Club Alarm</button>
        <button class="quick-btn accent-green" data-goto="chat"><span>💬</span>Management Chat</button>
        <button class="quick-btn accent-blue" onclick="goToCmsMatchCenter()"><span>⚽</span>Match Center &amp; Fixtures</button>
        <button class="quick-btn accent-navy" onclick="goToCmsTeamLogos()"><span>🛡️</span>Teams &amp; Logos Library</button>
        <button class="quick-btn accent-blue" onclick="goToCmsSocial()"><span>🌐</span>Social Media Channels</button>
        <button class="quick-btn accent-red" onclick="goToCmsBulletins()"><span>📣</span>Front-End Bulletins</button>
        <button class="quick-btn accent-red" id="adminQuickResetPass"><span>🔑</span>Reset User Password</button>
      </div>
    </section>

    ${adminDashboardPlayersSectionHTML()}

    ${adminDashboardManagementSectionHTML()}

    ${requisitionApprovalStatusCardHTML(true)}

    <!-- Admin Team Name, Search Engine & AI Identity Manager -->
    <section class="panel" id="dashboardBrandSection">
      <div class="panel-head">
        <div>
          <h3>🏷️ Team Name, Search Engine &amp; AI Visibility</h3>
          <div class="panel-sub">Change the team name and concise search title seen on the hosted website, Google/Bing search results, and AI assistants.</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn light small" onclick="copyLlmsHeaderSnippet()">📋 Copy AI Header</button>
          <button type="button" class="btn light small" onclick="exportClubProfileJson()">📥 Export club-profile.json</button>
        </div>
      </div>

      <form id="dashboardBrandForm">
        <div class="dash-split" style="margin-bottom:0">
          <div class="form-grid">
            <div class="field">
              <label>Dashboard &amp; Header Team Name *</label>
              <input type="text" id="dashClubName" value="${esc(p.clubName)}" required maxlength="80" placeholder="e.g. DAYSTAR UNITED FC">
              <small class="hint">Shown in the portal header, sidebar, and website banner.</small>
            </div>
            <div class="field">
              <label>
                Search &amp; AI Short Name *
                <span class="seo-meter ${shortMeterCls}" id="shortNameMeter">${shortLen}/28 chars</span>
              </label>
              <input type="text" id="dashShortName" value="${esc(shortName)}" required maxlength="60" placeholder="e.g. Daystar United FC">
              <small class="hint">Used for <code>og:site_name</code> and Schema.org so the site name isn't wide.</small>
            </div>
            <div class="field">
              <label>
                Search Engine Page Title *
                <span class="seo-meter ${titleMeterCls}" id="seoTitleMeter">${titleLen}/55 chars</span>
              </label>
              <input type="text" id="dashSeoTitle" value="${esc(seoTitle)}" required maxlength="90" placeholder="e.g. Daystar United FC">
              <small class="hint">Keep ≤ 55 characters so Google doesn't cut off or widen the title.</small>
            </div>
            <div class="field">
              <label>Club Motto / Tagline</label>
              <input type="text" id="dashMotto" value="${esc(p.motto)}" maxlength="80" placeholder="NEVER GIVE UP">
            </div>
            <div class="field full">
              <label>Search &amp; AI Summary Description</label>
              <textarea id="dashSeoDesc" rows="2" maxlength="260" style="min-height:60px">${esc(seoDesc)}</textarea>
            </div>
            <div class="field full">
              <label>AI &amp; Search Alternate Names / Keywords</label>
              <input type="text" id="dashSeoKeywords" value="${esc(p.seoKeywords || DEFAULT_PROFILE.seoKeywords)}" maxlength="280" placeholder="Daystar United FC, Daystar FC, Arua City football">
            </div>
          </div>

          <div>
            <div class="seo-preview-box" id="dashSeoPreview">
              <div class="seo-preview-label">
                <span>🔍 Google &amp; AI Search Result Preview</span>
                <span class="seo-meter ${titleMeterCls}" id="seoPreviewBadge">${titleLen <= 55 ? 'Concise Width ✓' : 'Too Wide — Shorten'}</span>
              </div>
              <div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:2px" id="previewSiteName">${esc(shortName)}</div>
              <div class="seo-serp-url">${esc(window.location.origin === 'null' ? 'https://daystarunitedfc.top/' : window.location.origin + '/')}</div>
              <h4 class="seo-serp-title" id="previewSerpTitle">${esc(seoTitle)}</h4>
              <p class="seo-serp-desc" id="previewSerpDesc">${esc(seoDesc)}</p>
            </div>
            <div class="notice" style="margin-top:12px">
              <b>🤖 How Search &amp; AI Crawlers See Changes:</b> Saving updates your live portal, public site meta tags, <code>og:site_name</code>, JSON-LD structured data, and backend API (<code>/api/public/profile</code>). On static GitHub Pages without a backend, click <b>Export club-profile.json</b> to commit static crawler files too.
            </div>
            <div class="form-actions" style="margin-top:12px">
              <button type="submit" class="btn red">💾 Save &amp; Apply Name Everywhere</button>
            </div>
          </div>
        </div>
      </form>
    </section>

    <!-- Operational Summaries -->
    <div class="dashboard-grid">
      <section class="panel">
        <div class="panel-head">
          <h3>Matchday &amp; Club Readiness</h3>
          <div style="display:flex;gap:6px">
            <button class="btn blue small" onclick="goToCmsMatchCenter()">⚽ Match Center</button>
            <button class="btn light small" data-goto="matches">Fixtures</button>
          </div>
        </div>
        ${nextMatch ? `
          <div style="background:#f8fafc;border:1px solid var(--line);border-left:4px solid var(--red);border-radius:8px;padding:12px;margin-bottom:12px">
            <div style="font-size:10px;font-weight:800;color:var(--red);text-transform:uppercase">Next Scheduled Fixture</div>
            <div style="font-size:14px;font-weight:800;color:var(--navy);margin:3px 0">${esc(p.clubName)} vs ${esc(nextMatch.opponent)}</div>
            <div style="font-size:11px;color:var(--muted)">📅 ${fmtDate(nextMatch.date)} · 📍 ${esc(nextMatch.venue || p.homeGround)}</div>
          </div>` : ''}
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px">
          <div class="report-box" style="padding:10px"><span class="muted" style="font-size:10px">Open Inquiries</span><b style="font-size:17px">${openInquiries}</b></div>
          <div class="report-box" style="padding:10px"><span class="muted" style="font-size:10px">Academy Trials</span><b style="font-size:17px">${pendingAcademy}</b></div>
          <div class="report-box" style="padding:10px"><span class="muted" style="font-size:10px">Active Alerts</span><b style="font-size:17px;color:${alerts.length ? 'var(--red)' : 'var(--green)'}">${alerts.length}</b></div>
        </div>
        ${recent.length ? `
          <div class="match-list">
            ${recent.slice(0, 3).map(m => {
              const g = num(m.daystarGoals), o = num(m.opponentGoals);
              const cls = g > o ? 'win' : g < o ? 'loss' : '';
              return `
                <div class="match-row">
                  <span>${fmtDate(m.date)}</span>
                  <div><b>${esc(m.opponent)}</b><small>${esc(m.venue || m.competition || 'Match')}</small></div>
                  <span class="score ${cls}">${g} - ${o}</span>
                </div>`;
            }).join('')}
          </div>` : `
          <div class="empty-state"><b>No match results recorded yet.</b></div>`}
      </section>

      <section class="panel">
        <div class="panel-head">
          <h3>Player Distribution</h3>
          <button class="btn light small" data-goto="players">Manage</button>
        </div>
        ${playerDistribution()}
      </section>

      <section class="panel">
        <div class="panel-head">
          <h3>Financial Overview</h3>
          <button class="btn light small" data-goto="reports">Reports</button>
        </div>
        <div class="bar-chart">
          ${monthly.map(x => `
            <div class="bar-group" title="${x.m}: income ${fmtMoney(x.inc)}, expenses ${fmtMoney(x.exp)}">
              <div class="bar" style="height:${Math.max(2, x.inc / max * 100)}%"></div>
              <div class="bar expense" style="height:${Math.max(2, x.exp / max * 100)}%"></div>
            </div>`).join('')}
        </div>
        <div class="bar-labels">${months.map(m => `<span>${m}</span>`).join('')}</div>
        <div class="chart-legend">
          <span>■ Income</span>
          <span style="color:var(--red)">■ Expenses</span>
        </div>
      </section>
    </div>

    <!-- Super Admin Live Activity Feed -->
    <section class="panel">
      <div class="panel-head">
        <h3>🛡️ System Activity & Audit Feed</h3>
        <button class="btn light small" data-goto="audit">View Full Audit Log →</button>
      </div>
      <p class="muted" style="font-size:11px;margin:-5px 0 12px">Real-time log of user logins and actions taken across all club modules.</p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Official</th>
              <th>Role</th>
              <th>Action Details</th>
            </tr>
          </thead>
          <tbody>
            ${auditLogs.slice(0, 6).map(a => `
              <tr>
                <td>${fmtTime(a.timestamp)}</td>
                <td><b>${esc(a.fullName)}</b> <span class="muted">(@${esc(a.user)})</span></td>
                <td><span class="role-pill ${esc(a.role.toLowerCase().replace(/\s+/g, ''))}">${esc(a.role)}</span></td>
                <td><span class="audit-badge ${esc(a.type)}">${esc(a.type.toUpperCase())}</span> &nbsp;${esc(a.action)}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </section>`;
}

// 2. Treasurer Dashboard (Strict Financial Scope Only)
function treasurerDashboardHTML() {
  const pledged = db.contributions.reduce((s, r) => s + num(r.amount), 0);
  const received = db.contributions.reduce((s, r) => s + num(r.paid), 0);
  const sponsorReceived = db.sponsors.reduce((s, r) => s + num(r.received), 0);
  const totalExp = totalExpenses();
  const netBal = balance();

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
  const monthly = months.map((m, i) => ({
    m,
    inc: db.contributions.filter(r => r.date && new Date(r.date + 'T00:00:00').getMonth() === i).reduce((s, r) => s + num(r.paid), 0)
       + db.sponsors.filter(r => r.startDate && new Date(r.startDate + 'T00:00:00').getMonth() === i).reduce((s, r) => s + num(r.received), 0),
    exp: db.expenses.filter(r => r.date && new Date(r.date + 'T00:00:00').getMonth() === i).reduce((s, r) => s + num(r.amount), 0)
  }));
  const max = Math.max(1, ...monthly.flatMap(x => [x.inc, x.exp]));

  const recentContributions = [...db.contributions].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);
  const recentExpenses = [...db.expenses].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);
  const alerts = collectSystemNotifications();
  const ringingAlarms = alerts.filter(a => a.isRinging || a.severity === 'urgent');

  return `
    <div class="page-heading">
      <div>
        <h2>Welcome, ${esc(currentUser.fullName)}</h2>
        <p>💰 ${esc(currentUser.title)} · Financial Operations & Budget Department</p>
      </div>
      <div class="heading-actions">
        <button type="button" class="btn red small" onclick="openNotificationsPanel()">🔔 Notifications${alerts.filter(a => a.unread).length ? ` (${alerts.filter(a => a.unread).length})` : ''}</button>
        <button type="button" class="btn light small" onclick="openCreateAlarmModal()">⏰ Set Alarm</button>
        <span class="status-chip" style="background:#e8f7ef;color:#138b58;border-color:#b9e7cc">
          <span class="live-dot" style="background:#138b58"></span> Treasury Permissions Active
        </span>
      </div>
    </div>

    ${ringingAlarms.length ? `
      <div class="alarm-banner" role="alert">
        <div class="alarm-banner-left">
          <span class="alarm-pulse" aria-hidden="true"></span>
          <div>
            <strong style="font-size:13px;display:block">🔔 ${ringingAlarms.length} Active Alarm${ringingAlarms.length > 1 ? 's' : ''}: ${esc(ringingAlarms[0].title)}</strong>
            <span style="font-size:11px;opacity:.92">${esc(ringingAlarms[0].desc)}</span>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn light small" onclick="testAlarmChime()">🔊 Chime</button>
          <button type="button" class="btn light small" onclick="handleNotifAction('${esc(ringingAlarms[0].id)}')">Open Alert →</button>
          ${ringingAlarms[0].isCustomAlarm
            ? `<button type="button" class="btn small" style="background:#111827;color:#fff" onclick="acknowledgeCustomAlarm('${esc(ringingAlarms[0].customAlarmId)}')">✓ Stop Alarm</button>`
            : `<button type="button" class="btn small" style="background:#111827;color:#fff" onclick="dismissNotification('${esc(ringingAlarms[0].id)}')">Acknowledge</button>`}
        </div>
      </div>` : ''}

    <!-- Treasury KPIs -->
    <div class="kpi-grid">
      <div class="kpi green">
        <div class="kpi-label">Total Club Income</div>
        <div class="kpi-value" style="font-size:21px">${fmtMoney(totalIncome())}</div>
        <div class="kpi-note">${fmtMoney(received)} contributions + ${fmtMoney(sponsorReceived)} sponsors</div>
      </div>
      <div class="kpi red">
        <div class="kpi-label">Outstanding Pledges</div>
        <div class="kpi-value" style="font-size:21px">${fmtMoney(allOutstanding())}</div>
        <div class="kpi-note">${fmtMoney(pledged)} pledged · pending collection</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Total Expenses</div>
        <div class="kpi-value" style="font-size:21px">${fmtMoney(totalExp)}</div>
        <div class="kpi-note">${db.expenses.length} vouchers (auto-linked to requisitions)</div>
      </div>
      <div class="kpi gold">
        <div class="kpi-label">Net Club Balance</div>
        <div class="kpi-value" style="font-size:21px">${fmtMoney(netBal)}</div>
        <div class="kpi-note">Total Income minus Expenses</div>
      </div>
    </div>

    <!-- Treasury Quick Actions -->
    <section class="panel">
      <div class="panel-head"><h3>Financial Actions</h3></div>
      <div class="quick-grid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">
        <button class="quick-btn" data-new="contributions"><span>＋</span>Record Contribution</button>
        <button class="quick-btn" onclick="goToCmsDonations()" style="border-color:#16a34a;background:#f0fdf4"><span>💳</span>Donation & Bank Accounts</button>
        <button class="quick-btn" data-new="expenses"><span>▤</span>Record Expense Voucher</button>
        <button class="quick-btn" onclick="openRequisitionFormModal()" style="border-color:#c8001a;background:#fff5f5"><span>📑</span>New Matchday Requisition</button>
        <button class="quick-btn" data-goto="requisitions"><span>📋</span>View Requisitions</button>
        <button class="quick-btn" data-new="sponsors"><span>🤝</span>Add Sponsor Commitment</button>
        <button class="quick-btn" data-goto="reports"><span>▥</span>Generate Financial Report</button>
        <button class="quick-btn" data-goto="chat" style="border-color:#0f766e;background:#f0fdfa"><span>💬</span>Management Chat</button>
      </div>
    </section>

    ${requisitionApprovalStatusCardHTML(false)}

    <!-- Cash Flow Chart -->
    <section class="panel">
      <div class="panel-head">
        <h3>Cash Flow Overview (Income vs Expenses)</h3>
        <button class="btn light small" data-goto="reports">Full Financial Report</button>
      </div>
      <div class="bar-chart">
        ${monthly.map(x => `
          <div class="bar-group" title="${x.m}: income ${fmtMoney(x.inc)}, expenses ${fmtMoney(x.exp)}">
            <div class="bar" style="height:${Math.max(2, x.inc / max * 100)}%"></div>
            <div class="bar expense" style="height:${Math.max(2, x.exp / max * 100)}%"></div>
          </div>`).join('')}
      </div>
      <div class="bar-labels">${months.map(m => `<span>${m}</span>`).join('')}</div>
      <div class="chart-legend">
        <span>■ Income Received</span>
        <span style="color:var(--red)">■ Outflows / Expenses</span>
      </div>
    </section>

    <!-- Split view of Recent Finances -->
    <div class="dashboard-grid" style="grid-template-columns:1fr 1fr">
      <section class="panel">
        <div class="panel-head">
          <h3>Recent Contributions</h3>
          <button class="btn light small" data-goto="contributions">Manage</button>
        </div>
        ${recentContributions.length ? `
          <div class="match-list">
            ${recentContributions.map(c => `
              <div class="match-row" style="grid-template-columns:85px 1fr 110px">
                <span>${fmtDate(c.date)}</span>
                <div><b>${esc(c.supporter)}</b><small>${esc(c.purpose || c.category)}</small></div>
                <b style="color:#138b58;text-align:right">${fmtMoney(c.paid)}</b>
              </div>`).join('')}
          </div>` : '<div class="empty-state">No contributions recorded.</div>'}
      </section>

      <section class="panel">
        <div class="panel-head">
          <h3>Recent Expenses</h3>
          <button class="btn light small" data-goto="expenses">Manage</button>
        </div>
        ${recentExpenses.length ? `
          <div class="match-list">
            ${recentExpenses.map(e => `
              <div class="match-row" style="grid-template-columns:85px 1fr 110px">
                <span>${fmtDate(e.date)}</span>
                <div><b>${esc(e.description)}</b><small>${esc(e.category)}</small></div>
                <b style="color:#c91525;text-align:right">${fmtMoney(e.amount)}</b>
              </div>`).join('')}
          </div>` : '<div class="empty-state">No expenses recorded.</div>'}
      </section>
    </div>`;
}

// 3. Team Manager / Coach Dashboard (Strict Football Scope Only)
function managerDashboardHTML() {
  const totalPlayers = db.players.length;
  const activePlayers = db.players.filter(x => x.status === 'Active').length;
  const injuredPlayers = db.players.filter(x => x.status === 'Injured').length;
  const rc = resultCounts();
  const recent = [...db.matches].filter(x => x.status === 'Played').sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);
  const scheduled = db.matches.filter(x => x.status === 'Scheduled').sort((a, b) => (a.date || '').localeCompare(b.date || ''));

  return `
    <div class="page-heading">
      <div>
        <h2>Welcome, ${esc(currentUser.fullName)}</h2>
        <p>⚽ ${esc(currentUser.title)} · Technical Bench & Squad Operations</p>
      </div>
      <div class="heading-actions">
        <span class="status-chip" style="background:#eaf2fd;color:#0d6efd;border-color:#b9d5fb">
          <span class="live-dot" style="background:#0d6efd"></span> Technical Bench Active
        </span>
      </div>
    </div>

    <!-- Coaching KPIs -->
    <div class="kpi-grid">
      <div class="kpi">
        <div class="kpi-label">Total Squad Size</div>
        <div class="kpi-value">${totalPlayers}</div>
        <div class="kpi-note">Senior, Youth & Academy</div>
      </div>
      <div class="kpi green">
        <div class="kpi-label">Active & Available</div>
        <div class="kpi-value">${activePlayers}</div>
        <div class="kpi-note">Match-ready players</div>
      </div>
      <div class="kpi red">
        <div class="kpi-label">Injuries / Out</div>
        <div class="kpi-value">${injuredPlayers}</div>
        <div class="kpi-note">On medical leave</div>
      </div>
      <div class="kpi gold">
        <div class="kpi-label">Match Record</div>
        <div class="kpi-value" style="font-size:22px">${rc.W}W · ${rc.D}D · ${rc.L}L</div>
        <div class="kpi-note">Played fixtures this season</div>
      </div>
    </div>

    <!-- Manager Quick Actions -->
    <section class="panel">
      <div class="panel-head"><h3>Technical Actions</h3></div>
      <div class="quick-grid" style="grid-template-columns:repeat(5,minmax(0,1fr))">
        <button class="quick-btn" data-new="players"><span>♟</span>Register New Player</button>
        <button class="quick-btn" data-new="matches"><span>⚽</span>Schedule Fixture</button>
        <button class="quick-btn" onclick="goToCmsMatchCenter()" style="border-color:#0284c7;background:#f0f9ff"><span>⚽</span>Match Center & Fixtures</button>
        <button class="quick-btn" onclick="goToCmsTeamLogos()" style="border-color:#071d3b;background:#f8fafc"><span>🛡️</span>Teams & Logos Library</button>
        <button class="quick-btn" data-new="staff"><span>♧</span>Add Technical Staff</button>
        <button class="quick-btn" data-new="activities"><span>▤</span>Plan Training / Camp</button>
        <button class="quick-btn" data-goto="chat" style="border-color:#0f766e;background:#f0fdfa"><span>💬</span>Management Chat</button>
      </div>
    </section>

    <!-- Squad and Fixtures -->
    <div class="dashboard-grid">
      <section class="panel">
        <div class="panel-head">
          <h3>Recent Match Results</h3>
          <div style="display:flex;gap:6px">
            <button class="btn blue small" onclick="goToCmsMatchCenter()">⚽ Public Match Center</button>
            <button class="btn light small" data-goto="matches">All Fixtures</button>
          </div>
        </div>
        ${recent.length ? `
          <div class="match-list">
            ${recent.map(m => {
              const g = num(m.daystarGoals), o = num(m.opponentGoals);
              const cls = g > o ? 'win' : g < o ? 'loss' : '';
              return `
                <div class="match-row">
                  <span>${fmtDate(m.date)}</span>
                  <div><b>${esc(m.opponent)}</b><small>${esc(m.venue || m.competition || 'Match')}</small></div>
                  <span class="score ${cls}">${g} - ${o}</span>
                </div>`;
            }).join('')}
          </div>` : '<div class="empty-state">No matches recorded yet.</div>'}
      </section>

      <section class="panel">
        <div class="panel-head">
          <h3>Player Positions Distribution</h3>
          <button class="btn light small" data-goto="players">Manage Squad</button>
        </div>
        ${playerDistribution()}
      </section>

      <section class="panel">
        <div class="panel-head">
          <h3>Upcoming Scheduled Matches</h3>
          <button class="btn light small" data-new="matches">＋ Fixture</button>
        </div>
        ${scheduled.length ? `
          <div class="match-list">
            ${scheduled.map(m => `
              <div class="match-row" style="grid-template-columns:85px 1fr">
                <span>${fmtDate(m.date)}</span>
                <div><b>vs ${esc(m.opponent)}</b><small>${esc(m.venue || 'TBA')} · ${esc(m.competition || 'Fixture')}</small></div>
              </div>`).join('')}
          </div>` : '<div class="empty-state">No upcoming fixtures scheduled.</div>'}
      </section>
    </div>`;
}

// 4. Secretary General Dashboard (Strict Secretariat Scope Only)
function secretaryDashboardHTML() {
  const totalMembers = db.members.length;
  const activeMembers = db.members.filter(x => x.status !== 'Inactive').length;
  const activities = db.activities.length;

  return `
    <div class="page-heading">
      <div>
        <h2>Welcome, ${esc(currentUser.fullName)}</h2>
        <p>📋 ${esc(currentUser.title)} · Community, Records & Secretarial Affairs</p>
      </div>
      <div class="heading-actions">
        <span class="status-chip" style="background:#f3e8fd;color:#8540f5;border-color:#dcbdfa">
          <span class="live-dot" style="background:#8540f5"></span> Secretariat Access Active
        </span>
      </div>
    </div>

    <!-- Secretariat KPIs -->
    <div class="kpi-grid">
      <div class="kpi">
        <div class="kpi-label">Registered Supporters</div>
        <div class="kpi-value">${totalMembers}</div>
        <div class="kpi-note">${activeMembers} active supporters</div>
      </div>
      <div class="kpi green">
        <div class="kpi-label">Club Activities & Events</div>
        <div class="kpi-value">${activities}</div>
        <div class="kpi-note">Outreach, meetings & events</div>
      </div>
      <div class="kpi red">
        <div class="kpi-label">Official Motto</div>
        <div class="kpi-value" style="font-size:16px">${esc(db.profile.motto)}</div>
        <div class="kpi-note">Club identity verified</div>
      </div>
      <div class="kpi gold">
        <div class="kpi-label">Headquarters / Ground</div>
        <div class="kpi-value" style="font-size:15px">${esc(db.profile.homeGround)}</div>
        <div class="kpi-note">${esc(db.profile.location)}</div>
      </div>
    </div>

    <!-- Secretariat Quick Actions -->
    <section class="panel">
      <div class="panel-head"><h3>Secretarial Actions</h3></div>
      <div class="quick-grid">
        <button class="quick-btn" data-new="members"><span>♙</span>Register Supporter</button>
        <button class="quick-btn" data-new="activities"><span>▤</span>Plan Community Event</button>
        <button class="quick-btn" data-goto="profile"><span>▣</span>Update Club Registry</button>
        <button class="quick-btn" data-export-csv="members"><span>⇩</span>Export Member List</button>
        <button class="quick-btn" data-goto="chat" style="border-color:#0f766e;background:#f0fdfa"><span>💬</span>Management Chat</button>
      </div>
    </section>

    <!-- Members & Community Activity List -->
    <div class="dashboard-grid" style="grid-template-columns:1fr 1fr">
      <section class="panel">
        <div class="panel-head">
          <h3>Recent Supporters Registered</h3>
          <button class="btn light small" data-goto="members">View all</button>
        </div>
        ${db.members.length ? `
          <div class="match-list">
            ${db.members.slice(0, 5).map(m => `
              <div class="match-row" style="grid-template-columns:1fr 90px">
                <div><b>${esc(m.fullName)}</b><small>${esc(m.category || 'Supporter')} · ${esc(m.area || 'Ayivu')}</small></div>
                <span class="score">${esc(m.status || 'Active')}</span>
              </div>`).join('')}
          </div>` : '<div class="empty-state">No members registered yet.</div>'}
      </section>

      <section class="panel">
        <div class="panel-head">
          <h3>Planned Activities & Events</h3>
          <button class="btn light small" data-goto="activities">View all</button>
        </div>
        ${db.activities.length ? `
          <div class="match-list">
            ${db.activities.slice(0, 5).map(a => `
              <div class="match-row" style="grid-template-columns:85px 1fr">
                <span>${fmtDate(a.date)}</span>
                <div><b>${esc(a.title)}</b><small>${esc(a.category || 'Event')} · ${esc(a.venue || 'Oluko')}</small></div>
              </div>`).join('')}
          </div>` : '<div class="empty-state">No club events recorded yet.</div>'}
      </section>
    </div>`;
}

function playerDistribution() {
  const positions = ['Goalkeeper', 'Defender', 'Midfielder', 'Forward', 'Utility'];
  const colors = ['#0d315b', '#e21d2b', '#9aa6b7', '#d7dee8', '#168553'];
  const counts = positions.map(p => db.players.filter(x => x.position === p).length);
  const total = db.players.length;
  let cursor = 0;
  const parts = counts.map((n, i) => {
    const start = cursor;
    cursor += total ? n / total * 100 : 0;
    return `${colors[i]} ${start}% ${cursor}%`;
  });
  const bg = total ? `conic-gradient(${parts.join(',')})` : 'conic-gradient(#e7ebf1 0 100%)';
  return `
    <div class="distribution">
      <div class="donut" style="background:${bg}">
        <div class="donut-center">${total}<small>Total players</small></div>
      </div>
      <div class="legend">
        ${positions.slice(0, 4).map((p, i) => `
          <div class="legend-item">
            <span class="legend-dot" style="background:${colors[i]}"></span>${p} <b>${counts[i]}</b>
          </div>`).join('')}
      </div>
    </div>`;
}

// Module View
function moduleHTML(key) {
  if (!canAccessPage(key)) return accessDeniedHTML();

  const s = SCHEMAS[key];
  if (!s) return '<section class="panel">Unknown module.</section>';
  const contribReceived = db.contributions.reduce((a, r) => a + num(r.paid), 0);
  const sponsorReceived = db.sponsors.reduce((a, r) => a + num(r.received), 0);
  const sponsorPledged = db.sponsors.reduce((a, r) => a + num(r.pledged), 0);
  const combinedIncome = totalIncome();
  const total = key === 'contributions' ? contribReceived : key === 'sponsors' ? sponsorReceived : key === 'expenses' ? totalExpenses() : null;
  const editable = canEdit(key);

  return `
    <div class="page-heading">
      <div>
        <h2>${s.icon} ${s.label}</h2>
        <p>Manage, search, edit and export your ${s.label.toLowerCase()} records.</p>
      </div>
      <div class="heading-actions">
        ${key === 'contributions' ? `
          <button class="btn light" data-goto="sponsors">🤝 Sponsors</button>
          <button class="btn light" data-goto="expenses">▤ Expenses</button>
          <button class="btn light" data-goto="reports">📊 Reports</button>
          <button class="btn green" onclick="goToCmsDonations()" style="background:#16a34a;color:#fff;border-color:#15803d;display:inline-flex;align-items:center;gap:6px"><span>💳</span> Public Bank & MoMo Accounts ↗</button>
        ` : ''}
        ${key === 'sponsors' ? `
          <button class="btn light" data-goto="contributions">💰 Contributions</button>
          <button class="btn light" data-goto="expenses">▤ Expenses</button>
          <button class="btn light" data-goto="reports">📊 Reports</button>
        ` : ''}
        ${key === 'expenses' ? `
          <button class="btn light" data-goto="requisitions">📑 Matchday Requisitions</button>
          <button class="btn light" data-goto="contributions">💰 Club Income</button>
          <button class="btn light" data-goto="reports">📊 Reports</button>
        ` : ''}
        ${key === 'matches' ? `
          <button class="btn blue" onclick="goToCmsMatchCenter()">⚽ Public Match Center & Fixtures ↗</button>
          <button class="btn green" onclick="openFixturesPdfImportModal()" style="background:#0f766e;color:#fff;border-color:#115e59">📄 Upload Fixtures PDF</button>
        ` : ''}
        ${key === 'academy' ? `
          <button class="btn blue" onclick="openAcademyApplicationsModal()">📩 Online Applications (${loadAcademyApplications().length})</button>
          <a href="index.html#academy-section" target="_blank" rel="noopener" class="btn light" style="text-decoration:none">🌐 Public Academy Page ↗</a>
        ` : ''}
        ${editable ? `<button class="btn red" data-new="${key}">＋ Add ${s.singular}</button>` : `<span class="status-chip"><span class="live-dot warn"></span> Read-Only View</span>`}
      </div>
    </div>

    ${key === 'matches' ? `
      <div class="panel" style="background:#f0f9ff;border:1px solid #bae6fd;margin-bottom:18px;padding:16px 20px">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px">
          <div>
            <h3 style="margin:0;color:#0369a1;font-size:16px;display:flex;align-items:center;gap:6px">
              <span>⚽</span> Public Match Center, Countdown, Fixtures & Results Editor
            </h3>
            <p style="margin:4px 0 0;color:#075985;font-size:12px;line-height:1.5">
              Looking to edit the <b>Featured Matchday Countdown</b>, schedule new <b>Upcoming Season Fixtures</b>, publish <b>Recent Match Scorecards</b>, or update the <b>Alua Playground Admission Notice</b> on <a href="fixtures.html" target="_blank" style="font-weight:700;color:#0369a1;text-decoration:underline">fixtures.html</a>? Click the button to open the live public editor.
            </p>
          </div>
          <button type="button" class="btn blue" onclick="goToCmsMatchCenter()" style="font-size:13px;padding:9px 18px;font-weight:800;white-space:nowrap">
            ⚽ Open Public Match Center & Fixtures →
          </button>
        </div>
      </div>
    ` : ''}

    ${key === 'academy' ? `
      <div class="kpi-grid" style="grid-template-columns:repeat(5,minmax(0,1fr))">
        <div class="kpi"><div class="kpi-label">Total Enrolled Youths</div><div class="kpi-value" style="font-size:22px">${db.academy.length}</div><div class="kpi-note">Grassroots scholars</div></div>
        <div class="kpi red"><div class="kpi-label">🦁 U-12 Cubs</div><div class="kpi-value">${db.academy.filter(x => x.ageCategory?.includes('U-12')).length}</div></div>
        <div class="kpi gold"><div class="kpi-label">⚡ U-15 Juniors</div><div class="kpi-value">${db.academy.filter(x => x.ageCategory?.includes('U-15')).length}</div></div>
        <div class="kpi"><div class="kpi-label">🔥 U-17 Youth</div><div class="kpi-value">${db.academy.filter(x => x.ageCategory?.includes('U-17')).length}</div></div>
        <div class="kpi green"><div class="kpi-label">⭐ Promoted to Senior</div><div class="kpi-value">${db.academy.filter(x => x.status === 'Graduated to Senior').length}</div></div>
      </div>` : ''}

    ${key === 'contributions' ? `
      <div class="panel" style="background:#f0fdf4;border:1px solid #bbf7d0;margin-bottom:18px;padding:16px 20px">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px">
          <div>
            <h3 style="margin:0;color:#166534;font-size:16px;display:flex;align-items:center;gap:6px">
              <span>💳</span> Website Donation Accounts & Mobile Money Configuration
            </h3>
            <p style="margin:4px 0 0;color:#14532d;font-size:12px;line-height:1.5">
              Need to add or edit the <b>Bank Accounts</b> (Centenary, Stanbic, etc.) and <b>Mobile Money Numbers / Merchant Codes</b> (MTN MoMo, Airtel Money) displayed to supporters on the public website (<a href="index.html#donationSection" target="_blank" style="font-weight:700;color:#166534;text-decoration:underline">index.html</a>)? Click here to update them live.
            </p>
          </div>
          <button type="button" class="btn green" onclick="goToCmsDonations()" style="background:#16a34a;color:#fff;border-color:#15803d;font-size:13px;padding:9px 18px;font-weight:800;white-space:nowrap">
            💳 Manage Public Donation Accounts →
          </button>
        </div>
      </div>
    ` : ''}

    ${key === 'contributions' ? `
      <div class="kpi-grid">
        <div class="kpi"><div class="kpi-label">Contributions Received</div><div class="kpi-value" style="font-size:21px">${fmtMoney(total)}</div><div class="kpi-note">${fmtMoney(db.contributions.reduce((a, r) => a + num(r.amount), 0))} total pledged · ${db.contributions.length} entries</div></div>
        <div class="kpi green"><div class="kpi-label">Total Club Income (Linked)</div><div class="kpi-value" style="font-size:21px">${fmtMoney(combinedIncome)}</div><div class="kpi-note">+ ${fmtMoney(sponsorReceived)} from Sponsors &amp; Grants</div></div>
        <div class="kpi red"><div class="kpi-label">Outstanding Pledges</div><div class="kpi-value" style="font-size:21px">${fmtMoney(allOutstanding())}</div><div class="kpi-note">Click "✅ Mark Paid" on rows when collected</div></div>
        <div class="kpi gold"><div class="kpi-label">Net Club Balance</div><div class="kpi-value" style="font-size:21px">${fmtMoney(balance())}</div><div class="kpi-note">After ${fmtMoney(totalExpenses())} expenses</div></div>
      </div>` : ''}

    ${key === 'sponsors' ? `
      <div class="kpi-grid">
        <div class="kpi green"><div class="kpi-label">Sponsor Cash Received</div><div class="kpi-value" style="font-size:21px">${fmtMoney(sponsorReceived)}</div><div class="kpi-note">${fmtMoney(sponsorPledged)} pledged · ${db.sponsors.length} partner(s)</div></div>
        <div class="kpi"><div class="kpi-label">Total Club Income (Linked)</div><div class="kpi-value" style="font-size:21px">${fmtMoney(combinedIncome)}</div><div class="kpi-note">Includes ${fmtMoney(contribReceived)} member contributions</div></div>
        <div class="kpi red"><div class="kpi-label">Pending Sponsor Balance</div><div class="kpi-value" style="font-size:21px">${fmtMoney(Math.max(0, sponsorPledged - sponsorReceived))}</div><div class="kpi-note">Click "✅ Mark Received" when banked</div></div>
        <div class="kpi gold"><div class="kpi-label">Net Club Balance</div><div class="kpi-value" style="font-size:21px">${fmtMoney(balance())}</div><div class="kpi-note">Linked across Treasury &amp; Reports</div></div>
      </div>` : ''}

    ${key === 'expenses' ? `
      <div class="kpi-grid">
        <div class="kpi green"><div class="kpi-label">Total Linked Income</div><div class="kpi-value" style="font-size:21px">${fmtMoney(combinedIncome)}</div><div class="kpi-note">${fmtMoney(contribReceived)} contrib. + ${fmtMoney(sponsorReceived)} sponsors</div></div>
        <div class="kpi red"><div class="kpi-label">Total Recorded Expenses</div><div class="kpi-value" style="font-size:21px">${fmtMoney(total)}</div><div class="kpi-note">${db.expenses.length} vouchers (${(db.requisitions || []).filter(r => r.postedExpenseId).length} auto-posted from requisitions)</div></div>
        <div class="kpi gold"><div class="kpi-label">Net Club Balance</div><div class="kpi-value" style="font-size:21px">${fmtMoney(balance())}</div><div class="kpi-note">Automatically updated on approval &amp; receipt</div></div>
      </div>` : ''}

    ${key === 'users' ? `
      <div class="kpi-grid">
        <div class="kpi"><div class="kpi-label">Management & User Records</div><div class="kpi-value">${db.users.length}</div><div class="kpi-note">People registered for system access</div></div>
        <div class="kpi green"><div class="kpi-label">Active</div><div class="kpi-value">${db.users.filter(x => x.status === 'Active').length}</div></div>
        <div class="kpi gold"><div class="kpi-label">Pending</div><div class="kpi-value">${db.users.filter(x => x.status === 'Pending').length}</div></div>
        <div class="kpi red"><div class="kpi-label">Suspended</div><div class="kpi-value">${db.users.filter(x => x.status === 'Suspended').length}</div></div>
      </div>
      <section class="panel" style="background:#f8fafc;border:1px solid #cbd5e1;margin-bottom:18px;padding:16px 20px">
        <div class="panel-head" style="margin-bottom:10px">
          <div>
            <h3 style="margin:0;font-size:15px">🔐 Official Portal Login Credentials &amp; Access</h3>
            <div class="panel-sub">All active officials below can sign in on the portal using their <b>Username</b> (or email) and assigned password. Click <b>＋ Add Management user</b> to create a new official login, or <b>🔑 Reset Password</b> on any row to set/change a password.</div>
          </div>
          <button type="button" class="btn light small" onclick="openResetPasswordModal()">🔑 Reset Any Password</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">
          ${getMergedUserEntries().map(u => {
            const defPass = DEFAULT_AUTHORIZED_ACCOUNTS[u.username]?.password;
            const curPass = AUTHORIZED_ACCOUNTS[u.username]?.password;
            const passHint = !curPass
              ? (isConnectedToBackend ? 'Managed by server database' : '<span style="color:#b91c1c;font-weight:700">No password set — click Reset</span>')
              : (defPass && curPass === defPass && u.username !== 'admin')
                ? `Starter password: <code>${esc(defPass)}</code>`
                : (u.username === 'admin' && curPass === 'password')
                  ? 'Starter password: <code>password</code>'
                  : '<span style="color:#15803d;font-weight:700">Custom password configured</span>';
            const uPhotoSrc = u.photo ? safeUrl(u.photo, '') : '';
            const uThumb = uPhotoSrc ? `<img src="${esc(uPhotoSrc)}" alt="${esc(u.fullName)}">` : esc(playerInitials(u.fullName || u.username));
            return `
              <div style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px;font-size:12px;display:flex;gap:10px;align-items:flex-start">
                <span class="table-player-thumb" style="width:38px;height:38px">${uThumb}</span>
                <div style="flex:1;min-width:0">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px">
                    <strong style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">@${esc(u.username)}</strong>
                    <span class="role-pill ${esc(getRolePermissions(u.role).badgeClass)}">${esc(u.role)}</span>
                  </div>
                  <div class="muted" style="font-size:11px;margin-bottom:4px">${esc(u.fullName)} · ${esc(u.status || 'Active')}</div>
                  <div style="font-size:11px">${passHint}</div>
                </div>
              </div>`;
          }).join('')}
        </div>
      </section>` : ''}

    <section class="panel">
      <div class="panel-head">
        <h3>${s.singular} Register</h3>
        <span class="muted" style="font-size:11px" id="recordCount">${db[key].length} record(s)</span>
      </div>
      <div class="toolbar">
        <input class="search" id="searchBox" placeholder="Search by name, date, category, purpose…">
        <select class="filter" id="statusFilter">
          <option value="">All statuses</option>
          ${statusOptions(key).map(x => `<option>${esc(x)}</option>`).join('')}
        </select>
        <button class="btn light" data-export-csv="${key}">Export CSV</button>
        <button class="btn light" onclick="window.print()">Print</button>
      </div>
      <div id="tableMount" class="table-wrap">${tableFor(key, db[key])}</div>
    </section>`;
}

function statusOptions(key) {
  const f = SCHEMAS[key].fields.find(x => x[0] === 'status');
  return f && Array.isArray(f[3]) ? f[3] : [];
}

function fieldValue(key, r, f) {
  const [name, label, type] = f;
  let v = r[name];
  if (['players', 'staff', 'users'].includes(key) && name === 'fullName') {
    const fallbackAccPhoto = key === 'users' ? AUTHORIZED_ACCOUNTS[String(r.username || '').trim().toLowerCase()]?.photo : '';
    const photoSrc = (r.photo || fallbackAccPhoto) ? safeUrl(r.photo || fallbackAccPhoto, '') : '';
    const thumb = photoSrc
      ? `<img src="${esc(photoSrc)}" alt="${esc(r.fullName || 'Portrait')}">`
      : esc(playerInitials(r.fullName || r.username));
    return `<div class="table-player-cell"><span class="table-player-thumb">${thumb}</span><span><b>${esc(v || '—')}</b></span></div>`;
  }
  if (name === 'amount' || name === 'paid' || name === 'pledged' || name === 'received' || name === 'budget') return fmtMoney(v);
  if (type === 'date') return fmtDate(v);
  return v === '' || v == null ? '—' : esc(v);
}

function tableFor(key, rows) {
  if (!rows.length) return `<div class="empty-state"><b>No records found</b>Add your first record using the button above.</div>`;
  const s = SCHEMAS[key];
  let fields = s.fields.filter(f => f[2] !== 'textarea');
  if (fields.length > 7) fields = fields.slice(0, 7);
  if (key === 'contributions') fields = [...s.fields.filter(f => ['date', 'supporter', 'category', 'purpose', 'amount', 'paid', 'status'].includes(f[0]))];
  if (key === 'expenses') fields = [...s.fields.filter(f => ['date', 'category', 'description', 'amount', 'paidTo', 'reference'].includes(f[0]))];
  if (key === 'users') fields = [...s.fields.filter(f => ['fullName', 'username', 'role', 'department', 'email', 'status'].includes(f[0]))];
  if (key === 'players') fields = [...s.fields.filter(f => ['fullName', 'jersey', 'position', 'team', 'appearances', 'goals', 'status'].includes(f[0]))];
  if (key === 'academy') fields = [...s.fields.filter(f => ['fullName', 'ageCategory', 'position', 'jersey', 'school', 'guardianPhone', 'status'].includes(f[0]))];

  const editable = canEdit(key);

  return `
    <table>
      <thead>
        <tr>
          ${fields.map(f => `<th>${esc(f[1])}</th>`).join('')}
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map(r => `
          <tr>
            ${fields.map(f => `<td>${fieldValue(key, r, f)}</td>`).join('')}
            <td class="row-actions">
              ${editable ? `<button class="icon-btn" data-edit="${key}" data-id="${r.id}">Edit</button>` : ''}
              ${key === 'contributions' && editable && (num(r.paid) < num(r.amount) || r.status !== 'Paid') ? `<button class="icon-btn" style="color:#15803d;font-weight:700" onclick="markContributionPaid('${r.id}')" title="Mark full pledged amount as Paid & update income totals">✅ Mark Paid</button>` : ''}
              ${key === 'sponsors' && editable && num(r.received) < num(r.pledged) ? `<button class="icon-btn" style="color:#15803d;font-weight:700" onclick="markSponsorReceived('${r.id}')" title="Record full sponsor pledge as Received & update club income">✅ Mark Received</button>` : ''}
              ${key === 'contributions' ? `<button class="icon-btn" data-receipt="${r.id}">Receipt</button>` : ''}
              ${key === 'academy' && editable ? `<button class="icon-btn" style="color:#0369a1;font-weight:700" onclick="promoteToSenior('${r.id}')" title="Promote to Senior First Team Squad">⬆️ Promote</button>` : ''}
              ${key === 'users' && normalizeRole(currentUser?.role) === 'Admin' ? `<button class="icon-btn" data-reset-pass="${esc(r.username || '')}" title="Reset Password for this user">🔑 Reset Password</button>` : ''}
              ${editable ? `<button class="icon-btn delete" data-delete="${key}" data-id="${r.id}">Delete</button>` : `<span class="muted" style="font-size:10px">Read only</span>`}
            </td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

// System Audit Log View (Super Admin / CEO Only)
function auditLogHTML() {
  if (normalizeRole(currentUser.role) !== 'Admin') return accessDeniedHTML();

  return `
    <div class="page-heading">
      <div>
        <h2>🛡️ System Activity & Audit Trail</h2>
        <p>Live chronological record of user authentication and data operations across all departments.</p>
      </div>
      <div class="heading-actions">
        <button class="btn light" onclick="window.print()">Print Audit Log</button>
      </div>
    </div>

    <section class="panel">
      <div class="panel-head">
        <h3>Audit Records</h3>
        <span class="muted" style="font-size:11px">${auditLogs.length} events logged</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Official Name</th>
              <th>Username</th>
              <th>Role</th>
              <th>Action Type</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            ${auditLogs.map(a => `
              <tr>
                <td>${fmtTime(a.timestamp)}</td>
                <td><b>${esc(a.fullName)}</b></td>
                <td>@${esc(a.user)}</td>
                <td><span class="role-pill ${esc(a.role.toLowerCase().replace(/\s+/g, ''))}">${esc(a.role)}</span></td>
                <td><span class="audit-badge ${esc(a.type)}">${esc(a.type.toUpperCase())}</span></td>
                <td>${esc(a.action)}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </section>`;
}

// Club Profile View
function profileHTML() {
  if (!canAccessPage('profile')) return accessDeniedHTML();

  const p = { ...DEFAULT_PROFILE, ...(db.profile || {}) };
  const fields = [
    ['clubName', 'Official club name (Header & Dashboard)', 'text'],
    ['shortName', 'Search & AI short name (≤ 28 chars recommended)', 'text'],
    ['seoTitle', 'Search engine page title (≤ 55 chars recommended)', 'text'],
    ['seoKeywords', 'Search & AI keywords / alternate names', 'text'],
    ['seoDescription', 'Search & AI summary description', 'textarea'],
    ['founded', 'Year founded', 'text'],
    ['location', 'Location / Address', 'text'],
    ['homeGround', 'Home ground', 'text'],
    ['poBox', 'Postal address / P.O. Box', 'text'],
    ['email', 'Official email', 'email'],
    ['phone', 'Official phone', 'tel'],
    ['motto', 'Club motto', 'text'],
    ['colors', 'Official club colours', 'text'],
    ['vision', 'Vision statement', 'textarea'],
    ['mission', 'Mission statement', 'textarea']
  ];
  const editable = canEdit('profile');

  return `
    <div class="page-heading">
      <div>
        <h2>Club Profile</h2>
        <p>Official identity, contacts, vision and mission of the organisation.</p>
      </div>
    </div>
    <section class="panel">
      <div style="display:flex;align-items:center;gap:15px;margin-bottom:18px">
        <img class="profile-logo" src="assets/daystar-logo.png" alt="Daystar crest" onerror="this.onerror=null;this.src='assets/daystar-crest.svg'">
        <div>
          <h3>${esc(p.clubName)}</h3>
          <p class="muted" style="font-size:11px">Official club registry details.</p>
        </div>
      </div>
      <form id="profileForm">
        <div class="form-grid">
          ${fields.map(([k, l, t]) => `
            <div class="field ${t === 'textarea' ? 'full' : ''}">
              <label>${l}</label>
              ${t === 'textarea' ? `<textarea name="${k}" ${!editable ? 'readonly' : ''}>${esc(p[k] || '')}</textarea>` : `<input name="${k}" type="${t}" value="${esc(p[k] || '')}" ${!editable ? 'readonly' : ''}>`}
            </div>`).join('')}
        </div>
        ${editable ? `
          <div class="form-actions">
            <button class="btn red" type="submit">Save Club Profile</button>
          </div>` : ''}
      </form>
    </section>`;
}

// Reports View (Treasurer & Admin)
function reportsHTML() {
  if (!canAccessPage('reports')) return accessDeniedHTML();

  const pledged = db.contributions.reduce((a, r) => a + num(r.amount), 0);
  const paid = db.contributions.reduce((a, r) => a + num(r.paid), 0);
  const sponsorPledged = db.sponsors.reduce((a, r) => a + num(r.pledged), 0);
  const sponsorReceived = db.sponsors.reduce((a, r) => a + num(r.received), 0);
  const rc = resultCounts();

  const cats = {};
  db.contributions.forEach(r => cats[r.category || 'Other'] = (cats[r.category || 'Other'] || 0) + num(r.paid));

  return `
    <div class="page-heading">
      <div>
        <h2>Reports & Financial Analytics</h2>
        <p>Official statement of contributions, sponsor support, expenses and net balance.</p>
      </div>
      <div class="heading-actions">
        <button class="btn light" data-export-json>⬇ Full Backup</button>
        <button class="btn light" onclick="window.print()">Print Report</button>
      </div>
    </div>
    <div class="kpi-grid">
      <div class="kpi green"><div class="kpi-label">Combined Club Income</div><div class="kpi-value" style="font-size:20px">${fmtMoney(totalIncome())}</div><div class="kpi-note">${fmtMoney(paid)} contrib. + ${fmtMoney(sponsorReceived)} sponsor</div></div>
      <div class="kpi"><div class="kpi-label">Outstanding Collections</div><div class="kpi-value" style="font-size:20px">${fmtMoney(allOutstanding() + Math.max(0, sponsorPledged - sponsorReceived))}</div><div class="kpi-note">${fmtMoney(allOutstanding())} member + ${fmtMoney(Math.max(0, sponsorPledged - sponsorReceived))} sponsor</div></div>
      <div class="kpi red"><div class="kpi-label">Total Expenses</div><div class="kpi-value" style="font-size:20px">${fmtMoney(totalExpenses())}</div><div class="kpi-note">${db.expenses.length} vouchers (${(db.requisitions || []).filter(r => r.postedExpenseId).length} from requisitions)</div></div>
      <div class="kpi gold"><div class="kpi-label">Net Recorded Balance</div><div class="kpi-value" style="font-size:20px">${fmtMoney(balance())}</div><div class="kpi-note">Live linked income − expenses</div></div>
    </div>
    <div class="grid-reports" style="display:grid;grid-template-columns:1fr 1fr;gap:15px">
      <section class="panel">
        <div class="panel-head"><h3>Contribution Summary</h3></div>
        <div class="report-cards">
          <div class="report-box"><span class="muted">Pledged</span><b>${fmtMoney(pledged)}</b></div>
          <div class="report-box"><span class="muted">Received</span><b>${fmtMoney(paid)}</b></div>
          <div class="report-box"><span class="muted">Outstanding</span><b>${fmtMoney(allOutstanding())}</b></div>
        </div>
        <div style="margin-top:18px">
          ${Object.entries(cats).length ? Object.entries(cats).map(([k, v]) => `
            <div style="margin:11px 0;font-size:11px">
              <div style="display:flex;justify-content:space-between;gap:10px">
                <span>${esc(k)}</span><b>${fmtMoney(v)}</b>
              </div>
              <div class="progress"><span style="width:${Math.min(100, paid ? v / paid * 100 : 0)}%"></span></div>
            </div>`).join('') : '<p class="muted">No contributions recorded.</p>'}
        </div>
      </section>
      <section class="panel">
        <div class="panel-head"><h3>Sponsor Support & Performance</h3></div>
        <div class="report-cards">
          <div class="report-box"><span class="muted">Pledged</span><b>${fmtMoney(sponsorPledged)}</b></div>
          <div class="report-box"><span class="muted">Received</span><b>${fmtMoney(sponsorReceived)}</b></div>
          <div class="report-box"><span class="muted">Sponsors</span><b>${db.sponsors.length}</b></div>
        </div>
        <div style="margin-top:18px">
          <p>Match results</p>
          <p><b>${rc.W}</b> Wins &nbsp; <b>${rc.D}</b> Draws &nbsp; <b>${rc.L}</b> Losses</p>
          <p class="muted" style="font-size:11px">Only played matches with scores entered are counted.</p>
        </div>
      </section>
    </div>
    <section class="panel">
      <div class="panel-head"><h3>Export Financial Registers</h3></div>
      <div class="quick-grid">
        <button class="quick-btn" data-export-csv="contributions"><span>⇩</span>Contributions CSV</button>
        <button class="quick-btn" data-export-csv="expenses"><span>⇩</span>Expenses CSV</button>
        <button class="quick-btn" data-export-csv="sponsors"><span>⇩</span>Sponsors CSV</button>
      </div>
    </section>`;
}

// Settings View (Admin Only)
function settingsHTML() {
  if (normalizeRole(currentUser.role) !== 'Admin') return accessDeniedHTML();

  return `
    <div class="page-heading">
      <div>
        <h2>Settings & Backup</h2>
        <p>Manage club system data, backups, and backend synchronization.</p>
      </div>
    </div>
    <section class="panel">
      <div class="panel-head"><h3>Backend Synchronization</h3></div>
      <div class="notice ${isConnectedToBackend ? 'success-note' : ''}">
        <b>Connection Status:</b> ${isConnectedToBackend ? 'Connected to Laravel Backend API.' : 'Currently running in Standalone / Browser Mode. Start the Laravel server to enable multi-device sync.'}
      </div>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>Backup & Restore</h3></div>
      <p class="muted" style="font-size:12px">Download a complete JSON backup containing all club profile, member, player, match, financial, and user records.</p>
      <div class="heading-actions" style="margin-top:15px">
        <button class="btn red" data-export-json>⬇ Download Full Backup</button>
        <label class="btn light" for="restoreInput">⬆ Restore Backup</label>
        <input id="restoreInput" type="file" accept=".json,application/json" hidden>
      </div>
    </section>
    <section class="panel">
      <div class="panel-head"><h3>Danger Zone</h3></div>
      <p class="muted" style="font-size:12px">This permanently clears local records from this browser. Always download a backup first.</p>
      <button class="btn danger" id="clearAll">Clear All Local Records</button>
    </section>`;
}

// Event Wiring
function wireCommon() {
  document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => setPage(b.dataset.goto)));
  document.querySelectorAll('[data-new]').forEach(b => b.addEventListener('click', () => openForm(b.dataset.new)));
  document.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => openForm(b.dataset.edit, b.dataset.id)));
  document.querySelectorAll('[data-delete]').forEach(b => b.addEventListener('click', () => deleteRecord(b.dataset.delete, b.dataset.id)));
  document.querySelectorAll('[data-receipt]').forEach(b => b.addEventListener('click', () => printReceipt(b.dataset.receipt)));
  document.querySelectorAll('[data-export-csv]').forEach(b => b.addEventListener('click', () => exportCSV(b.dataset.exportCsv)));
  document.querySelectorAll('[data-export-json]').forEach(b => b.addEventListener('click', exportJSON));
  document.querySelectorAll('[data-reset-pass]').forEach(b => b.addEventListener('click', () => openResetPasswordModal(b.dataset.resetPass)));
  const adminQuickReset = document.getElementById('adminQuickResetPass');
  if (adminQuickReset) adminQuickReset.addEventListener('click', () => openResetPasswordModal());
  const changeMyPassBtn = document.getElementById('changeMyPassBtn');
  if (changeMyPassBtn) changeMyPassBtn.addEventListener('click', () => {
    setMobileSidebarOpen(false);
    openChangeMyPasswordModal();
  });
}

function wirePage() {
  const search = document.getElementById('searchBox');
  const filter = document.getElementById('statusFilter');

  if (search) {
    const refresh = () => {
      const term = search.value.toLowerCase();
      const st = filter?.value || '';
      const rows = db[page].filter(r => Object.values(r).some(v => String(v ?? '').toLowerCase().includes(term)) && (!st || r.status === st));
      document.getElementById('tableMount').innerHTML = tableFor(page, rows);
      document.getElementById('recordCount').textContent = `${rows.length} record(s) shown`;
      wireCommon();
    };
    search.addEventListener('input', refresh);
    filter?.addEventListener('change', refresh);
  }

  const pf = document.getElementById('profileForm');
  if (pf) {
    pf.addEventListener('submit', e => {
      e.preventDefault();
      const updated = {};
      for (const [k, v] of new FormData(pf)) updated[k] = v;
      syncBrandEverywhere(updated);
      logActivity('update', `Updated club profile & search identity (${db.profile.clubName})`);
      toast('Club profile & AI/search identity saved everywhere!', 'success');
      render();
    });
  }

  const dbf = document.getElementById('dashboardBrandForm');
  if (dbf) {
    const clubEl = document.getElementById('dashClubName');
    const shortEl = document.getElementById('dashShortName');
    const titleEl = document.getElementById('dashSeoTitle');
    const descEl = document.getElementById('dashSeoDesc');

    const updateSeoPreview = () => {
      const sVal = (shortEl?.value || clubEl?.value || '').trim();
      const tVal = (titleEl?.value || sVal).trim();
      const dVal = (descEl?.value || '').trim();

      const sMeter = document.getElementById('shortNameMeter');
      const tMeter = document.getElementById('seoTitleMeter');
      const pBadge = document.getElementById('seoPreviewBadge');
      const pSite = document.getElementById('previewSiteName');
      const pTitle = document.getElementById('previewSerpTitle');
      const pDesc = document.getElementById('previewSerpDesc');

      if (sMeter) {
        sMeter.textContent = `${sVal.length}/28 chars`;
        sMeter.className = 'seo-meter ' + (sVal.length <= 28 ? 'ok' : sVal.length <= 36 ? 'warn' : 'bad');
      }
      if (tMeter) {
        tMeter.textContent = `${tVal.length}/55 chars`;
        tMeter.className = 'seo-meter ' + (tVal.length <= 55 ? 'ok' : tVal.length <= 62 ? 'warn' : 'bad');
      }
      if (pBadge) {
        pBadge.textContent = tVal.length <= 55 ? 'Concise Width ✓' : 'Too Wide — Shorten';
        pBadge.className = 'seo-meter ' + (tVal.length <= 55 ? 'ok' : tVal.length <= 62 ? 'warn' : 'bad');
      }
      if (pSite) pSite.textContent = sVal || 'Daystar United FC';
      if (pTitle) pTitle.textContent = tVal || 'Daystar United FC';
      if (pDesc) pDesc.textContent = dVal;
    };

    [clubEl, shortEl, titleEl, descEl].forEach(el => {
      if (el) el.addEventListener('input', updateSeoPreview);
    });

    dbf.addEventListener('submit', e => {
      e.preventDefault();
      const clubName = clubEl?.value.trim() || DEFAULT_PROFILE.clubName;
      const shortName = shortEl?.value.trim() || clubName;
      const seoTitle = titleEl?.value.trim() || shortName;
      const motto = document.getElementById('dashMotto')?.value.trim() || DEFAULT_PROFILE.motto;
      const seoDescription = descEl?.value.trim() || DEFAULT_PROFILE.seoDescription;
      const seoKeywords = document.getElementById('dashSeoKeywords')?.value.trim() || DEFAULT_PROFILE.seoKeywords;

      syncBrandEverywhere({
        clubName,
        shortName,
        seoTitle,
        motto,
        seoDescription,
        seoKeywords
      });

      logActivity('update', `Updated club team name & SEO/AI identity: "${clubName}" (Search: "${seoTitle}")`);
      toast(`✅ Updated team name to "${clubName}" and search/AI name to "${shortName}"!`, 'success');
      render();
    });
  }

  const restore = document.getElementById('restoreInput');
  if (restore) restore.addEventListener('change', restoreBackup);

  const clear = document.getElementById('clearAll');
  if (clear) {
    clear.addEventListener('click', () => {
      if (confirm('Permanently clear all club data from this browser? This cannot be undone unless you have a backup.')) {
        db = EMPTY_DB();
        saveDB();
        logActivity('delete', 'Cleared all local records');
        toast('Club data cleared from this browser.');
        render();
      }
    });
  }

  if (page === 'cms') {
    wireCmsPage();
  }
  if (page === 'chat') {
    wireChatPage();
  }
  if (page === 'requisitions') {
    wireRequisitionsPage();
  }
}

function getMergedUserEntries() {
  const byUsername = new Map();
  (db.users || []).forEach(u => {
    const uname = String(u.username || '').trim().toLowerCase();
    if (!uname) return;
    byUsername.set(uname, {
      id: u.id,
      username: uname,
      fullName: u.fullName || uname,
      role: normalizeRole(u.role),
      department: u.department || '',
      email: u.email || '',
      photo: u.photo || AUTHORIZED_ACCOUNTS[uname]?.photo || '',
      status: u.status || 'Active'
    });
  });
  Object.entries(AUTHORIZED_ACCOUNTS).forEach(([uname, acc]) => {
    const key = String(uname || '').trim().toLowerCase();
    if (!key) return;
    if (!byUsername.has(key)) {
      byUsername.set(key, {
        id: key,
        username: key,
        fullName: acc.fullName || key,
        role: normalizeRole(acc.role),
        department: acc.title || '',
        email: acc.email || '',
        photo: acc.photo || '',
        status: acc.status || 'Active'
      });
    }
  });
  return Array.from(byUsername.values());
}

// Super Admin Password Reset Authority
function openResetPasswordModal(targetUsername = '') {
  if (normalizeRole(currentUser?.role) !== 'Admin') {
    toast('Only Super Admin / CEO has authority to reset user passwords.', 'error');
    return;
  }

  const normalizedTarget = String(targetUsername || '').trim().toLowerCase();
  const mergedUsers = getMergedUserEntries();
  const userOptions = mergedUsers
    .map(u => `<option value="${esc(u.username)}" ${u.username === normalizedTarget ? 'selected' : ''}>${esc(u.fullName)} (@${esc(u.username)}) - ${esc(u.role)}</option>`)
    .join('');

  const modal = document.getElementById('modalRoot');
  modal.innerHTML = `
    <div class="modal-backdrop" id="modalBackdrop">
      <section class="modal" style="max-width:540px">
        <div class="modal-head">
          <h3>🔑 Reset User Password</h3>
          <button class="btn light" type="button" id="closeModal">✕ Close</button>
        </div>
        <form id="resetPassForm">
          <div class="notice" style="margin-bottom:15px">
            <b>Super Admin Authority:</b> Use this tool to set or reset login passwords for any registered club official.
          </div>
          <div class="form-grid" style="grid-template-columns:1fr;gap:13px">
            <div class="field">
              <label>Select User Account *</label>
              <select id="resetTargetUser" required>
                ${userOptions}
              </select>
            </div>
            <div class="field">
              <label>New Password *</label>
              <div style="display:flex;gap:8px">
                <input type="text" id="newPasswordInput" required minlength="8" placeholder="Enter new password (min 8 chars)" style="flex:1">
                <button type="button" class="btn light" id="generatePassBtn" title="Generate Secure Password">🎲 Generate</button>
              </div>
              <small class="hint">Click "Generate" for an instant secure club password.</small>
            </div>
          </div>
          <div class="form-actions" style="margin-top:20px">
            <button class="btn light" type="button" id="cancelModal">Cancel</button>
            <button class="btn red" type="submit">Confirm & Reset Password</button>
          </div>
        </form>
      </section>
    </div>`;

  const close = () => modal.innerHTML = '';
  document.getElementById('closeModal').onclick = close;
  document.getElementById('cancelModal').onclick = close;
  document.getElementById('modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop') close(); });

  const genBtn = document.getElementById('generatePassBtn');
  if (genBtn) {
    genBtn.onclick = () => {
      const randomDigits = Math.floor(100 + Math.random() * 900);
      const suggested = `Daystar!2026#${randomDigits}`;
      document.getElementById('newPasswordInput').value = suggested;
    };
  }

  document.getElementById('resetPassForm').addEventListener('submit', async e => {
    e.preventDefault();
    const u = String(document.getElementById('resetTargetUser').value || '').trim().toLowerCase();
    const newPass = document.getElementById('newPasswordInput').value.trim();

    if (!newPass || newPass.length < 8) {
      toast('Password must be at least 8 characters long.', 'error');
      return;
    }

    const dbUser = (db.users || []).find(x => String(x.username || '').trim().toLowerCase() === u);

    if (isConnectedToBackend && currentUser?.token && dbUser && /^\d+$/.test(String(dbUser.id))) {
      try {
        await apiRequest(`/users/${dbUser.id}/reset-password`, {
          method: 'POST',
          body: JSON.stringify({ password: newPass })
        });
      } catch (apiErr) {
        toast(`Failed to reset password on server: ${apiErr.message}`, 'error');
        return;
      }
    }

    if (AUTHORIZED_ACCOUNTS[u]) {
      AUTHORIZED_ACCOUNTS[u].password = newPass;
      saveAccounts();
    } else if (dbUser) {
      syncUserAccountFromRecord(dbUser, newPass);
    } else {
      toast('Selected user account was not found.', 'error');
      return;
    }

    const displayName = AUTHORIZED_ACCOUNTS[u]?.fullName || dbUser?.fullName || u;
    logActivity('update', `Super Admin (${currentUser.fullName}) reset password for user @${u} (${displayName})`);
    close();
    toast(`Password for @${u} (${displayName}) has been reset to: ${newPass}`, 'success');
    render();
  });
}

// Change Own Password (For Super Admin and logged-in officials)
function openChangeMyPasswordModal() {
  if (!currentUser) return;
  const username = String(currentUser.username || '').trim().toLowerCase();
  const acc = AUTHORIZED_ACCOUNTS[username];

  const modal = document.getElementById('modalRoot');
  modal.innerHTML = `
    <div class="modal-backdrop" id="modalBackdrop">
      <section class="modal" style="max-width:500px">
        <div class="modal-head">
          <h3>🔑 Change My Password</h3>
          <button class="btn light" type="button" id="closeModal">✕ Close</button>
        </div>
        <form id="changeMyPassForm">
          <div class="notice success-note" style="margin-bottom:15px">
            Updating login password for <b>${esc(currentUser.fullName)}</b> (@${esc(username)}). Choose a private password that only you will know.
          </div>
          <div class="form-grid" style="grid-template-columns:1fr;gap:12px">
            <div class="field">
              <label>Current Password *</label>
              <input type="password" id="currentPassInput" required placeholder="Enter your current password" autocomplete="current-password">
            </div>
            <div class="field">
              <label>New Private Password *</label>
              <input type="password" id="newOwnPassInput" required minlength="6" placeholder="Enter new password (min 6 characters)" autocomplete="new-password">
            </div>
            <div class="field">
              <label>Confirm New Password *</label>
              <input type="password" id="confirmOwnPassInput" required minlength="6" placeholder="Repeat your new password" autocomplete="new-password">
            </div>
          </div>
          <div class="form-actions" style="margin-top:20px">
            <button class="btn light" type="button" id="cancelModal">Cancel</button>
            <button class="btn red" type="submit">Save My New Password</button>
          </div>
        </form>
      </section>
    </div>`;

  const close = () => modal.innerHTML = '';
  document.getElementById('closeModal').onclick = close;
  document.getElementById('cancelModal').onclick = close;
  document.getElementById('modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop') close(); });

  document.getElementById('changeMyPassForm').addEventListener('submit', async e => {
    e.preventDefault();
    const curr = document.getElementById('currentPassInput').value;
    const newP = document.getElementById('newOwnPassInput').value;
    const confP = document.getElementById('confirmOwnPassInput').value;

    if (newP !== confP) {
      toast('New passwords do not match. Please re-enter carefully.', 'error');
      return;
    }

    if (newP.length < 6) {
      toast('Password must be at least 6 characters long.', 'error');
      return;
    }

    if (isConnectedToBackend && currentUser?.token) {
      try {
        await apiRequest('/me/password', {
          method: 'POST',
          body: JSON.stringify({
            current_password: curr,
            password: newP,
            password_confirmation: confP
          })
        });
      } catch (apiErr) {
        toast(apiErr.message || 'Current password does not match.', 'error');
        return;
      }
    } else if (!acc || acc.password !== curr) {
      toast('Current password does not match. Please verify your current password.', 'error');
      return;
    }

    // Update and persist local password cache if present
    if (AUTHORIZED_ACCOUNTS[username]) {
      AUTHORIZED_ACCOUNTS[username].password = newP;
      saveAccounts();
    }

    logActivity('update', `User @${username} (${currentUser.fullName}) updated their own login password`);
    close();
    toast('Your password has been updated successfully! Remember it for your next sign-in.', 'success');
    render();
  });
}

// Modal Form Handling
function openForm(key, recordId = null) {
  if (!canEdit(key)) {
    toast(`Your role (${currentUser.role}) does not have permission to edit ${key}.`, 'error');
    return;
  }

  const s = SCHEMAS[key];
  if (!s) return;
  const old = recordId ? db[key].find(r => r.id === recordId) : null;
  editing = { key, recordId };
  const isAdminUser = normalizeRole(currentUser?.role) === 'Admin';
  const supportsPhotoUpload = ['players', 'staff', 'users'].includes(key);
  const rawExistingPhoto = supportsPhotoUpload
    ? (old?.photo || (key === 'users' && old?.username ? AUTHORIZED_ACCOUNTS[String(old.username).trim().toLowerCase()]?.photo : '') || '')
    : '';
  const existingPhoto = rawExistingPhoto ? safeUrl(rawExistingPhoto, '') : '';
  const photoTitleMap = {
    players: '📷 Player Profile Picture',
    staff: '📷 Team Management / Staff Photo',
    users: '📷 Management Official Portrait'
  };
  const photoHintMap = {
    players: 'Upload a player portrait from your device or paste an image URL. Displayed on the Admin Dashboard and Players Register.',
    staff: 'Upload a technical or management staff portrait. Displayed on the Admin Dashboard and Team Management Register.',
    users: 'Upload a management official portrait. Displayed on the Admin Dashboard, Management & Users cards, and active sidebar.'
  };

  const playerPhotoField = supportsPhotoUpload ? `
    <div class="player-photo-section">
      <div class="player-photo-section-head">
        <strong>${photoTitleMap[key]}</strong>
        <span class="admin-authority-pill">${isAdminUser ? 'Admin Authority Active' : '🔒 Admin Authority Only'}</span>
      </div>
      <div class="player-photo-uploader">
        <div class="player-photo-preview-frame" id="playerPhotoPreviewFrame">
          ${existingPhoto
            ? `<img src="${esc(existingPhoto)}" alt="Profile portrait preview" id="playerPhotoPreviewImg">`
            : `<span class="player-photo-placeholder" id="playerPhotoPlaceholder">${esc(playerInitials(old?.fullName || 'DF'))}</span>`}
        </div>
        <div class="player-photo-controls">
          <input type="hidden" name="photo" id="playerPhotoValue" value="${esc(existingPhoto)}">
          ${isAdminUser ? `
            <div class="player-photo-btn-row">
              <label class="btn small" for="playerPhotoFile" style="margin:0;cursor:pointer">📁 Choose Picture</label>
              <input type="file" id="playerPhotoFile" accept="image/*" style="display:none">
              <button type="button" class="btn light small" id="clearPlayerPhotoBtn" ${existingPhoto ? '' : 'style="display:none"'}>✕ Remove Photo</button>
            </div>
            <input type="url" id="playerPhotoUrl" value="${/^https?:\/\//i.test(existingPhoto) ? esc(existingPhoto) : ''}" placeholder="Or paste portrait image URL (https://...)">
            <small class="hint">${photoHintMap[key]}</small>
          ` : `
            <div class="notice" style="margin:0;padding:9px 11px">
              <b>🔒 Restricted to Admin:</b> Profile pictures are managed exclusively under Admin authority. You can update the remaining record details below.
            </div>
          `}
        </div>
      </div>
    </div>` : '';

  const fields = s.fields.map(f => {
    const [name, label, type] = f;
    const required = Array.isArray(f[3]) ? false : !!f[3];
    const options = Array.isArray(f[3]) ? f[3] : (Array.isArray(f[4]) ? f[4] : []);
    let control = '';

    if (type === 'select') {
      control = `<select name="${name}" ${required ? 'required' : ''}><option value="">Choose…</option>${options.map(o => `<option value="${esc(o)}" ${old?.[name] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    } else if (type === 'textarea') {
      control = `<textarea name="${name}" ${required ? 'required' : ''}>${esc(old?.[name] || '')}</textarea>`;
    } else {
      control = `<input name="${name}" type="${type}" value="${esc(old?.[name] ?? '')}" ${required ? 'required' : ''} ${type === 'number' ? 'min="0" step="any"' : ''}>`;
    }
    return `<div class="field ${type === 'textarea' ? 'full' : ''}"><label>${esc(label)}${required ? ' *' : ''}</label>${control}</div>`;
  }).join('');

  const userPasswordField = key === 'users' ? `
    <div class="field full">
      <label>${recordId ? 'New Login Password (leave blank to keep existing)' : 'Initial Login Password *'}</label>
      <div style="display:flex;gap:8px">
        <input name="password" id="formUserPassword" type="text" ${recordId ? '' : 'required'} minlength="8" placeholder="${recordId ? 'Leave blank to keep current password (min 8 chars to change)' : 'Enter login password (min 8 characters)'}" style="flex:1" autocomplete="new-password">
        <button type="button" class="btn light" id="formGenUserPass" title="Generate Secure Password">🎲 Generate</button>
      </div>
      <small class="hint">Required so this official can sign in on the portal with their username.</small>
    </div>` : '';

  const supporterPickerHtml = (key === 'contributions' && (db.members || []).length) ? `
    <div style="margin-bottom:14px;padding:10px 12px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">
      <label for="contribMemberPicker" style="font-size:11px;font-weight:800;color:#166534;margin:0">🔗 Link Registered Member / Supporter:</label>
      <select id="contribMemberPicker" style="flex:1;min-width:200px;padding:7px 9px;border-radius:6px;border:1px solid #86efac;font-size:12px">
        <option value="">— Optional: pick member to auto-fill name &amp; phone —</option>
        ${(db.members || []).map(m => `<option value="${esc(m.id)}">${esc(m.fullName)}${m.phone ? ' · ' + esc(m.phone) : ''}${m.category ? ' (' + esc(m.category) + ')' : ''}</option>`).join('')}
      </select>
    </div>` : '';

  const modal = document.getElementById('modalRoot');
  modal.innerHTML = `
    <div class="modal-backdrop" id="modalBackdrop">
      <section class="modal">
        <div class="modal-head">
          <h3>${recordId ? 'Edit' : 'Add'} ${esc(s.singular)}</h3>
          <button class="btn light" type="button" id="closeModal">✕ Close</button>
        </div>
        <form id="recordForm">
          ${supporterPickerHtml}
          <div class="form-grid">${playerPhotoField}${fields}${userPasswordField}</div>
          <div class="form-actions">
            <button class="btn light" type="button" id="cancelModal">Cancel</button>
            <button class="btn red" type="submit">Save Record</button>
          </div>
        </form>
      </section>
    </div>`;

  const close = () => modal.innerHTML = '';
  document.getElementById('closeModal').onclick = close;
  document.getElementById('cancelModal').onclick = close;
  document.getElementById('modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop') close(); });

  const contribPicker = document.getElementById('contribMemberPicker');
  if (contribPicker) {
    contribPicker.onchange = () => {
      const m = (db.members || []).find(x => x.id === contribPicker.value);
      if (!m) return;
      const formEl = document.getElementById('recordForm');
      if (formEl?.elements?.supporter) formEl.elements.supporter.value = m.fullName || '';
      if (formEl?.elements?.phone && m.phone) formEl.elements.phone.value = m.phone;
    };
  }
  if (!recordId && ['contributions', 'sponsors', 'expenses'].includes(key)) {
    const dInput = document.querySelector('#recordForm input[type="date"]');
    if (dInput && !dInput.value) dInput.value = new Date().toISOString().slice(0, 10);
  }

  const formGenPassBtn = document.getElementById('formGenUserPass');
  if (formGenPassBtn) {
    formGenPassBtn.onclick = () => {
      const randomDigits = Math.floor(100 + Math.random() * 900);
      document.getElementById('formUserPassword').value = `Daystar!2026#${randomDigits}`;
    };
  }

  if (supportsPhotoUpload) {
    const photoHidden = document.getElementById('playerPhotoValue');
    const photoFile = document.getElementById('playerPhotoFile');
    const photoUrl = document.getElementById('playerPhotoUrl');
    const clearPhotoBtn = document.getElementById('clearPlayerPhotoBtn');
    const previewFrame = document.getElementById('playerPhotoPreviewFrame');
    const nameInput = document.querySelector('#recordForm input[name="fullName"]');

    const refreshPlayerPhotoPreview = (src) => {
      const cleanSrc = src ? safeUrl(src, '') : '';
      if (photoHidden) photoHidden.value = cleanSrc;
      if (clearPhotoBtn) clearPhotoBtn.style.display = cleanSrc ? '' : 'none';
      if (previewFrame) {
        previewFrame.innerHTML = cleanSrc
          ? `<img src="${esc(cleanSrc)}" alt="Profile portrait preview" id="playerPhotoPreviewImg">`
          : `<span class="player-photo-placeholder" id="playerPhotoPlaceholder">${esc(playerInitials(nameInput?.value || old?.fullName || 'DF'))}</span>`;
      }
    };

    if (nameInput) {
      nameInput.addEventListener('input', () => {
        if (!photoHidden?.value) refreshPlayerPhotoPreview('');
      });
    }
    if (isAdminUser && photoFile) {
      photoFile.addEventListener('change', async (ev) => {
        const file = ev.target.files?.[0];
        if (!file) return;
        try {
          const dataUrl = await readPlayerPhotoAsDataUrl(file, 420);
          if (photoUrl) photoUrl.value = '';
          refreshPlayerPhotoPreview(dataUrl);
          toast('Profile photo ready! Click Save Record to apply.', 'success');
        } catch (err) {
          toast(err.message || 'Could not load selected image.', 'error');
        }
      });
    }
    if (isAdminUser && photoUrl) {
      photoUrl.addEventListener('input', () => {
        const val = photoUrl.value.trim();
        refreshPlayerPhotoPreview(val);
      });
    }
    if (isAdminUser && clearPhotoBtn) {
      clearPhotoBtn.addEventListener('click', () => {
        if (photoFile) photoFile.value = '';
        if (photoUrl) photoUrl.value = '';
        refreshPlayerPhotoPreview('');
      });
    }
  }

  document.getElementById('recordForm').addEventListener('submit', async e => {
    e.preventDefault();
    const obj = { ...(old || {}), id: old?.id || id() };
    let submittedUserPassword = '';
    for (const [k, v] of new FormData(e.target)) {
      if (key === 'users' && k === 'password') {
        submittedUserPassword = String(v || '').trim();
      } else {
        obj[k] = v;
      }
    }

    if (key === 'users') {
      obj.username = String(obj.username || '').trim().toLowerCase();
      if (!/^[a-z0-9._-]{2,50}$/.test(obj.username)) {
        toast('Username must be 2–50 characters using letters, numbers, dots, underscores, or hyphens.', 'error');
        return;
      }
      const duplicate = db.users.find(u => u.id !== obj.id && String(u.username || '').trim().toLowerCase() === obj.username);
      if (duplicate) {
        toast(`Username @${obj.username} is already assigned to ${duplicate.fullName}.`, 'error');
        return;
      }
      if (!recordId && submittedUserPassword.length < 8) {
        toast('Initial login password must be at least 8 characters long.', 'error');
        return;
      }
      if (recordId && submittedUserPassword && submittedUserPassword.length < 8) {
        toast('New password must be at least 8 characters long.', 'error');
        return;
      }
    }

    if (key === 'contributions') {
      obj.amount = num(obj.amount);
      obj.paid = num(obj.paid);
      obj.status = obj.paid >= obj.amount && obj.amount > 0 ? 'Paid' : obj.paid > 0 ? 'Partially paid' : obj.status || 'Pledged';
      obj.linkedSource = obj.linkedSource || 'Club Contribution';
    }
    if (key === 'sponsors') {
      obj.pledged = num(obj.pledged);
      obj.received = num(obj.received);
      obj.status = obj.pledged > 0 && obj.received >= obj.pledged ? 'Completed' : (obj.status || 'Active');
    }
    if (key === 'matches') {
      if (obj.daystarGoals !== '' && obj.opponentGoals !== '' && obj.status === 'Scheduled') obj.status = 'Played';
    }
    if (key === 'expenses') obj.amount = num(obj.amount);
    if (key === 'players') {
      ['jersey', 'appearances', 'goals', 'assists', 'cleanSheets', 'minutesPlayed'].forEach(nf => {
        if (obj[nf] !== '' && obj[nf] != null) obj[nf] = num(obj[nf]);
      });
    }
    if (supportsPhotoUpload) {
      obj.photo = isAdminUser ? safeUrl(obj.photo || '', '') : (rawExistingPhoto ? safeUrl(rawExistingPhoto, '') : '');
    }

    if (key === 'users' && isConnectedToBackend && currentUser?.token) {
      const userPayload = {
        full_name: obj.fullName,
        username: obj.username,
        email: obj.email || null,
        role: obj.role,
        department: obj.department || null,
        phone: obj.phone || null,
        photo: obj.photo || null
      };
      try {
        if (recordId && /^\d+$/.test(String(recordId))) {
          const updatePayload = {
            ...userPayload,
            active: obj.status === 'Active',
            ...(submittedUserPassword ? { password: submittedUserPassword } : {})
          };
          const updated = await apiRequest(`/users/${recordId}`, { method: 'PUT', body: JSON.stringify(updatePayload) });
          const mapped = mapApiRecordToLocal('users', updated);
          obj.id = mapped.id;
          obj.status = mapped.status || obj.status;
        } else {
          const created = await apiRequest('/users', {
            method: 'POST',
            body: JSON.stringify({ ...userPayload, password: submittedUserPassword })
          });
          obj.id = String(created.id);
          if (obj.status && obj.status !== 'Active') {
            await apiRequest(`/users/${obj.id}/status`, {
              method: 'PATCH',
              body: JSON.stringify({ active: false })
            });
          }
        }
      } catch (apiErr) {
        toast(`Could not save user on server: ${apiErr.message}`, 'error');
        return;
      }
    }

    const idx = db[key].findIndex(r => r.id === obj.id);
    if (idx >= 0) db[key][idx] = obj;
    else db[key].push(obj);

    saveDB();

    if (key === 'users') {
      syncUserAccountFromRecord(obj, submittedUserPassword, old?.username || '');
      const oldUname = String(old?.username || '').trim().toLowerCase();
      if (currentUser && (currentUser.username === oldUname || currentUser.username === obj.username)) {
        const perm = getRolePermissions(obj.role);
        setSession({
          ...currentUser,
          username: obj.username,
          fullName: obj.fullName,
          role: perm.role,
          title: obj.department || perm.defaultTitle,
          badgeClass: perm.badgeClass,
          photo: obj.photo || ''
        });
        updateSidebarUserAvatar();
      }
    } else if (isConnectedToBackend && currentUser?.token) {
      const apiEndpoint = `/${key}`;
      const payload = mapLocalRecordToApi(key, obj);
      try {
        if (recordId && /^\d+$/.test(String(recordId))) {
          const updated = await apiRequest(`${apiEndpoint}/${recordId}`, { method: 'PUT', body: JSON.stringify(payload) });
          const i = db[key].findIndex(r => r.id === obj.id);
          if (i >= 0) db[key][i] = mapApiRecordToLocal(key, updated);
        } else {
          const created = await apiRequest(apiEndpoint, { method: 'POST', body: JSON.stringify(payload) });
          const i = db[key].findIndex(r => r.id === obj.id);
          if (i >= 0) db[key][i] = mapApiRecordToLocal(key, created);
        }
        saveDB();
      } catch (apiErr) {
        toast(`Saved locally (API sync note: ${apiErr.message})`, 'info');
      }
    }
    logActivity(recordId ? 'update' : 'create', `${recordId ? 'Updated' : 'Created'} ${s.singular}: ${obj.fullName || obj.supporter || obj.opponent || obj.title || obj.description || obj.name || 'Record'}`);
    if (key === 'matches' && typeof syncPortalMatchesToPublicContent === 'function') {
      syncPortalMatchesToPublicContent(true);
    }
    if ((key === 'players' || key === 'staff') && typeof syncPortalPlayersToPublicContent === 'function') {
      syncPortalPlayersToPublicContent();
    }
    if ((key === 'players' || key === 'staff') && typeof syncPortalPlayersToPublicContent === 'function') {
      syncPortalPlayersToPublicContent();
    }
    close();
    render();
    toast(`${s.singular} ${recordId ? 'updated' : 'saved'} successfully.${key === 'matches' ? ' Public fixtures & league table auto-updated!' : (key === 'players' || key === 'staff') ? ' Public Squad & Player Profile synced!' : ''}`, 'success');
  });
}

window.markContributionPaid = async function(recordId) {
  if (!canEdit('contributions')) {
    toast('Your role does not have permission to update contributions.', 'error');
    return;
  }
  const r = (db.contributions || []).find(x => x.id === recordId);
  if (!r) return;
  const targetAmt = Math.max(num(r.amount), num(r.paid));
  r.amount = targetAmt;
  r.paid = targetAmt;
  r.status = 'Paid';
  saveDB();
  if (isConnectedToBackend && currentUser?.token && /^\d+$/.test(String(recordId))) {
    try {
      await apiRequest(`/contributions/${recordId}`, { method: 'PUT', body: JSON.stringify(mapLocalRecordToApi('contributions', r)) });
    } catch (e) {}
  }
  logActivity('update', `Marked contribution from ${r.supporter} as Paid (${fmtMoney(r.paid)})`);
  render();
  toast(`Marked ${r.supporter} (${fmtMoney(r.paid)}) as Paid! Linked to Club Income & Net Balance.`, 'success');
};

window.markSponsorReceived = async function(recordId) {
  if (!canEdit('sponsors')) {
    toast('Your role does not have permission to update sponsor support.', 'error');
    return;
  }
  const r = (db.sponsors || []).find(x => x.id === recordId);
  if (!r) return;
  r.received = Math.max(num(r.pledged), num(r.received));
  if (num(r.pledged) > 0 && r.received >= num(r.pledged)) r.status = 'Completed';
  saveDB();
  if (isConnectedToBackend && currentUser?.token && /^\d+$/.test(String(recordId))) {
    try {
      await apiRequest(`/sponsors/${recordId}`, { method: 'PUT', body: JSON.stringify(mapLocalRecordToApi('sponsors', r)) });
    } catch (e) {}
  }
  logActivity('update', `Recorded sponsor funds received from ${r.sponsor}: ${fmtMoney(r.received)}`);
  render();
  toast(`Sponsor income from ${r.sponsor} (${fmtMoney(r.received)}) linked to Total Club Income!`, 'success');
};

async function deleteRecord(key, recordId) {
  if (!canEdit(key)) {
    toast(`Your role does not have permission to delete from ${key}.`, 'error');
    return;
  }
  const row = db[key].find(r => r.id === recordId);
  if (!row) return;
  if (key === 'users' && currentUser && String(row.username || '').trim().toLowerCase() === String(currentUser.username || '').trim().toLowerCase()) {
    toast('You cannot delete your own active account.', 'error');
    return;
  }
  if (confirm(`Delete this ${SCHEMAS[key].singular.toLowerCase()} record?`)) {
    if (isConnectedToBackend && currentUser?.token && /^\d+$/.test(String(recordId))) {
      try {
        await apiRequest(`/${key}/${recordId}`, { method: 'DELETE' });
      } catch (apiErr) {
        if (key === 'users') {
          toast(`Failed to delete user on server: ${apiErr.message}`, 'error');
          return;
        }
      }
    }
    db[key] = db[key].filter(r => r.id !== recordId);
    saveDB();
    if (key === 'matches' && typeof syncPortalMatchesToPublicContent === 'function') {
      syncPortalMatchesToPublicContent(true);
    }
    if ((key === 'players' || key === 'staff') && typeof syncPortalPlayersToPublicContent === 'function') {
      syncPortalPlayersToPublicContent();
    }
    if (key === 'users' && row.username) {
      const uname = String(row.username).trim().toLowerCase();
      if (AUTHORIZED_ACCOUNTS[uname]) {
        delete AUTHORIZED_ACCOUNTS[uname];
        saveAccounts();
      }
    }
    logActivity('delete', `Deleted ${SCHEMAS[key].singular}: ${row.fullName || row.supporter || row.opponent || row.title || row.description || 'Record'}`);
    render();
    toast('Record deleted.');
  }
}

// Exports & Receipts
function exportCSV(key) {
  const s = SCHEMAS[key], rows = db[key];
  if (!s) return;
  const fields = s.fields.map(f => f[0]), heads = s.fields.map(f => f[1]);
  const csv = [heads, ...rows.map(r => fields.map(k => r[k] ?? ''))].map(row => row.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  download(`${key}_daystar_records.csv`, '\ufeff' + csv, 'text/csv;charset=utf-8');
  logActivity('create', `Exported ${s.label} to CSV`);
  toast(`${s.label} CSV exported.`, 'success');
}

function exportJSON() {
  const data = { ...db, application: 'Daystar United FC Management System', schemaVersion: 2, exportedAt: new Date().toISOString() };
  download(`daystar_fc_backup_${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2), 'application/json');
  logActivity('create', 'Downloaded complete system JSON backup');
  toast('Full backup exported.', 'success');
}

function download(name, content, type) {
  const blob = new Blob([content], { type }), url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function restoreBackup(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const incoming = JSON.parse(reader.result);
      if (!incoming || !incoming.profile || !Array.isArray(incoming.players) || !Array.isArray(incoming.contributions)) {
        throw new Error('Not a compatible Daystar backup file.');
      }
      if (!confirm('Restoring replaces all current records in this browser. Continue?')) return;
      const fresh = EMPTY_DB();
      db = { ...fresh, ...incoming, profile: { ...DEFAULT_PROFILE, ...incoming.profile } };
      for (const k of Object.keys(SCHEMAS)) if (!Array.isArray(db[k])) db[k] = [];
      saveDB();
      reconcileUsersAndAccounts();
      logActivity('update', 'Restored club database from backup');
      render();
      toast('Backup restored successfully.', 'success');
    } catch (err) {
      toast(err.message || 'Could not restore backup.', 'error');
    } finally {
      e.target.value = '';
    }
  };
  reader.readAsText(file);
}

function printReceipt(recordId) {
  const r = db.contributions.find(x => x.id === recordId);
  if (!r) return;
  const w = window.open('', '_blank', 'width=700,height=750');
  if (!w) {
    toast('Please allow pop-ups to print receipts.', 'error');
    return;
  }
  w.document.write(`
    <!doctype html>
    <html>
    <head>
      <title>Contribution Receipt</title>
      <style>
        body{font:14px Arial,sans-serif;padding:35px;color:#111}
        .head{text-align:center;border-bottom:3px solid #e21d2b;padding-bottom:15px}
        .head img{width:80px;height:80px;object-fit:contain}
        .line{display:flex;justify-content:space-between;gap:25px;border-bottom:1px solid #ddd;padding:12px 0}
        .foot{margin-top:35px;text-align:center;color:#555;font-size:12px}
      </style>
    </head>
    <body>
      <div class="head">
        <img src="assets/daystar-logo.png" onerror="this.style.display='none'">
        <h1>${esc(db.profile.clubName)}</h1>
        <p>${esc(db.profile.location)}</p>
        <h2>CONTRIBUTION RECEIPT</h2>
      </div>
      <div class="line"><b>Receipt / Reference</b><span>${esc(r.reference || 'Not provided')}</span></div>
      <div class="line"><b>Date</b><span>${fmtDate(r.date)}</span></div>
      <div class="line"><b>Received from</b><span>${esc(r.supporter)}</span></div>
      <div class="line"><b>Purpose</b><span>${esc(r.purpose)}</span></div>
      <div class="line"><b>Support category</b><span>${esc(r.category)}</span></div>
      <div class="line"><b>Amount pledged</b><span>${fmtMoney(r.amount)}</span></div>
      <div class="line"><b>Amount received</b><strong>${fmtMoney(r.paid)}</strong></div>
      <div class="line"><b>Payment method</b><span>${esc(r.method || '—')}</span></div>
      <div class="line"><b>Received by</b><span>${esc(r.receivedBy || '—')}</span></div>
      <div class="foot">
        <b>Thank you for supporting community football.</b>
        <p>${esc(db.profile.motto)}</p>
      </div>
      <script>window.onload = () => window.print();<\/script>
    </body>
    </html>`);
  w.document.close();
}

/* ==========================================================================
   TREASURY MATCHDAY REQUISITION, ADMIN APPROVAL SEAL & PDF GENERATOR
   ========================================================================== */

const REQUISITION_CATEGORIES = [
  'Refreshments & Water',
  'Transport & Fuel',
  'Medical & First Aid',
  'Match Officials & Referees',
  'Kit & Match Equipment',
  'Ground & Venue Prep',
  'Media & Admin',
  'Allowances & Welfare',
  'Other'
];

function getNextRequisitionNumber() {
  const year = new Date().getFullYear();
  const count = (db.requisitions || []).length + 1;
  return `REQ-${year}-${String(count).padStart(3, '0')}`;
}

function computeRequisitionTotal(items) {
  return (Array.isArray(items) ? items : []).reduce((sum, it) => {
    return sum + Math.max(0, num(it.qty)) * Math.max(0, num(it.unitCost));
  }, 0);
}

function buildApprovalStampSvg(req) {
  const code = String(req?.approvalCode || 'APPR-DUFC-VERIFIED').toUpperCase();
  const dt = req?.approvedAt ? new Date(req.approvedAt) : new Date();
  const dateStr = isNaN(dt.getTime())
    ? new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()
    : dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
  const approver = String(req?.approvedBy || 'CLUB ADMIN').toUpperCase().slice(0, 22);
  const clubShort = String(db.profile?.shortName || 'DAYSTAR UNITED FC').toUpperCase().slice(0, 22);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="200" height="200">
    <defs>
      <path id="stampTopArc" d="M 38,120 A 82,82 0 1,1 202,120" />
      <path id="stampBotArc" d="M 204,128 A 84,84 0 0,1 36,128" />
    </defs>
    <g transform="rotate(-7 120 120)">
      <circle cx="120" cy="120" r="110" fill="rgba(255,255,255,0.92)" stroke="#c8001a" stroke-width="5" />
      <circle cx="120" cy="120" r="100" fill="none" stroke="#071d3b" stroke-width="2" stroke-dasharray="4 3" />
      <circle cx="120" cy="120" r="66" fill="none" stroke="#c8001a" stroke-width="1.8" />
      <text font-family="Arial,sans-serif" font-size="11.5" font-weight="900" fill="#071d3b" letter-spacing="1.6">
        <textPath href="#stampTopArc" startOffset="50%" text-anchor="middle">${esc(clubShort)} ★ TREASURY</textPath>
      </text>
      <text font-family="Arial,sans-serif" font-size="10" font-weight="800" fill="#071d3b" letter-spacing="1.1">
        <textPath href="#stampBotArc" startOffset="50%" text-anchor="middle">${esc(code)}</textPath>
      </text>
      <rect x="20" y="92" width="200" height="44" rx="6" fill="#c8001a" stroke="#071d3b" stroke-width="2.5" />
      <text x="120" y="121" text-anchor="middle" font-family="Arial,sans-serif" font-size="26" font-weight="900" fill="#ffffff" letter-spacing="3">APPROVED</text>
      <text x="120" y="79" text-anchor="middle" font-family="Arial,sans-serif" font-size="10.5" font-weight="800" fill="#b45309" letter-spacing="1.2">★ OFFICIAL SEAL ★</text>
      <text x="120" y="154" text-anchor="middle" font-family="Arial,sans-serif" font-size="10.5" font-weight="800" fill="#071d3b">${esc(dateStr)}</text>
      <text x="120" y="168" text-anchor="middle" font-family="Arial,sans-serif" font-size="9" font-weight="700" fill="#475569">BY: ${esc(approver)}</text>
    </g>
  </svg>`;
}

function buildApprovalStampDataUrl(req) {
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(buildApprovalStampSvg(req));
}

function requisitionStatusPill(status) {
  const s = status || 'Draft';
  if (s === 'Approved') return '<span class="audit-badge create" style="background:#dcfce7;color:#15803d;border:1px solid #86efac">✅ APPROVED &amp; STAMPED</span>';
  if (s === 'Pending Approval') return '<span class="audit-badge update" style="background:#fef3c7;color:#b45309;border:1px solid #fcd34d">⏳ PENDING ADMIN APPROVAL</span>';
  if (s === 'Returned') return '<span class="audit-badge delete" style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5">↩ RETURNED FOR REVISION</span>';
  return '<span class="audit-badge" style="background:#f1f5f9;color:#475569;border:1px solid #cbd5e1">📝 DRAFT</span>';
}

function requisitionsTableHTML(rows) {
  if (!rows.length) {
    return `<div class="empty-state"><b>No matchday requisitions found</b>${canEdit('requisitions') ? 'Click <b>"＋ New Matchday Requisition"</b> above to create a matchday item list for Admin approval.' : ''}</div>`;
  }
  const isAdmin = normalizeRole(currentUser?.role) === 'Admin';
  const editable = canEdit('requisitions');

  return `
    <table>
      <thead>
        <tr>
          <th>Req. No</th>
          <th>Matchday / Event</th>
          <th>Match Date &amp; Venue</th>
          <th>Items</th>
          <th>Total (UGX)</th>
          <th>Prepared By</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map(r => {
          const itemCount = Array.isArray(r.items) ? r.items.length : 0;
          const total = num(r.totalAmount ?? computeRequisitionTotal(r.items));
          const canModify = editable && (r.status === 'Draft' || r.status === 'Returned' || (isAdmin && r.status !== 'Approved'));
          return `
            <tr>
              <td><b>${esc(r.reqNo || r.id)}</b></td>
              <td>
                <b>${esc(r.matchTitle || 'Matchday Requisition')}</b>
                <div class="muted" style="font-size:11px">${esc(r.competition || 'Daystar United FC')}</div>
              </td>
              <td>
                <b>${fmtDate(r.matchDate)}</b>
                <div class="muted" style="font-size:11px">${esc(r.venue || 'Alua Playground')}</div>
              </td>
              <td>${itemCount} item(s)</td>
              <td><b>${fmtMoney(total)}</b></td>
              <td>${esc(r.requestedBy || 'Treasurer')}</td>
              <td>${requisitionStatusPill(r.status)}</td>
              <td class="row-actions">
                <button class="icon-btn" onclick="openRequisitionViewModal('${esc(r.id)}')">👁️ ${isAdmin && r.status === 'Pending Approval' ? 'Review &amp; Approve' : 'View'}</button>
                ${isAdmin && r.status === 'Pending Approval' ? `<button class="icon-btn" style="color:#15803d;font-weight:800" onclick="approveRequisition('${esc(r.id)}')">✅ Approve</button>` : ''}
                ${isAdmin && r.status === 'Pending Approval' ? `<button class="icon-btn" style="color:#b91c1c" onclick="returnRequisition('${esc(r.id)}')">↩ Return</button>` : ''}
                <button class="icon-btn" style="color:#b91c1c;font-weight:800" onclick="downloadRequisitionPDF('${esc(r.id)}')" title="Download PDF">⬇ PDF</button>
                <button class="icon-btn" onclick="printRequisitionDocument('${esc(r.id)}')" title="Print Requisition">🖨️ Print</button>
                ${canModify ? `<button class="icon-btn" onclick="openRequisitionFormModal('${esc(r.id)}')">Edit</button>` : ''}
                ${(r.status === 'Draft' || r.status === 'Returned') && editable ? `<button class="icon-btn" style="color:#0369a1;font-weight:700" onclick="submitRequisitionToAdmin('${esc(r.id)}')">📤 Submit</button>` : ''}
                ${r.status === 'Approved' && !r.postedExpenseId ? `<button class="icon-btn" style="color:#0369a1;font-weight:700" onclick="postRequisitionToExpenses('${esc(r.id)}')">📒 Expense</button>` : ''}
                ${canModify ? `<button class="icon-btn delete" onclick="deleteRequisition('${esc(r.id)}')">Delete</button>` : ''}
              </td>
            </tr>`;
        }).join('')}
      </tbody>
    </table>`;
}

function requisitionsHTML() {
  if (!canAccessPage('requisitions')) return accessDeniedHTML();

  const reqs = Array.isArray(db.requisitions) ? db.requisitions : [];
  const pendingCount = reqs.filter(r => r.status === 'Pending Approval').length;
  const approvedList = reqs.filter(r => r.status === 'Approved');
  const approvedTotal = approvedList.reduce((s, r) => s + num(r.totalAmount ?? computeRequisitionTotal(r.items)), 0);
  const isAdmin = normalizeRole(currentUser?.role) === 'Admin';
  const editable = canEdit('requisitions');

  return `
    <div class="page-heading">
      <div>
        <h2>📑 Matchday Treasury Requisitions</h2>
        <p>Treasury prepares matchday item lists, submits them to the Admin for official approval &amp; stamp, and exports approved PDFs for disbursement &amp; printing.</p>
      </div>
      <div class="heading-actions">
        ${editable ? `<button class="btn red" onclick="openRequisitionFormModal()">＋ New Matchday Requisition</button>` : ''}
      </div>
    </div>

    ${isAdmin && pendingCount ? `
      <div class="notice" style="margin-bottom:16px;border-left:4px solid #c8001a;background:#fff5f5">
        <b>⏳ Action Required (Admin Approval):</b> You have <b>${pendingCount}</b> matchday requisition(s) submitted by the Treasury awaiting your review, approval stamp, and PDF sign-off.
      </div>` : ''}

    <div class="kpi-grid">
      <div class="kpi"><div class="kpi-label">Total Requisitions</div><div class="kpi-value">${reqs.length}</div><div class="kpi-note">All matchday requests</div></div>
      <div class="kpi gold"><div class="kpi-label">Pending Admin Approval</div><div class="kpi-value">${pendingCount}</div><div class="kpi-note">Awaiting official stamp</div></div>
      <div class="kpi green"><div class="kpi-label">Approved &amp; Stamped</div><div class="kpi-value">${approvedList.length}</div><div class="kpi-note">Ready for PDF &amp; print</div></div>
      <div class="kpi red"><div class="kpi-label">Approved Budget Total</div><div class="kpi-value" style="font-size:20px">${fmtMoney(approvedTotal)}</div><div class="kpi-note">Authorized matchday funds</div></div>
    </div>

    <section class="panel">
      <div class="panel-head">
        <h3>Matchday Requisition Register</h3>
        <span class="muted" style="font-size:11px" id="reqRecordCount">${reqs.length} requisition(s)</span>
      </div>
      <div class="toolbar">
        <input class="search" id="reqSearchBox" placeholder="Search by req no, matchday, venue, item, or official…">
        <select class="filter" id="reqStatusFilter">
          <option value="">All statuses</option>
          <option value="Pending Approval" ${reqInitialFilter === 'Pending Approval' ? 'selected' : ''}>Pending Approval</option>
          <option value="Approved" ${reqInitialFilter === 'Approved' ? 'selected' : ''}>Approved</option>
          <option value="Draft" ${reqInitialFilter === 'Draft' ? 'selected' : ''}>Draft</option>
          <option value="Returned" ${reqInitialFilter === 'Returned' ? 'selected' : ''}>Returned</option>
        </select>
      </div>
      <div id="reqTableMount" class="table-wrap">${requisitionsTableHTML(reqInitialFilter ? reqs.filter(r => r.status === reqInitialFilter) : reqs)}</div>
    </section>`;
}

function wireRequisitionsPage() {
  const search = document.getElementById('reqSearchBox');
  const filter = document.getElementById('reqStatusFilter');
  if (!search) return;
  if (reqInitialFilter && filter) {
    filter.value = reqInitialFilter;
    reqInitialFilter = '';
  }

  const refresh = () => {
    const term = search.value.toLowerCase();
    const st = filter?.value || '';
    const all = Array.isArray(db.requisitions) ? db.requisitions : [];
    const filtered = all.filter(r => {
      if (st && r.status !== st) return false;
      if (!term) return true;
      const itemText = (r.items || []).map(i => `${i.name} ${i.category}`).join(' ').toLowerCase();
      return [r.reqNo, r.matchTitle, r.venue, r.competition, r.requestedBy, r.status, itemText]
        .some(v => String(v || '').toLowerCase().includes(term));
    });
    const mount = document.getElementById('reqTableMount');
    const cnt = document.getElementById('reqRecordCount');
    if (mount) mount.innerHTML = requisitionsTableHTML(filtered);
    if (cnt) cnt.textContent = `${filtered.length} requisition(s) shown`;
  };
  search.addEventListener('input', refresh);
  filter?.addEventListener('change', refresh);
}

function openRequisitionFormModal(reqId = null) {
  if (!canEdit('requisitions')) {
    toast('Only Treasury and Admin officials can prepare matchday requisitions.', 'error');
    return;
  }
  const existing = reqId ? (db.requisitions || []).find(x => x.id === reqId) : null;
  const isEdit = !!existing;
  const pubFixtures = (loadPublicContent().fixtures || []).filter(f => f.status !== 'Played');
  const portalMatches = (db.matches || []).filter(m => m.status !== 'Cancelled');

  const matchOptions = [];
  pubFixtures.forEach(f => {
    matchOptions.push({
      label: `${f.homeTeam} vs ${f.awayTeam} (${f.date})`,
      title: `${f.homeTeam} vs ${f.awayTeam}`,
      date: extractIsoDateForInput(f),
      venue: f.venue || 'Alua Primary School Playground',
      comp: f.comp || 'ADFA Arua City Zone 5th Division'
    });
  });
  portalMatches.forEach(m => {
    const title = m.homeAway === 'Away' ? `${m.opponent} vs ${db.profile.shortName || 'Daystar United'}` : `${db.profile.shortName || 'Daystar United'} vs ${m.opponent}`;
    matchOptions.push({
      label: `${title} (${m.date || 'TBD'})`,
      title,
      date: m.date || new Date().toISOString().slice(0, 10),
      venue: m.venue || db.profile.homeGround || 'Alua Primary School Playground',
      comp: m.competition || 'West Nile Regional League'
    });
  });

  const initialItems = (existing?.items && existing.items.length) ? existing.items : [
    { name: 'Drinking Water (20L / Cartons)', category: 'Refreshments & Water', qty: 4, unit: 'Cartons', unitCost: 15000 },
    { name: 'Squad Matchday Transport / Fuel', category: 'Transport & Fuel', qty: 1, unit: 'Trip', unitCost: 120000 }
  ];

  const modal = document.getElementById('modalRoot');
  modal.innerHTML = `
    <div class="modal-backdrop" id="modalBackdrop">
      <section class="modal" style="max-width:860px;width:96%">
        <div class="modal-head">
          <h3>${isEdit ? '✏️ Edit Matchday Requisition' : '📑 New Matchday Treasury Requisition Form'}</h3>
          <button class="btn light" type="button" id="closeReqModal">✕ Close</button>
        </div>
        <form id="requisitionForm">
          <div class="notice" style="margin-bottom:14px">
            <b>Treasury Requisition Workflow:</b> List all items and costs required for the matchday, then click <b>"Submit to Admin"</b> for official approval, stamping, and PDF generation.
          </div>

          <div class="form-grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px">
            <div class="field">
              <label>Requisition Number *</label>
              <input type="text" id="reqNoInput" value="${esc(existing?.reqNo || getNextRequisitionNumber())}" required>
            </div>
            <div class="field">
              <label>Pick Scheduled Matchday (Optional)</label>
              <select id="reqMatchPreset">
                <option value="">— Select scheduled match or type below —</option>
                ${matchOptions.map((m, idx) => `<option value="${idx}">${esc(m.label)}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label>Matchday / Event Title *</label>
              <input type="text" id="reqMatchTitle" value="${esc(existing?.matchTitle || (matchOptions[0]?.title || 'Daystar United vs Mvara Boys'))}" required placeholder="e.g. Daystar United vs Mvara Boys">
            </div>
            <div class="field">
              <label>Match Date *</label>
              <input type="date" id="reqMatchDate" value="${esc(existing?.matchDate || (matchOptions[0]?.date || new Date().toISOString().slice(0, 10)))}" required>
            </div>
            <div class="field">
              <label>Venue / Pitch *</label>
              <input type="text" id="reqVenue" value="${esc(existing?.venue || (matchOptions[0]?.venue || 'Alua Primary School Playground'))}" required>
            </div>
            <div class="field">
              <label>Competition *</label>
              <input type="text" id="reqCompetition" value="${esc(existing?.competition || (matchOptions[0]?.comp || 'ADFA Arua City Zone 5th Division'))}" required>
            </div>
            <div class="field">
              <label>Prepared / Requested By *</label>
              <input type="text" id="reqRequestedBy" value="${esc(existing?.requestedBy || currentUser.fullName)}" required>
            </div>
            <div class="field">
              <label>Treasury Notes / Justification</label>
              <input type="text" id="reqNotes" value="${esc(existing?.notes || '')}" placeholder="e.g. Matchday 1 logistics, squad welfare & medical prep">
            </div>
          </div>

          <!-- Dynamic Matchday Line Items Table -->
          <div style="margin-top:18px;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden">
            <div style="background:#f8fafc;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;border-bottom:1px solid #e2e8f0">
              <strong style="font-size:13px;color:var(--navy)">📦 Matchday Items Required</strong>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn light small" id="loadStdMatchKitBtn">⚡ Load Standard Matchday Kit</button>
                <button type="button" class="btn blue small" id="addReqItemRowBtn">＋ Add Item Row</button>
              </div>
            </div>
            <div class="table-wrap" style="max-height:300px;overflow-y:auto">
              <table style="margin:0;width:100%">
                <thead>
                  <tr>
                    <th style="min-width:190px">Item Description *</th>
                    <th style="min-width:140px">Category</th>
                    <th style="width:74px">Qty *</th>
                    <th style="width:90px">Unit</th>
                    <th style="width:120px">Unit Cost (UGX) *</th>
                    <th style="width:120px">Line Total</th>
                    <th style="width:44px"></th>
                  </tr>
                </thead>
                <tbody id="reqItemsBody"></tbody>
              </table>
            </div>
            <div style="background:#f1f5f9;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid #cbd5e1">
              <span class="muted" style="font-size:12px">All amounts in Uganda Shillings (UGX)</span>
              <div style="font-size:16px;font-weight:900;color:var(--navy)">GRAND TOTAL: <span id="reqGrandTotalLabel" style="color:#c8001a">UGX 0</span></div>
            </div>
          </div>

          <div class="form-actions" style="margin-top:18px;justify-content:space-between;flex-wrap:wrap">
            <button type="button" class="btn light" id="cancelReqModal">Cancel</button>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <button type="button" class="btn light" id="saveReqDraftBtn">💾 Save as Draft</button>
              <button type="submit" class="btn red">📤 Submit Requisition to Admin</button>
            </div>
          </div>
        </form>
      </section>
    </div>`;

  const closeFn = () => modal.innerHTML = '';
  document.getElementById('closeReqModal').onclick = closeFn;
  document.getElementById('cancelReqModal').onclick = closeFn;
  document.getElementById('modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop') closeFn(); });

  const tbody = document.getElementById('reqItemsBody');

  const recalcGrandTotal = () => {
    let total = 0;
    tbody.querySelectorAll('tr').forEach(tr => {
      const q = num(tr.querySelector('.ri-qty')?.value);
      const c = num(tr.querySelector('.ri-cost')?.value);
      const line = Math.max(0, q) * Math.max(0, c);
      total += line;
      const cell = tr.querySelector('.ri-total');
      if (cell) cell.textContent = fmtMoney(line);
    });
    const lbl = document.getElementById('reqGrandTotalLabel');
    if (lbl) lbl.textContent = fmtMoney(total);
  };

  const addItemRow = (item = {}) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><input type="text" class="ri-name" value="${esc(item.name || '')}" required placeholder="e.g. Mineral Water, Fuel, Ice"></td>
      <td>
        <select class="ri-cat">
          ${REQUISITION_CATEGORIES.map(c => `<option value="${esc(c)}" ${item.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
        </select>
      </td>
      <td><input type="number" class="ri-qty" min="1" step="any" value="${esc(item.qty ?? 1)}" required></td>
      <td><input type="text" class="ri-unit" value="${esc(item.unit || 'Pcs')}" placeholder="Pcs / L"></td>
      <td><input type="number" class="ri-cost" min="0" step="any" value="${esc(item.unitCost ?? 0)}" required></td>
      <td class="ri-total" style="font-weight:800;color:var(--navy);white-space:nowrap">UGX 0</td>
      <td><button type="button" class="icon-btn delete ri-remove" title="Remove row">✕</button></td>
    `;
    tr.querySelectorAll('.ri-qty, .ri-cost').forEach(el => el.addEventListener('input', recalcGrandTotal));
    tr.querySelector('.ri-remove').onclick = () => {
      if (tbody.querySelectorAll('tr').length <= 1) {
        toast('At least one item row is required.', 'error');
        return;
      }
      tr.remove();
      recalcGrandTotal();
    };
    tbody.appendChild(tr);
    recalcGrandTotal();
  };

  initialItems.forEach(addItemRow);

  document.getElementById('addReqItemRowBtn').onclick = () => addItemRow({ category: 'Other', qty: 1, unit: 'Pcs', unitCost: 0 });
  document.getElementById('loadStdMatchKitBtn').onclick = () => {
    tbody.innerHTML = '';
    [
      { name: 'Drinking Water (Squad & Technical Bench)', category: 'Refreshments & Water', qty: 5, unit: 'Cartons', unitCost: 15000 },
      { name: 'Halftime Oranges & Glucose / Energy', category: 'Refreshments & Water', qty: 25, unit: 'Players', unitCost: 3000 },
      { name: 'First Aid Kit & Ice Packs Replenishment', category: 'Medical & First Aid', qty: 1, unit: 'Set', unitCost: 45000 },
      { name: 'Team & Equipment Transport / Fuel', category: 'Transport & Fuel', qty: 1, unit: 'Trip', unitCost: 120000 },
      { name: 'Match Officials Refreshments & Ground Chalk', category: 'Ground & Venue Prep', qty: 1, unit: 'Lot', unitCost: 40000 }
    ].forEach(addItemRow);
    toast('Loaded standard matchday requisition items. Adjust quantities or costs as needed.', 'info');
  };

  document.getElementById('reqMatchPreset').onchange = (e) => {
    const idx = e.target.value;
    if (idx === '') return;
    const m = matchOptions[Number(idx)];
    if (!m) return;
    document.getElementById('reqMatchTitle').value = m.title;
    document.getElementById('reqMatchDate').value = m.date;
    document.getElementById('reqVenue').value = m.venue;
    document.getElementById('reqCompetition').value = m.comp;
  };

  const collectAndSave = (targetStatus) => {
    const items = [];
    let valid = true;
    tbody.querySelectorAll('tr').forEach(tr => {
      const name = tr.querySelector('.ri-name')?.value.trim();
      const category = tr.querySelector('.ri-cat')?.value || 'Other';
      const qty = Math.max(0, num(tr.querySelector('.ri-qty')?.value));
      const unit = tr.querySelector('.ri-unit')?.value.trim() || 'Pcs';
      const unitCost = Math.max(0, num(tr.querySelector('.ri-cost')?.value));
      if (!name || qty <= 0) valid = false;
      items.push({ name, category, qty, unit, unitCost, total: qty * unitCost });
    });

    if (!valid || !items.length) {
      toast('Please fill in a valid item name and quantity (> 0) for every row.', 'error');
      return;
    }

    const totalAmount = computeRequisitionTotal(items);
    const nowIso = new Date().toISOString();
    const record = {
      ...(existing || {}),
      id: existing?.id || 'req_' + Date.now(),
      reqNo: document.getElementById('reqNoInput').value.trim() || getNextRequisitionNumber(),
      matchTitle: document.getElementById('reqMatchTitle').value.trim(),
      matchDate: document.getElementById('reqMatchDate').value,
      venue: document.getElementById('reqVenue').value.trim(),
      competition: document.getElementById('reqCompetition').value.trim(),
      requestedBy: document.getElementById('reqRequestedBy').value.trim() || currentUser.fullName,
      requestedRole: existing?.requestedRole || (currentUser.title || currentUser.role),
      notes: document.getElementById('reqNotes').value.trim(),
      items,
      totalAmount,
      status: targetStatus,
      createdAt: existing?.createdAt || nowIso,
      submittedAt: targetStatus === 'Pending Approval' ? nowIso : (existing?.submittedAt || ''),
      approvedBy: targetStatus === 'Approved' ? existing?.approvedBy : '',
      approvedRole: targetStatus === 'Approved' ? existing?.approvedRole : '',
      approvedAt: targetStatus === 'Approved' ? existing?.approvedAt : '',
      approvalCode: targetStatus === 'Approved' ? existing?.approvalCode : '',
      adminRemarks: targetStatus === 'Pending Approval' ? '' : (existing?.adminRemarks || '')
    };

    if (!Array.isArray(db.requisitions)) db.requisitions = [];
    const idx = db.requisitions.findIndex(x => x.id === record.id);
    if (idx >= 0) db.requisitions[idx] = record;
    else db.requisitions.unshift(record);
    saveDB();

    logActivity(isEdit ? 'update' : 'create', `${targetStatus === 'Pending Approval' ? 'Submitted' : 'Saved draft'} matchday requisition ${record.reqNo} (${record.matchTitle} · ${fmtMoney(totalAmount)})`);
    closeFn();
    render();
    updateRequisitionBadge();
    updateNotificationBell(targetStatus === 'Pending Approval');
    toast(
      targetStatus === 'Pending Approval'
        ? `Requisition ${record.reqNo} submitted to Admin for approval!`
        : `Requisition ${record.reqNo} saved as draft.`,
      'success'
    );
  };

  document.getElementById('saveReqDraftBtn').onclick = () => {
    const form = document.getElementById('requisitionForm');
    if (form && !form.reportValidity()) return;
    collectAndSave('Draft');
  };

  document.getElementById('requisitionForm').onsubmit = (e) => {
    e.preventDefault();
    collectAndSave('Pending Approval');
  };
}

function submitRequisitionToAdmin(reqId) {
  const req = (db.requisitions || []).find(x => x.id === reqId);
  if (!req) return;
  req.status = 'Pending Approval';
  req.submittedAt = new Date().toISOString();
  req.adminRemarks = '';
  saveDB();
  logActivity('update', `Submitted matchday requisition ${req.reqNo} (${req.matchTitle}) to Admin for approval`);
  toast(`Requisition ${req.reqNo} submitted to Admin!`, 'success');
  render();
  updateRequisitionBadge();
  updateNotificationBell(true);
}

function approveRequisition(reqId, remarksFromModal = null) {
  if (normalizeRole(currentUser?.role) !== 'Admin') {
    toast('Only the Club Admin / CEO can approve and stamp requisitions.', 'error');
    return;
  }
  const req = (db.requisitions || []).find(x => x.id === reqId);
  if (!req) return;

  const remarks = remarksFromModal !== null
    ? remarksFromModal
    : (document.getElementById('reqAdminRemarks')?.value.trim() || 'Approved for matchday disbursement.');

  const now = new Date();
  const stampDatePart = now.toISOString().slice(0, 10).replace(/-/g, '');
  const randomCode = Math.floor(1000 + Math.random() * 9000);

  req.status = 'Approved';
  req.approvedBy = currentUser.fullName;
  req.approvedRole = currentUser.title || currentUser.role;
  req.approvedAt = now.toISOString();
  req.approvalCode = req.approvalCode || `APPR-DUFC-${stampDatePart}-${randomCode}`;
  req.adminRemarks = remarks;
  saveDB();

  // Auto-post approved requisition into Expenses & Budget so financial totals stay linked automatically
  postRequisitionToExpenses(req.id, true);

  logActivity('update', `Admin (${currentUser.fullName}) approved & stamped requisition ${req.reqNo} (${fmtMoney(req.totalAmount)}) [${req.approvalCode}]`);
  toast(`Requisition ${req.reqNo} APPROVED with Official Seal (${req.approvalCode}) & auto-posted to Expenses!`, 'success');
  render();
  updateRequisitionBadge();
  updateNotificationBell(true);
  openRequisitionViewModal(req.id);
}

function returnRequisition(reqId) {
  if (normalizeRole(currentUser?.role) !== 'Admin') {
    toast('Only the Club Admin / CEO can return requisitions.', 'error');
    return;
  }
  const req = (db.requisitions || []).find(x => x.id === reqId);
  if (!req) return;
  const remarks = document.getElementById('reqAdminRemarks')?.value.trim() || 'Please review item quantities / costs and resubmit.';
  req.status = 'Returned';
  req.adminRemarks = remarks;
  saveDB();

  logActivity('update', `Admin returned requisition ${req.reqNo} for revision: ${remarks}`);
  document.getElementById('modalRoot').innerHTML = '';
  toast(`Requisition ${req.reqNo} returned to Treasury for revision.`, 'info');
  render();
  updateRequisitionBadge();
  updateNotificationBell(true);
}

function deleteRequisition(reqId) {
  if (!canEdit('requisitions')) return;
  const req = (db.requisitions || []).find(x => x.id === reqId);
  if (!req) return;
  if (req.status === 'Approved' && normalizeRole(currentUser?.role) !== 'Admin') {
    toast('Approved requisitions cannot be deleted by non-Admin users.', 'error');
    return;
  }
  if (confirm(`Delete requisition ${req.reqNo} (${req.matchTitle})?`)) {
    if (req.postedExpenseId) {
      db.expenses = (db.expenses || []).filter(e => e.id !== req.postedExpenseId);
    }
    db.requisitions = db.requisitions.filter(x => x.id !== reqId);
    saveDB();
    logActivity('delete', `Deleted requisition ${req.reqNo}`);
    toast('Requisition deleted.');
    render();
  }
}

async function postRequisitionToExpenses(reqId, silentAuto = false) {
  const req = (db.requisitions || []).find(x => x.id === reqId);
  if (!req || req.status !== 'Approved') return;
  const total = num(req.totalAmount ?? computeRequisitionTotal(req.items));
  if (req.postedExpenseId) {
    const existingExp = (db.expenses || []).find(e => e.id === req.postedExpenseId);
    if (existingExp) {
      existingExp.amount = total;
      existingExp.description = `Approved Matchday Requisition ${req.reqNo}: ${req.matchTitle}`;
      saveDB();
      if (!silentAuto) toast('Linked expense record refreshed in Expenses & Budget.', 'info');
      return;
    }
  }
  const expObj = {
    id: id(),
    date: req.matchDate || new Date().toISOString().slice(0, 10),
    category: 'Matchday Operations',
    description: `Approved Matchday Requisition ${req.reqNo}: ${req.matchTitle}`,
    amount: total,
    paidTo: req.requestedBy || 'Club Treasury',
    method: 'Cash',
    reference: `${req.reqNo} / ${req.approvalCode}`,
    approvedBy: req.approvedBy || currentUser.fullName,
    activity: req.matchTitle,
    notes: `${(req.items || []).length} items approved on ${fmtTime(req.approvedAt)}`
  };
  db.expenses.push(expObj);
  req.postedExpenseId = expObj.id;
  saveDB();

  if (isConnectedToBackend && currentUser?.token) {
    try {
      const created = await apiRequest('/expenses', { method: 'POST', body: JSON.stringify(mapLocalRecordToApi('expenses', expObj)) });
      const i = db.expenses.findIndex(r => r.id === expObj.id);
      if (i >= 0) db.expenses[i] = mapApiRecordToLocal('expenses', created);
      saveDB();
    } catch (e) {}
  }

  logActivity('create', `${silentAuto ? 'Auto-posted' : 'Posted'} approved requisition ${req.reqNo} (${fmtMoney(total)}) to Expenses & Budget`);
  if (!silentAuto) {
    toast(`Posted ${req.reqNo} (${fmtMoney(total)}) to Expenses & Budget!`, 'success');
    openRequisitionViewModal(req.id);
  }
}

function openRequisitionViewModal(reqId) {
  const req = (db.requisitions || []).find(x => x.id === reqId);
  if (!req) return;
  const isAdmin = normalizeRole(currentUser?.role) === 'Admin';
  const total = num(req.totalAmount ?? computeRequisitionTotal(req.items));
  const isApproved = req.status === 'Approved';

  const modal = document.getElementById('modalRoot');
  modal.innerHTML = `
    <div class="modal-backdrop" id="modalBackdrop">
      <section class="modal" style="max-width:820px;width:96%">
        <div class="modal-head">
          <h3>📑 Matchday Requisition Voucher · ${esc(req.reqNo)}</h3>
          <button class="btn light" type="button" id="closeReqViewModal">✕ Close</button>
        </div>

        <div style="border:1px solid #cbd5e1;border-top:4px solid #c8001a;border-radius:8px;padding:22px;background:#fff;position:relative">
          <!-- Voucher Header -->
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;border-bottom:2px solid #e2e8f0;padding-bottom:14px;margin-bottom:16px">
            <div style="display:flex;align-items:center;gap:12px">
              <img src="assets/daystar-logo.png" alt="Club Crest" style="width:54px;height:54px;object-fit:contain" onerror="this.src='assets/daystar-crest.svg'">
              <div>
                <h4 style="margin:0;font-size:17px;color:#071d3b;font-weight:900">${esc(db.profile.clubName)}</h4>
                <div style="font-size:11px;color:#475569">${esc(db.profile.location)}</div>
                <div style="font-size:11px;font-weight:800;color:#c8001a;margin-top:2px">TREASURY &amp; ACCOUNTING DEPARTMENT · MATCHDAY REQUISITION</div>
              </div>
            </div>
            <div style="text-align:right">
              <div style="font-size:15px;font-weight:900;color:#071d3b">${esc(req.reqNo)}</div>
              <div style="margin-top:4px">${requisitionStatusPill(req.status)}</div>
            </div>
          </div>

          <!-- Matchday Meta -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:12px 14px;font-size:12px;margin-bottom:16px">
            <div><span class="muted">Matchday / Fixture:</span><br><b>${esc(req.matchTitle)}</b></div>
            <div><span class="muted">Match Date:</span><br><b>${fmtDate(req.matchDate)}</b></div>
            <div><span class="muted">Venue:</span><br><b>${esc(req.venue || '—')}</b></div>
            <div><span class="muted">Competition:</span><br><b>${esc(req.competition || '—')}</b></div>
            <div><span class="muted">Prepared By:</span><br><b>${esc(req.requestedBy)}</b> <small class="muted">(${esc(req.requestedRole || 'Treasurer')})</small></div>
            <div><span class="muted">Submitted:</span><br><b>${req.submittedAt ? fmtTime(req.submittedAt) : 'Draft'}</b></div>
          </div>

          ${req.notes ? `<div style="font-size:12px;margin-bottom:14px;padding:8px 12px;background:#fffbeb;border-left:3px solid #d97706;border-radius:4px"><b>Treasury Justification:</b> ${esc(req.notes)}</div>` : ''}

          <!-- Items Table -->
          <div class="table-wrap" style="border:1px solid #e2e8f0;border-radius:6px;margin-bottom:16px">
            <table style="margin:0;width:100%">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Item Description</th>
                  <th>Category</th>
                  <th>Qty &amp; Unit</th>
                  <th>Unit Cost</th>
                  <th>Line Total</th>
                </tr>
              </thead>
              <tbody>
                ${(req.items || []).map((it, idx) => `
                  <tr>
                    <td>${idx + 1}</td>
                    <td><b>${esc(it.name)}</b></td>
                    <td>${esc(it.category)}</td>
                    <td>${esc(it.qty)} ${esc(it.unit || 'Pcs')}</td>
                    <td>${fmtMoney(it.unitCost)}</td>
                    <td><b>${fmtMoney(num(it.qty) * num(it.unitCost))}</b></td>
                  </tr>`).join('')}
              </tbody>
              <tfoot>
                <tr style="background:#071d3b;color:#fff">
                  <td colspan="5" style="text-align:right;font-weight:800;padding:10px 12px">TOTAL REQUISITION AMOUNT</td>
                  <td style="font-weight:900;font-size:14px;padding:10px 12px">${fmtMoney(total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <!-- Signatures & Official Approval Seal -->
          <div style="display:grid;grid-template-columns:1fr auto 1fr;gap:16px;align-items:center;border-top:1px dashed #cbd5e1;padding-top:16px">
            <div style="font-size:12px">
              <div class="muted" style="font-size:10px;text-transform:uppercase;font-weight:700">Prepared &amp; Requested By</div>
              <div style="font-weight:800;color:#071d3b;font-size:13px;margin-top:4px">${esc(req.requestedBy)}</div>
              <div class="muted" style="font-size:11px">${esc(req.requestedRole || 'Club Treasurer')}</div>
              <div class="muted" style="font-size:10.5px;margin-top:2px">${req.submittedAt ? fmtTime(req.submittedAt) : fmtTime(req.createdAt)}</div>
            </div>

            <div style="text-align:center">
              ${isApproved
                ? `<div style="width:155px;height:155px;margin:0 auto">${buildApprovalStampSvg(req)}</div>`
                : `<div style="border:2px dashed #cbd5e1;border-radius:50%;width:120px;height:120px;display:grid;place-items:center;color:#94a3b8;font-size:11px;font-weight:800;text-align:center;padding:10px">AWAITING<br>ADMIN<br>APPROVAL SEAL</div>`}
            </div>

            <div style="font-size:12px;text-align:right">
              <div class="muted" style="font-size:10px;text-transform:uppercase;font-weight:700">Authorized &amp; Approved By</div>
              ${isApproved ? `
                <div style="font-weight:800;color:#15803d;font-size:13px;margin-top:4px">${esc(req.approvedBy)}</div>
                <div class="muted" style="font-size:11px">${esc(req.approvedRole || 'Club Admin / CEO')}</div>
                <div style="font-size:10.5px;color:#071d3b;font-weight:700;margin-top:2px">Seal ID: ${esc(req.approvalCode)}</div>
                <div class="muted" style="font-size:10.5px">${fmtTime(req.approvedAt)}</div>
              ` : `
                <div style="font-weight:700;color:#b45309;margin-top:4px">${esc(req.status)}</div>
                ${req.adminRemarks ? `<div class="muted" style="font-size:11px;margin-top:3px">"${esc(req.adminRemarks)}"</div>` : ''}
              `}
            </div>
          </div>

          ${isApproved && req.adminRemarks ? `
            <div style="margin-top:12px;font-size:11.5px;background:#f0fdf4;border-left:3px solid #16a34a;padding:8px 12px;border-radius:4px">
              <b>Admin Approval Remarks:</b> ${esc(req.adminRemarks)}
            </div>` : ''}
        </div>

        <!-- Admin Approval Action Bar -->
        ${isAdmin && req.status === 'Pending Approval' ? `
          <div style="margin-top:16px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:14px">
            <label style="display:block;font-size:12px;font-weight:700;color:var(--navy);margin-bottom:6px">Admin Approval Remarks / Disbursement Note</label>
            <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
              <input type="text" id="reqAdminRemarks" placeholder="e.g. Approved for matchday disbursement from Club Treasury" style="flex:1;min-width:220px">
              <button type="button" class="btn light" style="border-color:#dc2626;color:#b91c1c" onclick="returnRequisition('${esc(req.id)}')">↩ Return to Treasurer</button>
              <button type="button" class="btn green" style="background:#15803d;color:#fff;font-weight:800" onclick="approveRequisition('${esc(req.id)}')">✅ Approve &amp; Stamp Seal</button>
            </div>
          </div>` : ''}

        <!-- Download PDF / Print / Expense Post Footer -->
        <div class="form-actions" style="margin-top:16px;justify-content:space-between;flex-wrap:wrap">
          <div>
            ${isApproved && !req.postedExpenseId
              ? `<button type="button" class="btn blue" onclick="postRequisitionToExpenses('${esc(req.id)}')">📒 Record in Expenses &amp; Budget</button>`
              : (isApproved && req.postedExpenseId ? `<span class="status-chip"><span class="live-dot"></span> Recorded in Expenses</span>` : '')}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn light" id="cancelReqViewModal">Close</button>
            <button type="button" class="btn light" onclick="printRequisitionDocument('${esc(req.id)}')">🖨️ Print</button>
            <button type="button" class="btn red" onclick="downloadRequisitionPDF('${esc(req.id)}')">⬇ Download ${isApproved ? 'Approved ' : ''}PDF</button>
          </div>
        </div>
      </section>
    </div>`;

  const closeFn = () => modal.innerHTML = '';
  document.getElementById('closeReqViewModal').onclick = closeFn;
  document.getElementById('cancelReqViewModal').onclick = closeFn;
  document.getElementById('modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop') closeFn(); });
}

function loadImageSafe(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    if (window.location.protocol.startsWith('http') && !src.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapCanvasText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  if (!words.length) return [''];
  const lines = [];
  let line = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = line + ' ' + words[i];
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      lines.push(line);
      line = words[i];
    }
  }
  lines.push(line);
  return lines;
}

function buildPdfBlobFromCanvases(canvases) {
  const enc = new TextEncoder();
  const chunks = [];
  let offset = 0;
  const pushBytes = (bytes) => {
    chunks.push(bytes);
    offset += bytes.length;
  };
  const pushStr = (str) => pushBytes(enc.encode(str));

  const pageCount = canvases.length;
  // Object IDs: 1 = Catalog, 2 = Pages, then for each page i:
  // pageObj = 3 + i*3, imgObj = 4 + i*3, contentObj = 5 + i*3
  const offsets = new Array(3 + pageCount * 3).fill(0);
  const pageIds = [];
  for (let i = 0; i < pageCount; i++) pageIds.push(3 + i * 3);

  pushStr('%PDF-1.4\n');
  pushBytes(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));

  offsets[1] = offset;
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets[2] = offset;
  pushStr(`2 0 obj\n<< /Type /Pages /Kids [${pageIds.map(idNum => `${idNum} 0 R`).join(' ')}] /Count ${pageCount} >>\nendobj\n`);

  for (let i = 0; i < pageCount; i++) {
    const canvas = canvases[i];
    const dataUrl = canvas.toDataURL('image/jpeg', 0.93);
    const base64 = dataUrl.split(',')[1];
    const binStr = atob(base64);
    const jpegBytes = new Uint8Array(binStr.length);
    for (let j = 0; j < binStr.length; j++) jpegBytes[j] = binStr.charCodeAt(j);

    const pId = 3 + i * 3;
    const imId = 4 + i * 3;
    const cId = 5 + i * 3;
    const streamCmd = `q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n`;
    const streamBytes = enc.encode(streamCmd);

    offsets[pId] = offset;
    pushStr(`${pId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${imId} 0 R >> >> /Contents ${cId} 0 R >>\nendobj\n`);

    offsets[imId] = offset;
    pushStr(`${imId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`);
    pushBytes(jpegBytes);
    pushStr('\nendstream\nendobj\n');

    offsets[cId] = offset;
    pushStr(`${cId} 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n`);
    pushBytes(streamBytes);
    pushStr('endstream\nendobj\n');
  }

  const xrefOffset = offset;
  const totalObjs = offsets.length;
  pushStr(`xref\n0 ${totalObjs}\n0000000000 65535 f \n`);
  for (let i = 1; i < totalObjs; i++) {
    pushStr(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
  }
  pushStr(`trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  return new Blob(chunks, { type: 'application/pdf' });
}

function drawApprovalStampOnCanvas(ctx, cx, cy, req) {
  const code = String(req?.approvalCode || 'APPR-DUFC-VERIFIED').toUpperCase();
  const dt = req?.approvedAt ? new Date(req.approvedAt) : new Date();
  const dateStr = isNaN(dt.getTime())
    ? new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()
    : dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
  const approver = String(req?.approvedBy || 'CLUB ADMIN').toUpperCase().slice(0, 20);
  const clubShort = String(db.profile?.shortName || 'DAYSTAR UNITED FC').toUpperCase().slice(0, 20);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-7 * Math.PI / 180);

  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.arc(0, 0, 96, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#c8001a';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(0, 0, 96, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#071d3b';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.arc(0, 0, 86, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = '#c8001a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 58, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#071d3b';
  ctx.font = 'bold 10.5px Arial, sans-serif';
  ctx.fillText(clubShort, 0, -64);

  ctx.fillStyle = '#b45309';
  ctx.font = 'bold 10px Arial, sans-serif';
  ctx.fillText('★ OFFICIAL SEAL ★', 0, -40);

  ctx.fillStyle = '#c8001a';
  ctx.strokeStyle = '#071d3b';
  ctx.lineWidth = 2.5;
  ctx.fillRect(-88, -22, 176, 40);
  ctx.strokeRect(-88, -22, 176, 40);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.fillText('APPROVED', 0, 6);

  ctx.fillStyle = '#071d3b';
  ctx.font = 'bold 11px Arial, sans-serif';
  ctx.fillText(dateStr, 0, 36);

  ctx.fillStyle = '#475569';
  ctx.font = 'bold 9.5px Arial, sans-serif';
  ctx.fillText(`BY: ${approver}`, 0, 50);

  ctx.fillStyle = '#071d3b';
  ctx.font = 'bold 9px Arial, sans-serif';
  ctx.fillText(code, 0, 72);

  ctx.restore();
}

async function downloadRequisitionPDF(reqId) {
  const req = (db.requisitions || []).find(x => x.id === reqId);
  if (!req) {
    toast('Requisition record not found.', 'error');
    return;
  }

  try {
    const W = 1240;
    const H = 1754;
    const margin = 76;
    const contentW = W - margin * 2;
    const isApproved = req.status === 'Approved';
    const total = num(req.totalAmount ?? computeRequisitionTotal(req.items));

    const crestImg = await loadImageSafe('assets/daystar-logo.png').then(im => im || loadImageSafe('assets/daystar-crest.svg'));

    const renderAllPages = (includeCrestImg) => {
      const makePageCanvas = () => {
        const c = document.createElement('canvas');
        c.width = W;
        c.height = H;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);
        return { c, ctx };
      };

      const pages = [];
      let { c: curCanvas, ctx } = makePageCanvas();
      pages.push(curCanvas);

      // Header Banner
      ctx.fillStyle = '#071d3b';
      ctx.fillRect(0, 0, W, 154);
      ctx.fillStyle = '#c8001a';
      ctx.fillRect(0, 154, W, 8);

      if (includeCrestImg && crestImg) {
        try {
          ctx.drawImage(crestImg, margin, 26, 102, 102);
        } catch (e) {}
      } else {
        ctx.fillStyle = '#c8001a';
        ctx.beginPath();
        ctx.arc(margin + 51, 77, 46, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 28px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('DUFC', margin + 51, 87);
        ctx.textAlign = 'left';
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 34px Arial, sans-serif';
      ctx.fillText(String(db.profile.clubName || 'DAYSTAR UNITED FC'), margin + 122, 68);
      ctx.font = '18px Arial, sans-serif';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(String(db.profile.location || 'Oluko Subcounty, Ayivu East, Arua City, Uganda'), margin + 122, 98);
      ctx.fillStyle = '#f2c94c';
      ctx.font = 'bold 16px Arial, sans-serif';
      ctx.fillText('TREASURY & ACCOUNTING DEPARTMENT · OFFICIAL MATCHDAY REQUISITION', margin + 122, 128);

      // Document Title & Req No
      let y = 212;
      ctx.fillStyle = '#071d3b';
      ctx.font = 'bold 28px Arial, sans-serif';
      ctx.fillText('MATCHDAY REQUISITION VOUCHER', margin, y);

      ctx.textAlign = 'right';
      ctx.font = 'bold 24px Arial, sans-serif';
      ctx.fillStyle = '#c8001a';
      ctx.fillText(String(req.reqNo || 'REQ'), W - margin, y - 4);
      ctx.font = 'bold 16px Arial, sans-serif';
      ctx.fillStyle = isApproved ? '#15803d' : '#b45309';
      ctx.fillText(`STATUS: ${String(req.status || 'DRAFT').toUpperCase()}`, W - margin, y + 22);
      ctx.textAlign = 'left';

      // Metadata Box
      y += 42;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.fillRect(margin, y, contentW, 146);
      ctx.strokeRect(margin, y, contentW, 146);

      const metaPairs = [
        ['Matchday / Fixture:', req.matchTitle || '—', 'Match Date:', fmtDate(req.matchDate)],
        ['Venue / Stadium:', req.venue || '—', 'Competition:', req.competition || '—'],
        ['Prepared By:', `${req.requestedBy || 'Treasurer'} (${req.requestedRole || 'Treasury'})`, 'Submitted On:', req.submittedAt ? fmtTime(req.submittedAt) : 'Draft']
      ];
      let my = y + 36;
      metaPairs.forEach(([l1, v1, l2, v2]) => {
        ctx.fillStyle = '#64748b';
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.fillText(l1, margin + 20, my);
        ctx.fillText(l2, margin + contentW / 2 + 12, my);
        ctx.fillStyle = '#0f172a';
        ctx.font = '17px Arial, sans-serif';
        ctx.fillText(String(v1).slice(0, 38), margin + 175, my);
        ctx.fillText(String(v2).slice(0, 36), margin + contentW / 2 + 148, my);
        my += 40;
      });

      y += 168;
      if (req.notes) {
        ctx.fillStyle = '#fffbeb';
        ctx.fillRect(margin, y, contentW, 44);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(margin, y, 6, 44);
        ctx.fillStyle = '#1e293b';
        ctx.font = '16px Arial, sans-serif';
        ctx.fillText(`Justification: ${String(req.notes).slice(0, 92)}`, margin + 18, y + 28);
        y += 62;
      }

      const drawTableHeader = (startY) => {
        ctx.fillStyle = '#071d3b';
        ctx.fillRect(margin, startY, contentW, 44);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText('#', margin + 14, startY + 28);
        ctx.fillText('ITEM DESCRIPTION', margin + 54, startY + 28);
        ctx.fillText('CATEGORY', margin + 455, startY + 28);
        ctx.fillText('QTY / UNIT', margin + 655, startY + 28);
        ctx.textAlign = 'right';
        ctx.fillText('UNIT COST', margin + 915, startY + 28);
        ctx.fillText('LINE TOTAL', W - margin - 14, startY + 28);
        ctx.textAlign = 'left';
        return startY + 44;
      };

      y = drawTableHeader(y);

      const items = Array.isArray(req.items) ? req.items : [];
      items.forEach((it, idx) => {
        ctx.font = '16px Arial, sans-serif';
        const descLines = wrapCanvasText(ctx, it.name || '', 380).slice(0, 2);
        const rowH = descLines.length > 1 ? 58 : 44;

        if (y + rowH > H - 360) {
          ({ c: curCanvas, ctx } = makePageCanvas());
          pages.push(curCanvas);
          y = drawTableHeader(80);
        }

        ctx.fillStyle = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
        ctx.fillRect(margin, y, contentW, rowH);
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.strokeRect(margin, y, contentW, rowH);

        ctx.fillStyle = '#475569';
        ctx.font = '16px Arial, sans-serif';
        ctx.fillText(String(idx + 1), margin + 14, y + 27);

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 16px Arial, sans-serif';
        descLines.forEach((ln, li) => ctx.fillText(ln, margin + 54, y + 25 + li * 20));

        ctx.fillStyle = '#475569';
        ctx.font = '15px Arial, sans-serif';
        ctx.fillText(String(it.category || 'Other').slice(0, 22), margin + 455, y + 27);
        ctx.fillText(`${num(it.qty)} ${String(it.unit || 'Pcs')}`, margin + 655, y + 27);

        ctx.textAlign = 'right';
        ctx.fillText(fmtMoney(it.unitCost), margin + 915, y + 27);
        ctx.fillStyle = '#071d3b';
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText(fmtMoney(num(it.qty) * num(it.unitCost)), W - margin - 14, y + 27);
        ctx.textAlign = 'left';

        y += rowH;
      });

      // Grand Total Bar
      ctx.fillStyle = '#071d3b';
      ctx.fillRect(margin, y, contentW, 52);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px Arial, sans-serif';
      ctx.fillText('TOTAL REQUISITION AMOUNT', margin + 20, y + 33);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#f2c94c';
      ctx.font = 'bold 24px Arial, sans-serif';
      ctx.fillText(fmtMoney(total), W - margin - 16, y + 34);
      ctx.textAlign = 'left';
      y += 82;

      if (y > H - 340) {
        ({ c: curCanvas, ctx } = makePageCanvas());
        pages.push(curCanvas);
        y = 90;
      }

      // Signatures & Official Approval Seal Section
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.strokeRect(margin, y, contentW, 240);

      // Left: Prepared By
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 14px Arial, sans-serif';
      ctx.fillText('PREPARED & SUBMITTED BY (TREASURY)', margin + 24, y + 36);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 20px Arial, sans-serif';
      ctx.fillText(String(req.requestedBy || 'Club Treasurer'), margin + 24, y + 84);
      ctx.fillStyle = '#475569';
      ctx.font = '16px Arial, sans-serif';
      ctx.fillText(String(req.requestedRole || 'Treasurer'), margin + 24, y + 112);
      ctx.fillText(req.submittedAt ? `Submitted: ${fmtTime(req.submittedAt)}` : 'Draft', margin + 24, y + 140);
      ctx.strokeStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(margin + 24, y + 195);
      ctx.lineTo(margin + 310, y + 195);
      ctx.stroke();
      ctx.font = '13px Arial, sans-serif';
      ctx.fillText('Treasury Officer Signature', margin + 24, y + 216);

      // Center: Official Vector Approval Stamp / Seal
      if (isApproved) {
        drawApprovalStampOnCanvas(ctx, W / 2, y + 120, req);
      } else {
        ctx.strokeStyle = '#cbd5e1';
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(W / 2, y + 120, 74, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'center';
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.fillText('PENDING ADMIN SEAL', W / 2, y + 124);
        ctx.textAlign = 'left';
      }

      // Right: Approved By
      ctx.textAlign = 'right';
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 14px Arial, sans-serif';
      ctx.fillText('AUTHORIZED & APPROVED BY (ADMIN)', W - margin - 24, y + 36);
      if (isApproved) {
        ctx.fillStyle = '#15803d';
        ctx.font = 'bold 20px Arial, sans-serif';
        ctx.fillText(String(req.approvedBy || 'Club Administrator'), W - margin - 24, y + 84);
        ctx.fillStyle = '#475569';
        ctx.font = '16px Arial, sans-serif';
        ctx.fillText(String(req.approvedRole || 'Club CEO / Administrator'), W - margin - 24, y + 112);
        ctx.fillStyle = '#071d3b';
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.fillText(`Seal ID: ${req.approvalCode || ''}`, W - margin - 24, y + 140);
        ctx.fillStyle = '#475569';
        ctx.font = '15px Arial, sans-serif';
        ctx.fillText(`Approved: ${fmtTime(req.approvedAt)}`, W - margin - 24, y + 166);
      } else {
        ctx.fillStyle = '#b45309';
        ctx.font = 'bold 18px Arial, sans-serif';
        ctx.fillText(String(req.status || 'Pending').toUpperCase(), W - margin - 24, y + 88);
      }
      ctx.strokeStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(W - margin - 310, y + 195);
      ctx.lineTo(W - margin - 24, y + 195);
      ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.font = '13px Arial, sans-serif';
      ctx.fillText('Admin / CEO Official Signature', W - margin - 24, y + 216);
      ctx.textAlign = 'left';

      if (isApproved && req.adminRemarks) {
        ctx.fillStyle = '#15803d';
        ctx.font = '15px Arial, sans-serif';
        ctx.fillText(`Admin Remarks: ${String(req.adminRemarks).slice(0, 95)}`, margin, y + 272);
      }

      // Footer on all pages
      pages.forEach((pg, pIdx) => {
        const pCtx = pg.getContext('2d');
        pCtx.fillStyle = '#64748b';
        pCtx.font = '14px Arial, sans-serif';
        pCtx.fillText(`${db.profile.clubName || 'DAYSTAR UNITED FC'} · "${db.profile.motto || 'NEVER GIVE UP'}" · Official Accounting Voucher`, margin, H - 42);
        pCtx.textAlign = 'right';
        pCtx.fillText(`Page ${pIdx + 1} of ${pages.length}`, W - margin, H - 42);
        pCtx.textAlign = 'left';
      });
      return pages;
    };

    let pdfBlob;
    try {
      pdfBlob = buildPdfBlobFromCanvases(renderAllPages(true));
    } catch (taintErr) {
      pdfBlob = buildPdfBlobFromCanvases(renderAllPages(false));
    }

    const url = URL.createObjectURL(pdfBlob);
    const a = document.createElement('a');
    const safeReqNo = String(req.reqNo || req.id).replace(/[^a-z0-9_-]/gi, '_');
    const suffix = isApproved ? 'APPROVED' : String(req.status || 'DRAFT').toUpperCase().replace(/\s+/g, '_');
    a.href = url;
    a.download = `Requisition_${safeReqNo}_${suffix}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);

    logActivity('create', `Downloaded PDF for matchday requisition ${req.reqNo} (${req.status})`);
    toast(`Downloaded ${a.download}!`, 'success');
  } catch (err) {
    toast(`PDF export error: ${err.message || 'Please try Print → Save as PDF.'}`, 'error');
  }
}

function printRequisitionDocument(reqId) {
  const req = (db.requisitions || []).find(x => x.id === reqId);
  if (!req) return;
  const w = window.open('', '_blank', 'width=860,height=920');
  if (!w) {
    toast('Please allow pop-ups to print the requisition.', 'error');
    return;
  }
  const total = num(req.totalAmount ?? computeRequisitionTotal(req.items));
  const isApproved = req.status === 'Approved';

  w.document.write(`
    <!doctype html>
    <html>
    <head>
      <title>Matchday Requisition ${esc(req.reqNo)}</title>
      <style>
        body{font:13px Arial,sans-serif;padding:30px;color:#111;margin:0}
        .header{display:flex;justify-content:space-between;align-items:center;border-bottom:4px solid #c8001a;padding-bottom:14px;margin-bottom:18px}
        .brand{display:flex;align-items:center;gap:14px}
        .brand img{width:64px;height:64px;object-fit:contain}
        .meta{display:grid;grid-template-columns:1fr 1fr;gap:10px;background:#f8fafc;border:1px solid #cbd5e1;padding:12px 14px;border-radius:6px;margin-bottom:16px}
        table{width:100%;border-collapse:collapse;margin-bottom:16px}
        th{background:#071d3b;color:#fff;padding:9px 10px;text-align:left;font-size:11.5px;text-transform:uppercase}
        td{padding:8px 10px;border-bottom:1px solid #e2e8f0;font-size:12.5px}
        .total-row td{background:#071d3b;color:#fff;font-weight:900;font-size:14px}
        .sign-grid{display:grid;grid-template-columns:1fr auto 1fr;gap:16px;align-items:center;border:1px solid #cbd5e1;padding:18px;border-radius:6px;margin-top:16px}
        .foot{margin-top:20px;text-align:center;color:#64748b;font-size:11px}
        @media print{body{padding:14px}}
      </style>
    </head>
    <body>
      <div class="header">
        <div class="brand">
          <img src="assets/daystar-logo.png" onerror="this.style.display='none'">
          <div>
            <h1 style="margin:0;font-size:20px;color:#071d3b">${esc(db.profile.clubName)}</h1>
            <div style="font-size:11.5px;color:#475569">${esc(db.profile.location)}</div>
            <div style="font-size:11.5px;font-weight:800;color:#c8001a;margin-top:3px">TREASURY &amp; ACCOUNTING DEPARTMENT · MATCHDAY REQUISITION</div>
          </div>
        </div>
        <div style="text-align:right">
          <div style="font-size:18px;font-weight:900;color:#071d3b">${esc(req.reqNo)}</div>
          <div style="font-size:12px;font-weight:800;color:${isApproved ? '#15803d' : '#b45309'}">${esc(String(req.status || '').toUpperCase())}</div>
        </div>
      </div>

      <div class="meta">
        <div><b>Matchday / Fixture:</b> ${esc(req.matchTitle)}</div>
        <div><b>Match Date:</b> ${fmtDate(req.matchDate)}</div>
        <div><b>Venue:</b> ${esc(req.venue)}</div>
        <div><b>Competition:</b> ${esc(req.competition)}</div>
        <div><b>Prepared By:</b> ${esc(req.requestedBy)} (${esc(req.requestedRole || 'Treasury')})</div>
        <div><b>Submitted:</b> ${req.submittedAt ? fmtTime(req.submittedAt) : 'Draft'}</div>
      </div>

      ${req.notes ? `<div style="padding:8px 12px;background:#fffbeb;border-left:3px solid #d97706;margin-bottom:14px"><b>Justification:</b> ${esc(req.notes)}</div>` : ''}

      <table>
        <thead>
          <tr><th>#</th><th>Item Description</th><th>Category</th><th>Qty &amp; Unit</th><th>Unit Cost</th><th>Line Total</th></tr>
        </thead>
        <tbody>
          ${(req.items || []).map((it, idx) => `
            <tr>
              <td>${idx + 1}</td>
              <td><b>${esc(it.name)}</b></td>
              <td>${esc(it.category)}</td>
              <td>${esc(it.qty)} ${esc(it.unit || 'Pcs')}</td>
              <td>${fmtMoney(it.unitCost)}</td>
              <td><b>${fmtMoney(num(it.qty) * num(it.unitCost))}</b></td>
            </tr>`).join('')}
          <tr class="total-row">
            <td colspan="5" style="text-align:right">TOTAL REQUISITION AMOUNT</td>
            <td>${fmtMoney(total)}</td>
          </tr>
        </tbody>
      </table>

      <div class="sign-grid">
        <div>
          <div style="font-size:10px;color:#64748b;font-weight:800">PREPARED &amp; SUBMITTED BY</div>
          <div style="font-size:14px;font-weight:800;color:#071d3b;margin-top:6px">${esc(req.requestedBy)}</div>
          <div style="font-size:11px;color:#475569">${esc(req.requestedRole || 'Club Treasurer')}</div>
          <div style="border-top:1px solid #94a3b8;margin-top:34px;padding-top:4px;font-size:11px;color:#475569">Treasury Signature</div>
        </div>
        <div style="text-align:center">
          ${isApproved ? buildApprovalStampSvg(req) : '<div style="border:2px dashed #cbd5e1;border-radius:50%;width:120px;height:120px;display:grid;place-items:center;color:#94a3b8;font-weight:800;font-size:11px">PENDING SEAL</div>'}
        </div>
        <div style="text-align:right">
          <div style="font-size:10px;color:#64748b;font-weight:800">AUTHORIZED &amp; APPROVED BY</div>
          <div style="font-size:14px;font-weight:800;color:${isApproved ? '#15803d' : '#b45309'};margin-top:6px">${esc(isApproved ? req.approvedBy : req.status)}</div>
          ${isApproved ? `<div style="font-size:11px;color:#475569">${esc(req.approvedRole || 'Club Admin / CEO')}</div><div style="font-size:11px;font-weight:700;color:#071d3b">Seal: ${esc(req.approvalCode)}</div>` : ''}
          <div style="border-top:1px solid #94a3b8;margin-top:34px;padding-top:4px;font-size:11px;color:#475569">Admin / CEO Signature</div>
        </div>
      </div>

      ${isApproved && req.adminRemarks ? `<div style="margin-top:10px;font-size:11.5px;color:#15803d"><b>Admin Remarks:</b> ${esc(req.adminRemarks)}</div>` : ''}

      <div class="foot">
        <b>${esc(db.profile.clubName)} · "${esc(db.profile.motto)}"</b> — Official Matchday Treasury Requisition Voucher
      </div>
      <script>window.onload = () => window.print();<\/script>
    </body>
    </html>`);
  w.document.close();
}

window.openRequisitionFormModal = openRequisitionFormModal;
window.openRequisitionViewModal = openRequisitionViewModal;
window.submitRequisitionToAdmin = submitRequisitionToAdmin;
window.approveRequisition = approveRequisition;
window.returnRequisition = returnRequisition;
window.deleteRequisition = deleteRequisition;
window.postRequisitionToExpenses = postRequisitionToExpenses;
window.downloadRequisitionPDF = downloadRequisitionPDF;
window.printRequisitionDocument = printRequisitionDocument;

/* ==========================================================================
   DAYSTAR YOUTH ACADEMY MANAGEMENT & PROMOTION ENGINE
   ========================================================================== */

async function promoteToSenior(academyId) {
  const p = db.academy.find(x => x.id === academyId);
  if (!p) return;

  if (!confirm(`Are you sure you want to promote ${p.fullName} (${p.ageCategory || 'Academy'}) to the Daystar United FC Senior Team?`)) {
    return;
  }

  // Create new senior player
  const seniorPlayer = {
    id: id(),
    fullName: p.fullName,
    playerId: 'DFC-SEN-' + String(db.players.length + 1).padStart(3, '0'),
    jersey: p.jersey || '',
    position: p.position || 'Forward',
    team: 'Senior',
    dob: p.dob || '',
    phone: p.guardianPhone || '',
    joined: new Date().toISOString().slice(0, 10),
    status: 'Active',
    notes: `Promoted from Daystar Youth Academy (${p.ageCategory}). Former Academy ID: ${p.academyId || '—'}.`
  };

  db.players.unshift(seniorPlayer);
  p.status = 'Graduated to Senior';
  saveDB();

  if (isConnectedToBackend && currentUser?.token && /^\d+$/.test(String(academyId))) {
    apiRequest(`/academy/${academyId}/promote`, { method: 'POST' }).catch(() => {});
  }

  logActivity('update', `Promoted academy scholar ${p.fullName} (${p.ageCategory}) to Daystar United FC Senior Team`);
  toast(`🎉 ${p.fullName} has officially been promoted to the Senior Team!`, 'success');
  render();
}

const ACADEMY_APPS_KEY = 'daystar_academy_applications';

function loadAcademyApplications() {
  try {
    const raw = localStorage.getItem(ACADEMY_APPS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveAcademyApplications(list) {
  try {
    localStorage.setItem(ACADEMY_APPS_KEY, JSON.stringify(list));
  } catch (e) {}
}

function openAcademyApplicationsModal() {
  const apps = loadAcademyApplications();
  const modal = document.getElementById('modalRoot');

  const rows = apps.length ? apps.map(a => `
    <div style="border:1px solid var(--line);border-radius:8px;padding:12px;margin-bottom:10px;background:#f8fafc">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
        <strong style="color:var(--navy);font-size:13px">${esc(a.childName)}</strong>
        <span class="badge" style="background:#e0f2fe;color:#0284c7;font-size:10px">${esc(a.category)}</span>
      </div>
      <div style="font-size:11px;color:var(--muted);display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px">
        <div>DOB: <b>${esc(a.dob || '—')}</b></div>
        <div>School: <b>${esc(a.school || '—')}</b></div>
        <div>Parent: <b>${esc(a.parentName)}</b> (${esc(a.parentPhone)})</div>
        <div>Village: <b>${esc(a.village || 'Oluko')}</b></div>
        ${a.medicalNotes ? `<div style="grid-column:1/-1;color:#b45309">Medical / Notes: <b>${esc(a.medicalNotes)}</b></div>` : ''}
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px">
        <button type="button" class="btn light red" style="font-size:11px;padding:4px 8px" onclick="deleteAcademyApplication('${a.id}')">Delete</button>
        <button type="button" class="btn red" style="font-size:11px;padding:4px 10px" onclick="admitAcademyApplication('${a.id}')">✓ Approve & Enroll to Academy</button>
      </div>
    </div>
  `).join('') : '<div class="empty-state">No pending online applications. Parents can submit registrations via the public website.</div>';

  modal.innerHTML = `
    <div class="modal-backdrop" id="modalBackdrop">
      <section class="modal" style="max-width:650px">
        <div class="modal-head">
          <h3>📩 Public Academy Online Applications</h3>
          <button class="btn light" type="button" onclick="document.getElementById('modalRoot').innerHTML=''">✕ Close</button>
        </div>
        <div style="max-height:65vh;overflow-y:auto;padding-right:4px">
          ${rows}
        </div>
        <div style="margin-top:14px;text-align:right">
          <button class="btn light" type="button" onclick="document.getElementById('modalRoot').innerHTML=''">Close</button>
        </div>
      </section>
    </div>
  `;
}

function admitAcademyApplication(appId) {
  const apps = loadAcademyApplications();
  const a = apps.find(x => x.id === appId);
  if (!a) return;

  const newPlayer = {
    id: id(),
    fullName: a.childName,
    academyId: 'DFA-' + (a.category ? a.category.slice(0, 4) : 'YOUTH') + '-' + String(db.academy.length + 1).padStart(3, '0'),
    ageCategory: a.category || 'U-15 Juniors (Ages 13-15)',
    dob: a.dob || '',
    position: a.position || 'Forward',
    jersey: '',
    school: a.school || 'Alua Primary School',
    guardianName: a.parentName,
    guardianPhone: a.parentPhone,
    village: a.village || 'Oluko Subcounty',
    academicGrade: 'Very Good',
    joined: new Date().toISOString().slice(0, 10),
    status: 'Active Scholar',
    notes: a.medicalNotes ? `Admitted from online public registration. Medical/Notes: ${a.medicalNotes}` : 'Admitted from online public registration.'
  };

  db.academy.unshift(newPlayer);
  saveDB();

  saveAcademyApplications(apps.filter(x => x.id !== appId));
  logActivity('create', `Enrolled online applicant ${a.childName} into Daystar Youth Academy`);
  toast(`${a.childName} enrolled into Daystar Youth Academy!`, 'success');
  openAcademyApplicationsModal();
  render();
}

function deleteAcademyApplication(appId) {
  const apps = loadAcademyApplications();
  saveAcademyApplications(apps.filter(x => x.id !== appId));
  toast('Application removed.', 'info');
  openAcademyApplicationsModal();
}

/* ==========================================================================
   PUBLIC WEBSITE CONTENT MANAGEMENT SYSTEM (CMS) & MEDIA CONTROLS
   Allows Admin to create, upload, edit, delete, and delegate public content
   ========================================================================== */

const PUBLIC_CONTENT_KEY = 'daystar_public_content';

const DEFAULT_PUBLIC_CONTENT_SEED = {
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
      image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=1400&auto=format&fit=crop',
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
    competition: 'West Nile Regional League · Matchday 15',
    homeTeam: 'Daystar United',
    homeCrest: 'assets/daystar-logo.png',
    awayTeam: 'Arua Hill Youth',
    awayAbbr: 'AHY',
    venue: 'Alua Primary School Playground',
    venueSub: 'Oluko Subcounty, Ayivu East, Arua City',
    dateLabel: 'Saturday, Nov 14, 2026 · 4:00 PM EAT',
    targetDate: '2026-11-14T16:00:00'
  },
  latestResult: {
    homeTeam: 'Daystar United FC',
    homeScore: '2',
    awayTeam: 'Nebbi Central FC',
    awayScore: '1',
    scorers: '⚽ D. Aliga 74\', E. Drani 88\' (Daystar) | O. Patrick 31\' (Nebbi)'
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
    venueName: 'Alua Primary School Playground',
    location: 'Oluko Subcounty, Ayivu East Constituency, Arua City',
    description: 'All Daystar United FC home matches are hosted at Alua Primary School Playground in Oluko Subcounty. General admission is free for local community members. Come cheer on the Stars in your navy and red colors!'
  },
  standings: [
    { pos: 1, name: '⭐ Daystar United FC', played: 14, won: 10, drawn: 3, lost: 1, gf: 26, ga: 8, gd: '+18', pts: 33, isHighlight: true, form: ['w', 'w', 'd', 'w', 'w'] },
    { pos: 2, name: 'Onduparaka Junior Team', played: 14, won: 9, drawn: 4, lost: 1, gf: 23, ga: 8, gd: '+15', pts: 31, isHighlight: false, form: ['w', 'w', 'w', 'd', 'd'] },
    { pos: 3, name: 'Paidha Black Angels Dev', played: 14, won: 9, drawn: 2, lost: 3, gf: 20, ga: 8, gd: '+12', pts: 29, isHighlight: false, form: ['l', 'w', 'w', 'w', 'd'] },
    { pos: 4, name: 'Nebbi Central FC', played: 14, won: 8, drawn: 3, lost: 3, gf: 19, ga: 10, gd: '+9', pts: 27, isHighlight: false, form: ['l', 'w', 'd', 'w', 'w'] },
    { pos: 5, name: 'Arua Hill Youth FC', played: 14, won: 7, drawn: 4, lost: 3, gf: 18, ga: 11, gd: '+7', pts: 25, isHighlight: false, form: ['w', 'd', 'd', 'l', 'w'] }
  ],
  squadSpotlight: [
    { name: 'Otuti Ronald', role: 'Forward / Team Captain', number: '10', initials: 'RO', bg: '#071d3b', color: '#ffffff' },
    { name: 'Denis Aliga', role: 'Winger / Vice Captain', number: '7', initials: 'DA', bg: '#fee2e2', color: '#dc2626' },
    { name: 'Emmanuel Drani', role: 'Central Midfielder', number: '8', initials: 'ED', bg: '#e0f2fe', color: '#0284c7' },
    { name: 'Alex Koma', role: 'Goalkeeper', number: '1', initials: 'AK', bg: '#fef3c7', color: '#d97706' }
  ],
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
      desc: 'Official Facebook Group and Page for DAYSTAR UNITED FC OLUKO.'
    },
    whatsappGroup: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: 'DAYSTAR UNITED FC OLUKO (Fans Group)',
      url: 'https://chat.whatsapp.com/KKgrq2TVrYV92dT6dgmdLQ?s=sh&p=a&iam=2',
      fallbackJoinUrl: 'https://chat.whatsapp.com/KKgrq2TVrYV92dT6dgmdLQ?s=sh&p=a&iam=2',
      desc: 'Interactive supporters community group.'
    },
    whatsappChannel: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: 'DAYSTAR UNITED FC OLUKO (Official Channel)',
      url: 'https://whatsapp.com/channel/0029Vb7FBv2F6smuWt0nRB1V',
      fallbackJoinUrl: 'https://whatsapp.com/channel/0029Vb7FBv2F6smuWt0nRB1V',
      desc: 'Official 1-way verified broadcast channel.'
    },
    youtube: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: '@daystarunitedfcoluko8716',
      url: 'https://youtube.com/@daystarunitedfcoluko8716?si=MFIQadNdad23oqTX',
      searchUrl: 'https://youtube.com/@daystarunitedfcoluko8716?si=MFIQadNdad23oqTX',
      desc: 'Official match highlights and interviews.'
    },
    twitter: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: '@DaystarFC_Arua',
      url: 'https://twitter.com/DaystarFC_Arua',
      desc: 'Live minute-by-minute updates.'
    },
    instagram: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: '@DaystarUnitedFC',
      url: 'https://instagram.com/DaystarUnitedFC',
      desc: 'Matchday reels and photos.'
    },
    tiktok: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: '@DaystarUnitedFC',
      url: 'https://tiktok.com/@DaystarUnitedFC',
      desc: 'Grassroots football skills.'
    },
    whatsappPhone: '+256772123456',
    inquiryMessage: 'Hello Daystar United FC Oluko Secretariat, I would like to make an inquiry.'
  }
};

const DEFAULT_STORY_HERO_IMAGE = 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=1400&auto=format&fit=crop';

function normalizeCmsStoryImage(url) {
  const safe = safeUrl(url, DEFAULT_STORY_HERO_IMAGE);
  return /photo-1508098682722-e99c43a406b2/i.test(safe) ? DEFAULT_STORY_HERO_IMAGE : safe;
}

function mapApiArticleToStory(a) {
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
    image: normalizeCmsStoryImage(a.image_url),
    excerpt: a.excerpt || '',
    paragraphs: rawBody.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
  };
}

function buildArticleApiPayload(story) {
  const paragraphs = Array.isArray(story.paragraphs)
    ? story.paragraphs.filter(Boolean)
    : [String(story.paragraphs || story.excerpt || '').trim()].filter(Boolean);
  return {
    title: String(story.title || 'Daystar United FC Update').slice(0, 255),
    category: story.category || 'Match Report',
    author: story.author || 'Daystar Media Team',
    location: story.location || 'Alua Primary School Playground, Oluko',
    published_date: story.date || '',
    is_hero: !!story.isHero,
    image_url: normalizeCmsStoryImage(story.image),
    excerpt: story.excerpt || story.title || 'Club news update.',
    content: paragraphs.join('\n\n') || story.excerpt || story.title || 'Club news update.'
  };
}

function loadPublicContent() {
  try {
    const raw = localStorage.getItem(PUBLIC_CONTENT_KEY);
    if (!raw) {
      localStorage.setItem(PUBLIC_CONTENT_KEY, JSON.stringify(DEFAULT_PUBLIC_CONTENT_SEED));
      return { ...DEFAULT_PUBLIC_CONTENT_SEED };
    }
    const parsed = JSON.parse(raw);
    const stories = (parsed.stories && parsed.stories.length ? parsed.stories : DEFAULT_PUBLIC_CONTENT_SEED.stories)
      .map(s => ({ ...s, image: normalizeCmsStoryImage(s.image) }));
    return {
      ...parsed,
      stories,
      matchCenter: parsed.matchCenter || DEFAULT_PUBLIC_CONTENT_SEED.matchCenter,
      latestResult: parsed.latestResult || DEFAULT_PUBLIC_CONTENT_SEED.latestResult,
      fixtures: parsed.fixtures && parsed.fixtures.length ? parsed.fixtures : DEFAULT_PUBLIC_CONTENT_SEED.fixtures,
      teamLogos: (Array.isArray(parsed.teamLogos) && parsed.teamLogos.length) ? parsed.teamLogos : DEFAULT_TEAM_LOGOS,
      venueAdmission: parsed.venueAdmission || DEFAULT_PUBLIC_CONTENT_SEED.venueAdmission,
      standings: parsed.standings || DEFAULT_PUBLIC_CONTENT_SEED.standings,
      squadSpotlight: parsed.squadSpotlight || DEFAULT_PUBLIC_CONTENT_SEED.squadSpotlight,
      sponsors: parsed.sponsors || DEFAULT_PUBLIC_CONTENT_SEED.sponsors,
      donationAccounts: parsed.donationAccounts || DEFAULT_PUBLIC_CONTENT_SEED.donationAccounts,
      socialChannels: (() => {
        const sc = parsed.socialChannels ? { ...DEFAULT_PUBLIC_CONTENT_SEED.socialChannels, ...parsed.socialChannels } : { ...DEFAULT_PUBLIC_CONTENT_SEED.socialChannels };
        if (!sc.youtube || !sc.youtube.url || sc.youtube.url.includes('@DaystarUnitedFCOluko')) {
          sc.youtube = { ...DEFAULT_PUBLIC_CONTENT_SEED.socialChannels.youtube };
        }
        if (!sc.whatsappChannel || !sc.whatsappChannel.url || sc.whatsappChannel.url.includes('DaystarUnitedFCOluko')) {
          sc.whatsappChannel = { ...DEFAULT_PUBLIC_CONTENT_SEED.socialChannels.whatsappChannel };
        }
        if (!sc.whatsappGroup || !sc.whatsappGroup.url || sc.whatsappGroup.url.includes('DaystarUnitedFCOluko')) {
          sc.whatsappGroup = { ...DEFAULT_PUBLIC_CONTENT_SEED.socialChannels.whatsappGroup };
        }
        if (!sc.facebook || !sc.facebook.url || sc.facebook.url.includes('search/groups') || sc.facebook.url.includes('daystarunitedfcoluko')) {
          sc.facebook = { ...DEFAULT_PUBLIC_CONTENT_SEED.socialChannels.facebook };
        }
        return sc;
      })(),
      bulletins: Array.isArray(parsed.bulletins) ? parsed.bulletins : []
    };
  } catch (e) {
    return { ...DEFAULT_PUBLIC_CONTENT_SEED };
  }
}

function savePublicContent(data) {
  try {
    localStorage.setItem(PUBLIC_CONTENT_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error('Failed to save public content', e);
    if (typeof toast === 'function') {
      toast('Browser storage is full — use a smaller image or web URL so changes can be saved locally.', 'error');
    }
    return false;
  }
}

let activeCmsTab = 'stories';

function cmsHTML() {
  if (!canAccessPage('cms')) return accessDeniedHTML();
  const content = loadPublicContent();
  const delegation = loadCmsDelegation();
  const isAdmin = currentUser?.role === 'Admin';

  const storyRows = content.stories.map((s, idx) => {
    const isHero = !!s.isHero;
    return `
      <div class="cms-card">
        <img src="${esc(safeUrl(s.image))}" class="cms-thumb" onerror="this.onerror=null;this.src='assets/daystar-crest.svg'">
        <div style="flex:1;min-width:0">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap">
            <span class="cms-badge-cat" style="background:#e0f2fe;color:#0284c7">${esc(s.category)}</span>
            ${isHero ? '<span class="cms-badge-hero">⭐ FEATURED BREAKING HERO</span>' : '<span style="font-size:10px;color:var(--muted)">News Card</span>'}
            <small class="muted">📅 ${esc(s.date)} · ✍️ ${esc(s.author || 'Daystar Media')}</small>
          </div>
          <strong style="display:block;font-size:13px;color:var(--navy);margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
            ${esc(s.title)}
          </strong>
          <p style="margin:0;font-size:11px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
            ${esc(s.excerpt)}
          </p>
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0">
          <button class="btn light" style="font-size:11px;padding:5px 8px;background:#f0fdf4;color:#16a34a;border-color:#bbf7d0" title="1-Click Broadcast to WhatsApp & Social Channels" onclick="openSocialBroadcastModal('${esc(s.id)}')">📢 Broadcast</button>
          ${!isHero ? `<button class="btn light" style="font-size:11px;padding:5px 8px" title="Set as Breaking Hero on Public Homepage" onclick="setHeroStory('${esc(s.id)}')">⭐ Set Hero</button>` : ''}
          <button class="btn light" style="font-size:11px;padding:5px 8px" onclick="openStoryModal('${esc(s.id)}')">✏️ Edit</button>
          <button class="btn red light" style="font-size:11px;padding:5px 8px" onclick="deleteStory('${esc(s.id)}')">🗑️ Delete</button>
        </div>
      </div>
    `;
  }).join('');

  const bulletins = content.bulletins || [];
  const bulletinRows = bulletins.map(b => `
    <div class="cms-card" style="border-left:4px solid var(--gold)">
      <div style="flex:1;min-width:0">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap">
          <span class="cms-badge-cat" style="background:#fef3c7;color:#92400e">${esc(b.category || 'Executive Statement')}</span>
          ${b.pinned ? '<span class="cms-badge-hero" style="background:#fef3c7;color:#b45309">📌 PINNED</span>' : ''}
          <small class="muted">📅 ${esc(b.date)} · ✍️ ${esc(b.author || 'Daystar Executive')}</small>
        </div>
        <strong style="display:block;font-size:13px;color:var(--navy);margin-bottom:3px">${esc(b.title)}</strong>
        <p style="margin:0;font-size:11px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(b.summary)}</p>
      </div>
      <div style="display:flex;gap:6px;flex-shrink:0">
        <button class="btn light" style="font-size:11px;padding:5px 8px" onclick="openCmsBulletinModal('${esc(b.id)}')">✏️ Edit</button>
        <button class="btn red light" style="font-size:11px;padding:5px 8px" onclick="deleteCmsBulletin('${esc(b.id)}')">🗑️ Delete</button>
      </div>
    </div>
  `).join('');

  const mc = content.matchCenter;
  const lr = content.latestResult;

  const standingsRows = content.standings.map((st, i) => `
    <tr>
      <td><input type="number" class="st-pos" value="${st.pos}" style="width:40px;padding:3px;text-align:center"></td>
      <td><input type="text" class="st-name" value="${esc(st.name)}" style="width:100%;min-width:140px;padding:3px"></td>
      <td><input type="number" class="st-played" value="${st.played ?? 0}" style="width:45px;padding:3px;text-align:center"></td>
      <td><input type="number" class="st-won" value="${st.won ?? 0}" style="width:45px;padding:3px;text-align:center"></td>
      <td><input type="number" class="st-drawn" value="${st.drawn ?? 0}" style="width:45px;padding:3px;text-align:center"></td>
      <td><input type="number" class="st-lost" value="${st.lost ?? 0}" style="width:45px;padding:3px;text-align:center"></td>
      <td><input type="number" class="st-gf" value="${st.gf ?? 0}" style="width:45px;padding:3px;text-align:center"></td>
      <td><input type="number" class="st-ga" value="${st.ga ?? 0}" style="width:45px;padding:3px;text-align:center"></td>
      <td><input type="text" class="st-gd" value="${esc(st.gd)}" style="width:50px;padding:3px;text-align:center"></td>
      <td><input type="number" class="st-pts" value="${st.pts ?? 0}" style="width:45px;padding:3px;text-align:center;font-weight:bold"></td>
      <td><input type="text" class="st-form" value="${esc(Array.isArray(st.form) ? st.form.join(',').toUpperCase() : 'W,W,D,W,W')}" placeholder="W,W,D,L,W" style="width:85px;padding:3px;text-align:center;text-transform:uppercase"></td>
      <td style="text-align:center"><input type="checkbox" class="st-highlight" ${st.isHighlight ? 'checked' : ''}></td>
      <td style="text-align:center"><button type="button" class="btn light" style="padding:2px 6px;font-size:10px" onclick="this.closest('tr').remove()">✕</button></td>
    </tr>
  `).join('');

  const squadCards = content.squadSpotlight.map((p, idx) => `
    <div style="border:1px solid var(--line);border-radius:8px;padding:12px;background:#f8fafc">
      <div style="font-size:11px;font-weight:800;color:var(--navy);margin-bottom:8px">PLAYER SPOTLIGHT #${idx+1}</div>
      <div class="field" style="margin-bottom:6px">
        <label style="font-size:10px">Player Name</label>
        <input type="text" class="sq-name" value="${esc(p.name)}" required style="font-size:12px;padding:5px">
      </div>
      <div class="field" style="margin-bottom:6px">
        <label style="font-size:10px">Position / Role</label>
        <input type="text" class="sq-role" value="${esc(p.role)}" required style="font-size:12px;padding:5px">
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <div class="field">
          <label style="font-size:10px">Jersey #</label>
          <input type="text" class="sq-number" value="${esc(p.number)}" style="font-size:12px;padding:5px">
        </div>
        <div class="field">
          <label style="font-size:10px">Initials</label>
          <input type="text" class="sq-initials" value="${esc(p.initials)}" style="font-size:12px;padding:5px">
        </div>
      </div>
    </div>
  `).join('');

  const da = content.donationAccounts || {
    heading: 'Support Daystar United FC Grassroots Football & Academy',
    subheading: 'Daystar United FC is a registered community-based organisation driving youth empowerment, football development, and discipline in Oluko Subcounty, Ayivu East Constituency, Arua City. Your contributions directly fund youth equipment, player transport across West Nile, and academic scholarships.',
    treasurerName: 'Club Treasurer / Secretariat',
    treasurerPhone: '+256 772 123 456',
    treasurerEmail: 'support@daystarunitedfc.org',
    banks: [],
    mobileMoney: []
  };

  const sc = content.socialChannels || {
    facebook: {
      name: 'DAYSTAR UNITED FC OLUKO',
      url: 'https://www.facebook.com/share/g/1DiT8HZDSH/'
    },
    whatsappGroup: {
      name: 'DAYSTAR UNITED FC OLUKO',
      url: 'https://chat.whatsapp.com/KKgrq2TVrYV92dT6dgmdLQ?s=sh&p=a&iam=2'
    },
    whatsappChannel: {
      name: 'DAYSTAR UNITED FC OLUKO',
      url: 'https://whatsapp.com/channel/0029Vb7FBv2F6smuWt0nRB1V'
    },
    youtube: {
      name: 'DAYSTAR UNITED FC OLUKO',
      url: 'https://youtube.com/@daystarunitedfcoluko8716?si=MFIQadNdad23oqTX'
    },
    twitter: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: '@DaystarFC_Arua',
      url: 'https://twitter.com/DaystarFC_Arua'
    },
    instagram: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: '@DaystarUnitedFC',
      url: 'https://instagram.com/DaystarUnitedFC'
    },
    tiktok: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: '@DaystarUnitedFC',
      url: 'https://tiktok.com/@DaystarUnitedFC'
    },
    whatsappPhone: '+256772123456',
    inquiryMessage: 'Hello Daystar United FC Oluko Secretariat, I would like to make an inquiry.'
  };

  const momoRows = (da.mobileMoney || []).map((m, idx) => `
    <div class="cms-item-card cms-momo-row" style="background:#f8fafc;border:1px solid var(--line);border-radius:8px;padding:14px;margin-bottom:12px;position:relative">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;padding-bottom:6px;border-bottom:1px solid #e2e8f0">
        <span style="font-size:12px;font-weight:800;color:var(--navy);display:flex;align-items:center;gap:6px">
          <span>📱</span> MOBILE MONEY ACCOUNT #${idx + 1}
        </span>
        <button type="button" class="btn light small" style="color:#c91525;border-color:#fca5a5" onclick="this.closest('.cms-momo-row').remove()">🗑️ Remove</button>
      </div>
      <div class="form-grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">
        <div class="field">
          <label style="font-size:11px">Provider Name (e.g. MTN MoMo / Airtel Money) *</label>
          <input type="text" class="momo-provider" value="${esc(m.provider)}" required placeholder="e.g. MTN Mobile Money">
        </div>
        <div class="field">
          <label style="font-size:11px">Registered Account / Subscriber Name *</label>
          <input type="text" class="momo-accname" value="${esc(m.accountName)}" required placeholder="e.g. Daystar United FC / Otuti Ronald">
        </div>
        <div class="field">
          <label style="font-size:11px">Mobile Phone Number *</label>
          <input type="text" class="momo-number" value="${esc(m.number)}" required placeholder="e.g. 0772 123 456">
        </div>
        <div class="field">
          <label style="font-size:11px">Merchant Code / MoMoPay ID (Optional)</label>
          <input type="text" class="momo-code" value="${esc(m.merchantCode || '')}" placeholder="e.g. 654321">
        </div>
        <div class="field full">
          <label style="font-size:11px">Payment Instructions / USSD Tip</label>
          <input type="text" class="momo-instructions" value="${esc(m.instructions || '')}" placeholder="e.g. MoMoPay Merchant: 654321 or Send Money directly to 0772 123 456">
        </div>
      </div>
    </div>
  `).join('');

  const bankRows = (da.banks || []).map((b, idx) => `
    <div class="cms-item-card cms-bank-row" style="background:#f8fafc;border:1px solid var(--line);border-radius:8px;padding:14px;margin-bottom:12px;position:relative">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;padding-bottom:6px;border-bottom:1px solid #e2e8f0">
        <span style="font-size:12px;font-weight:800;color:var(--navy);display:flex;align-items:center;gap:6px">
          <span>🏛️</span> BANK ACCOUNT #${idx + 1}
        </span>
        <button type="button" class="btn light small" style="color:#c91525;border-color:#fca5a5" onclick="this.closest('.cms-bank-row').remove()">🗑️ Remove</button>
      </div>
      <div class="form-grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">
        <div class="field">
          <label style="font-size:11px">Bank Name *</label>
          <input type="text" class="bank-name" value="${esc(b.bankName)}" required placeholder="e.g. Centenary Bank Uganda">
        </div>
        <div class="field">
          <label style="font-size:11px">Account Name *</label>
          <input type="text" class="bank-accname" value="${esc(b.accountName)}" required placeholder="e.g. Daystar United Football Club">
        </div>
        <div class="field">
          <label style="font-size:11px">Account Number *</label>
          <input type="text" class="bank-accnum" value="${esc(b.accountNumber)}" required placeholder="e.g. 31000987654">
        </div>
        <div class="field">
          <label style="font-size:11px">Branch *</label>
          <input type="text" class="bank-branch" value="${esc(b.branch)}" required placeholder="e.g. Arua Branch">
        </div>
        <div class="field">
          <label style="font-size:11px">Currency</label>
          <input type="text" class="bank-currency" value="${esc(b.currency || 'UGX')}" placeholder="e.g. UGX or USD">
        </div>
        <div class="field">
          <label style="font-size:11px">SWIFT / BIC Code (For Wire Transfers)</label>
          <input type="text" class="bank-swift" value="${esc(b.swift || '')}" placeholder="e.g. CERBUGKA">
        </div>
      </div>
    </div>
  `).join('');

  return `
    <div class="page-heading">
      <div>
        <h2>Website & Media CMS</h2>
        <p class="muted">Full admin and editorial control over the public club website (<a href="index.html" target="_blank" style="color:var(--navy);font-weight:700">index.html</a>). Publish breaking news, update live scores, and delegate content authority.</p>
      </div>
      <div class="heading-actions">
        <a href="index.html" target="_blank" class="btn blue" style="text-decoration:none;display:inline-flex;align-items:center;gap:6px">
          <span>🌐 View Public Site ↗</span>
        </a>
        <button class="btn red" id="openCreateStoryTopBtn">+ Create & Publish Story</button>
      </div>
    </div>

    <!-- CMS Tab Navigation -->
    <div class="cms-nav-tabs">
      <button type="button" class="cms-tab-btn ${activeCmsTab==='stories'?'active':''}" data-cmstab="stories">📰 Club Stories & Articles (${content.stories.length})</button>
      <button type="button" class="cms-tab-btn ${activeCmsTab==='bulletins'?'active':''}" data-cmstab="bulletins">📣 Front-End Bulletins (${(content.bulletins || []).length})</button>
      <button type="button" class="cms-tab-btn ${activeCmsTab==='social'?'active':''}" data-cmstab="social">🌐 Social Media Channels & Links</button>
      <button type="button" class="cms-tab-btn ${activeCmsTab==='match'?'active':''}" data-cmstab="match">⚽ Match Center, Fixtures & Results</button>
      <button type="button" class="cms-tab-btn ${activeCmsTab==='standings'?'active':''}" data-cmstab="standings">🏆 League Standings</button>
      <button type="button" class="cms-tab-btn ${activeCmsTab==='squad'?'active':''}" data-cmstab="squad">👥 Squad Spotlight</button>
      <button type="button" class="cms-tab-btn ${activeCmsTab==='donations'?'active':''}" data-cmstab="donations">💳 Public Donation Accounts & MoMo</button>
      ${isAdmin ? `<button type="button" class="cms-tab-btn ${activeCmsTab==='delegation'?'active':''}" data-cmstab="delegation">🛡️ Upload & Content Delegation</button>` : ''}
    </div>

    <!-- TAB 1: Stories & News Hub -->
    <div id="cmsTabStories" style="${activeCmsTab==='stories'?'':'display:none'}">
      <div class="panel">
        <div class="panel-head">
          <div>
            <h3>Published Club Articles & Match Reports</h3>
            <div class="panel-sub">Stories &amp; hero photos saved here sync to the live server database so every PC and phone sees the same homepage hero banner.</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${isConnectedToBackend ? '<button type="button" class="btn light" onclick="syncAllLocalStoriesToBackend()">☁️ Sync Local Stories to Server</button>' : ''}
            <button class="btn red" id="openCreateStoryInnerBtn">+ Publish New Story</button>
          </div>
        </div>
        <div style="margin-top:14px">
          ${storyRows}
        </div>
      </div>
    </div>

    <!-- TAB 1B: Front-End Bulletins & Executive Notices -->
    <div id="cmsTabBulletins" style="${activeCmsTab==='bulletins'?'':'display:none'}">
      <div class="panel">
        <div class="panel-head">
          <div>
            <h3>📣 Front-End Bulletins & Executive Notices</h3>
            <div class="panel-sub">Notices and announcements displayed directly on the front-end homepage for supporters, fans, and community members.</div>
          </div>
          <button class="btn red" type="button" onclick="openCmsBulletinModal()">+ Post New Bulletin</button>
        </div>
        <div style="margin-top:14px">
          ${bulletinRows.length ? bulletinRows : '<p class="muted" style="text-align:center;padding:20px">No bulletins published yet. Click + Post New Bulletin above.</p>'}
        </div>
      </div>
    </div>

    <!-- TAB 1C: Social Media Channels & Links Management -->
    <div id="cmsTabSocial" style="${activeCmsTab==='social'?'':'display:none'}">
      <form id="socialChannelsForm">
        <div class="panel">
          <div class="panel-head">
            <div>
              <h3>🌐 Official Club Social Media Channels & Direct Links</h3>
              <div class="panel-sub">Directly manage and customize the exact links for DAYSTAR UNITED FC OLUKO across Facebook, WhatsApp Group, WhatsApp Channel, YouTube, X, Instagram, and TikTok. Changes instantly propagate across the public website and social sharing dispatchers.</div>
            </div>
            <div style="display:flex;gap:8px">
              <button type="button" class="btn light" id="btnResetSocialDefaults" title="Restore verified club links">↺ Reset to Official Handles</button>
              <button type="submit" class="btn red">💾 Save & Publish Social Links</button>
            </div>
          </div>

          <div class="notice" style="margin:16px 0;background:#eff6ff;border:1px solid #bfdbfe;color:#1e3a8a">
            <b>⚡ Direct Account Integration:</b> All links entered here are live across the entire public platform: the header and footer links on all pages, the homepage Social Media Hub, and the 1-click social media syndication modal. Supporters clicking any channel will be directed straight to your official pages.
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px">

            <!-- 1. WhatsApp Broadcast Channel -->
            <div style="background:#fff;border:1px solid var(--line);border-radius:8px;padding:16px;box-shadow:0 1px 3px rgba(0,0,0,0.05);display:flex;flex-direction:column;justify-content:space-between">
              <div>
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
                  <div style="display:flex;align-items:center;gap:8px">
                    <span style="font-size:20px">📢</span>
                    <div>
                      <b style="font-size:13px;color:var(--navy)">WhatsApp Official Channel</b>
                      <span style="display:block;font-size:10px;color:#16a34a;font-weight:700">1-WAY BROADCAST · VERIFIED</span>
                    </div>
                  </div>
                  <span class="badge" style="background:#dcfce7;color:#15803d;font-size:10px">Active</span>
                </div>
                <div class="field" style="margin-bottom:8px">
                  <label style="font-size:11px">Channel Display Name *</label>
                  <input type="text" id="socWaChannelName" value="${esc(sc.whatsappChannel?.name || 'DAYSTAR UNITED FC OLUKO')}" required>
                </div>
                <div class="field" style="margin-bottom:8px">
                  <label style="font-size:11px">Direct WhatsApp Channel Link (URL) *</label>
                  <input type="url" id="socWaChannelUrl" value="${esc(sc.whatsappChannel?.url || 'https://whatsapp.com/channel/0029Vb7FBv2F6smuWt0nRB1V')}" required placeholder="https://whatsapp.com/channel/...">
                </div>
              </div>
              <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px solid #f1f5f9">
                <small class="muted" style="font-size:10px">Official verified broadcasts</small>
                <a href="${esc(sc.whatsappChannel?.url || 'https://whatsapp.com/channel/0029Vb7FBv2F6smuWt0nRB1V')}" target="_blank" rel="noopener" class="btn light small" id="testWaChannelLink" style="font-size:11px;padding:3px 10px">Test Link ↗</a>
              </div>
            </div>

            <!-- 2. WhatsApp Fans Group -->
            <div style="background:#fff;border:1px solid var(--line);border-radius:8px;padding:16px;box-shadow:0 1px 3px rgba(0,0,0,0.05);display:flex;flex-direction:column;justify-content:space-between">
              <div>
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
                  <div style="display:flex;align-items:center;gap:8px">
                    <span style="font-size:20px">👥</span>
                    <div>
                      <b style="font-size:13px;color:var(--navy)">WhatsApp Fans Group</b>
                      <span style="display:block;font-size:10px;color:#0284c7;font-weight:700">INTERACTIVE SUPPORTERS CHAT</span>
                    </div>
                  </div>
                  <span class="badge" style="background:#e0f2fe;color:#0369a1;font-size:10px">Community</span>
                </div>
                <div class="field" style="margin-bottom:8px">
                  <label style="font-size:11px">Group Display Name *</label>
                  <input type="text" id="socWaGroupName" value="${esc(sc.whatsappGroup?.name || 'DAYSTAR UNITED FC OLUKO')}" required>
                </div>
                <div class="field" style="margin-bottom:8px">
                  <label style="font-size:11px">Direct WhatsApp Group Invite Link *</label>
                  <input type="url" id="socWaGroupUrl" value="${esc(sc.whatsappGroup?.url || 'https://chat.whatsapp.com/KKgrq2TVrYV92dT6dgmdLQ?s=sh&p=a&iam=2')}" required placeholder="https://chat.whatsapp.com/...">
                </div>
              </div>
              <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px solid #f1f5f9">
                <small class="muted" style="font-size:10px">Fan banter & travel coordination</small>
                <a href="${esc(sc.whatsappGroup?.url || 'https://chat.whatsapp.com/KKgrq2TVrYV92dT6dgmdLQ?s=sh&p=a&iam=2')}" target="_blank" rel="noopener" class="btn light small" id="testWaGroupLink" style="font-size:11px;padding:3px 10px">Test Link ↗</a>
              </div>
            </div>

            <!-- 3. Facebook Community Group & Page -->
            <div style="background:#fff;border:1px solid var(--line);border-radius:8px;padding:16px;box-shadow:0 1px 3px rgba(0,0,0,0.05);display:flex;flex-direction:column;justify-content:space-between">
              <div>
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
                  <div style="display:flex;align-items:center;gap:8px">
                    <span style="font-size:20px;color:#1877f2;font-weight:900">f</span>
                    <div>
                      <b style="font-size:13px;color:var(--navy)">Facebook Community & Page</b>
                      <span style="display:block;font-size:10px;color:#1877f2;font-weight:700">GROUP & OFFICIAL PAGE</span>
                    </div>
                  </div>
                  <span class="badge" style="background:#eff6ff;color:#1d4ed8;font-size:10px">Verified</span>
                </div>
                <div class="field" style="margin-bottom:8px">
                  <label style="font-size:11px">Page / Group Name *</label>
                  <input type="text" id="socFbName" value="${esc(sc.facebook?.name || 'DAYSTAR UNITED FC OLUKO')}" required>
                </div>
                <div class="field" style="margin-bottom:8px">
                  <label style="font-size:11px">Direct Facebook Group / Page URL *</label>
                  <input type="url" id="socFbUrl" value="${esc(sc.facebook?.url || 'https://www.facebook.com/share/g/1DiT8HZDSH/')}" required placeholder="https://www.facebook.com/...">
                </div>
              </div>
              <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px solid #f1f5f9">
                <small class="muted" style="font-size:10px">Photos, statements & community</small>
                <a href="${esc(sc.facebook?.url || 'https://www.facebook.com/share/g/1DiT8HZDSH/')}" target="_blank" rel="noopener" class="btn light small" id="testFbLink" style="font-size:11px;padding:3px 10px">Test Link ↗</a>
              </div>
            </div>

            <!-- 4. YouTube Official Channel (Daystar TV) -->
            <div style="background:#fff;border:1px solid var(--line);border-radius:8px;padding:16px;box-shadow:0 1px 3px rgba(0,0,0,0.05);display:flex;flex-direction:column;justify-content:space-between">
              <div>
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
                  <div style="display:flex;align-items:center;gap:8px">
                    <span style="font-size:20px;color:#ff0000">▶</span>
                    <div>
                      <b style="font-size:13px;color:var(--navy)">YouTube Channel (Daystar TV)</b>
                      <span style="display:block;font-size:10px;color:#b91c1c;font-weight:700">VIDEO & HIGHLIGHTS</span>
                    </div>
                  </div>
                  <span class="badge" style="background:#fef2f2;color:#b91c1c;font-size:10px">Broadcast</span>
                </div>
                <div class="field" style="margin-bottom:8px">
                  <label style="font-size:11px">Channel Name *</label>
                  <input type="text" id="socYtName" value="${esc(sc.youtube?.name || 'DAYSTAR UNITED FC OLUKO')}" required>
                </div>
                <div class="field" style="margin-bottom:8px">
                  <label style="font-size:11px">Direct YouTube Channel URL *</label>
                  <input type="url" id="socYtUrl" value="${esc(sc.youtube?.url || 'https://youtube.com/@daystarunitedfcoluko8716?si=MFIQadNdad23oqTX')}" required placeholder="https://www.youtube.com/@...">
                </div>
              </div>
              <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px solid #f1f5f9">
                <small class="muted" style="font-size:10px">Match highlights & coach briefings</small>
                <a href="${esc(sc.youtube?.url || 'https://youtube.com/@daystarunitedfcoluko8716?si=MFIQadNdad23oqTX')}" target="_blank" rel="noopener" class="btn light small" id="testYtLink" style="font-size:11px;padding:3px 10px">Test Link ↗</a>
              </div>
            </div>

            <!-- 5. X / Twitter -->
            <div style="background:#fff;border:1px solid var(--line);border-radius:8px;padding:16px;box-shadow:0 1px 3px rgba(0,0,0,0.05);display:flex;flex-direction:column;justify-content:space-between">
              <div>
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
                  <div style="display:flex;align-items:center;gap:8px">
                    <span style="font-size:18px;font-weight:900">𝕏</span>
                    <div>
                      <b style="font-size:13px;color:var(--navy)">X / Twitter Account</b>
                      <span style="display:block;font-size:10px;color:var(--muted);font-weight:700">LIVE MATCH UPDATES</span>
                    </div>
                  </div>
                  <span class="badge" style="background:#f1f5f9;color:#334155;font-size:10px">Official</span>
                </div>
                <div class="field" style="margin-bottom:8px">
                  <label style="font-size:11px">Handle *</label>
                  <input type="text" id="socTwHandle" value="${esc(sc.twitter?.handle || '@DaystarFC_Arua')}" required>
                </div>
                <div class="field" style="margin-bottom:8px">
                  <label style="font-size:11px">Direct Profile Link *</label>
                  <input type="url" id="socTwUrl" value="${esc(sc.twitter?.url || 'https://twitter.com/DaystarFC_Arua')}" required>
                </div>
              </div>
              <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px solid #f1f5f9">
                <small class="muted" style="font-size:10px">Score alerts & kickoff notices</small>
                <a href="${esc(sc.twitter?.url || 'https://twitter.com/DaystarFC_Arua')}" target="_blank" rel="noopener" class="btn light small" id="testTwLink" style="font-size:11px;padding:3px 10px">Test Link ↗</a>
              </div>
            </div>

            <!-- 6. Instagram & TikTok -->
            <div style="background:#fff;border:1px solid var(--line);border-radius:8px;padding:16px;box-shadow:0 1px 3px rgba(0,0,0,0.05);display:flex;flex-direction:column;justify-content:space-between">
              <div>
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
                  <div style="display:flex;align-items:center;gap:8px">
                    <span style="font-size:20px">📸</span>
                    <div>
                      <b style="font-size:13px;color:var(--navy)">Instagram & TikTok Reels</b>
                      <span style="display:block;font-size:10px;color:#c026d3;font-weight:700">VISUAL REELS & DRILLS</span>
                    </div>
                  </div>
                  <span class="badge" style="background:#fae8ff;color:#86198f;font-size:10px">Media</span>
                </div>
                <div class="field" style="margin-bottom:8px">
                  <label style="font-size:11px">Instagram Profile URL *</label>
                  <input type="url" id="socIgUrl" value="${esc(sc.instagram?.url || 'https://instagram.com/DaystarUnitedFC')}" required>
                </div>
                <div class="field" style="margin-bottom:8px">
                  <label style="font-size:11px">TikTok Profile URL *</label>
                  <input type="url" id="socTtUrl" value="${esc(sc.tiktok?.url || 'https://tiktok.com/@DaystarUnitedFC')}" required>
                </div>
              </div>
              <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px solid #f1f5f9">
                <small class="muted" style="font-size:10px">Behind-the-scenes & academy reels</small>
                <a href="${esc(sc.instagram?.url || 'https://instagram.com/DaystarUnitedFC')}" target="_blank" rel="noopener" class="btn light small" id="testIgLink" style="font-size:11px;padding:3px 10px">Test IG ↗</a>
              </div>
            </div>

            <!-- 7. Official Secretariat Direct WhatsApp Hotline -->
            <div style="background:#fff;border:1px solid var(--line);border-radius:8px;padding:16px;box-shadow:0 1px 3px rgba(0,0,0,0.05);grid-column:1/-1">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
                <div style="display:flex;align-items:center;gap:8px">
                  <span style="font-size:20px;color:#16a34a">📞</span>
                  <div>
                    <b style="font-size:13px;color:var(--navy)">Official Secretariat WhatsApp Inquiry Line</b>
                    <span style="display:block;font-size:10px;color:var(--muted);font-weight:700">DIRECT FAN INQUIRIES & ACADEMY QUESTIONS</span>
                  </div>
                </div>
              </div>
              <div class="form-grid" style="grid-template-columns:1fr 2fr;gap:12px">
                <div class="field">
                  <label style="font-size:11px">WhatsApp Phone Number with Country Code *</label>
                  <input type="text" id="socWaPhone" value="${esc(sc.whatsappPhone || '+256772123456')}" required placeholder="+256772123456">
                </div>
                <div class="field">
                  <label style="font-size:11px">Pre-filled Chat Message (Prompt for Inquiring Supporter)</label>
                  <input type="text" id="socWaMsg" value="${esc(sc.inquiryMessage || 'Hello Daystar United FC Oluko Secretariat, I would like to make an inquiry.')}" placeholder="e.g. Hello Daystar United FC...">
                </div>
              </div>
            </div>

          </div>

          <div style="margin-top:20px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-top:16px;border-top:1px solid var(--line)">
            <span class="muted" style="font-size:11px">🛡️ All social media channels updated here are immediately reflected across the website and broadcast dispatchers.</span>
            <button type="submit" class="btn red" style="padding:10px 24px;font-size:13px;font-weight:800">💾 Save & Publish Social Media Links across Public Website</button>
          </div>
        </div>
      </form>
    </div>

    <!-- TAB 2: Match Center, Fixtures & Results -->
    <div id="cmsTabMatch" style="${activeCmsTab==='match'?'':'display:none'}">

      <!-- Panel 0: Admin Team & Opponent Logo Library -->
      <div class="panel" id="cmsTeamLogosSection" style="border-top:3px solid #c8001a">
        <div class="panel-head">
          <div>
            <h3>🛡️ Team &amp; Opponent Logos Library (Full Admin Control)</h3>
            <div class="panel-sub">Store club and opponent logos here so you can pick any team when scheduling fixtures, results, or the featured matchday countdown on <a href="fixtures.html" target="_blank" style="color:var(--navy);font-weight:700">fixtures.html</a>.</div>
          </div>
          <button type="button" class="btn red" onclick="openTeamLogoModal()">＋ Add Team &amp; Logo</button>
        </div>
        <div style="margin-top:14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px">
          ${(content.teamLogos || DEFAULT_TEAM_LOGOS).map(t => {
            const crest = resolveTeamCrest(t.name, content.teamLogos || DEFAULT_TEAM_LOGOS);
            const hasCustomImg = !!t.logo;
            return `
              <div style="border:1px solid #e2e8f0;border-radius:8px;padding:12px;background:#fff;display:flex;align-items:center;gap:12px">
                <img src="${esc(crest.logo)}" alt="${esc(t.name)} Logo" style="width:46px;height:46px;object-fit:contain;border-radius:6px;background:#f8fafc;border:1px solid #e2e8f0;padding:3px;flex-shrink:0">
                <div style="min-width:0;flex:1">
                  <strong style="display:block;font-size:13px;color:var(--navy);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.name)}</strong>
                  <div style="font-size:10.5px;color:var(--muted);margin:2px 0 6px">${esc(t.abbr || 'FC')} · ${hasCustomImg ? '<span style="color:#15803d;font-weight:700">Custom Logo</span>' : 'Generated Crest'}</div>
                  <div style="display:flex;gap:6px">
                    <button type="button" class="btn light small" style="padding:3px 8px;font-size:10.5px" onclick="openTeamLogoModal('${esc(t.id)}')">✏️ Logo</button>
                    ${t.id !== 'team_daystar' ? `<button type="button" class="btn red light small" style="padding:3px 8px;font-size:10.5px" onclick="deleteTeamLogo('${esc(t.id)}')">🗑️</button>` : ''}
                  </div>
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>

      <!-- Panel 1: Featured Matchday Countdown Clock -->
      <form id="matchCenterForm">
        <div class="panel">
          <div class="panel-head">
            <div>
              <h3>⚽ 1. Featured Matchday Countdown (Hero Banner on Public Site)</h3>
              <div class="panel-sub">Configures the next match banner, teams, kickoff date, and live countdown clock on the homepage and <a href="fixtures.html" target="_blank" style="color:var(--navy);font-weight:700">fixtures.html</a>.</div>
            </div>
            <button type="submit" class="btn red">Save Matchday Countdown</button>
          </div>
          <div class="form-grid" style="margin-top:14px">
            <div class="field">
              <label>Matchday Round / Badge *</label>
              <input type="text" id="mcBadge" value="${esc(mc.badge || 'MATCHDAY 15')}" required placeholder="e.g. MATCHDAY 15">
            </div>
            <div class="field">
              <label>Competition Name *</label>
              <input type="text" id="mcComp" value="${esc(mc.competition)}" required placeholder="e.g. West Nile Regional League · Matchday 15">
            </div>
            <div class="field">
              <label>Home Team (Pick Saved Team or Type) *</label>
              <div style="display:flex;gap:8px;align-items:center">
                <img id="mcHomeLogoPreview" src="${esc(resolveTeamCrest(mc.homeTeam, content.teamLogos || DEFAULT_TEAM_LOGOS, mc.homeCrest).logo)}" alt="Home crest" style="width:36px;height:36px;object-fit:contain;border-radius:6px;border:1px solid #cbd5e1;background:#fff;padding:2px;flex-shrink:0">
                <select id="mcHomeSelect" style="max-width:155px">
                  <option value="">Saved teams…</option>
                  ${(content.teamLogos || DEFAULT_TEAM_LOGOS).map(t => `<option value="${esc(t.name)}" ${normalizeTeamKey(t.name) === normalizeTeamKey(mc.homeTeam) ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
                </select>
                <input type="text" id="mcHome" value="${esc(mc.homeTeam)}" required style="flex:1">
              </div>
            </div>
            <div class="field">
              <label>Away Opponent Team (Pick Saved Team or Type) *</label>
              <div style="display:flex;gap:8px;align-items:center">
                <img id="mcAwayLogoPreview" src="${esc(resolveTeamCrest(mc.awayTeam, content.teamLogos || DEFAULT_TEAM_LOGOS, mc.awayCrest).logo)}" alt="Away crest" style="width:36px;height:36px;object-fit:contain;border-radius:6px;border:1px solid #cbd5e1;background:#fff;padding:2px;flex-shrink:0">
                <select id="mcAwaySelect" style="max-width:155px">
                  <option value="">Saved teams…</option>
                  ${(content.teamLogos || DEFAULT_TEAM_LOGOS).map(t => `<option value="${esc(t.name)}" ${normalizeTeamKey(t.name) === normalizeTeamKey(mc.awayTeam) ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
                </select>
                <input type="text" id="mcAway" value="${esc(mc.awayTeam)}" required placeholder="e.g. Arua Hill Youth" style="flex:1">
              </div>
            </div>
            <div class="field">
              <label>Away Team Abbreviation / Initials *</label>
              <input type="text" id="mcAwayAbbr" value="${esc(mc.awayAbbr)}" required placeholder="e.g. AHY">
            </div>
            <div class="field">
              <label>Match Venue *</label>
              <input type="text" id="mcVenue" value="${esc(mc.venue)}" required placeholder="Alua Primary School Playground">
            </div>
            <div class="field full">
              <label>Venue Subcounty, Constituency & City</label>
              <input type="text" id="mcVenueSub" value="${esc(mc.venueSub)}" placeholder="Oluko Subcounty, Ayivu East, Arua City">
            </div>
            <div class="field">
              <label>Kickoff Display String *</label>
              <input type="text" id="mcDateLabel" value="${esc(mc.dateLabel)}" required placeholder="Saturday, Nov 14, 2026 · 4:00 PM EAT">
            </div>
            <div class="field">
              <label>Countdown Target Date & Time (ISO/Local) *</label>
              <input type="datetime-local" id="mcTargetDate" value="${mc.targetDate ? mc.targetDate.slice(0, 16) : ''}" required>
            </div>
          </div>
          <div style="margin-top:14px;text-align:right">
            <button type="submit" class="btn red">Save Matchday Countdown & Timer</button>
          </div>
        </div>
      </form>

      <!-- Panel 2: Upcoming Fixtures Schedule -->
      <div class="panel">
        <div class="panel-head">
          <div>
            <h3>📅 2. Upcoming Fixtures Schedule (fixtures.html)</h3>
            <div class="panel-sub">Manage scheduled fixtures or upload a Fixtures PDF to auto-populate Upcoming Fixtures, Countdown, Portal Matches, and Standings.</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn green" onclick="openFixturesPdfImportModal()" style="background:#0f766e;color:#fff;border-color:#115e59">📄 Upload Fixtures PDF</button>
            <button type="button" class="btn red" onclick="openFixtureModal()">＋ Add Upcoming Fixture</button>
          </div>
        </div>
        <div style="margin-top:14px">
          ${(content.fixtures || []).filter(f => f.status === 'Upcoming').length ? `
            <div style="display:flex;flex-direction:column;gap:10px">
              ${(content.fixtures || []).filter(f => f.status === 'Upcoming').map(f => {
                const hCrest = resolveTeamCrest(f.homeTeam, content.teamLogos || DEFAULT_TEAM_LOGOS, f.homeLogo);
                const aCrest = resolveTeamCrest(f.awayTeam, content.teamLogos || DEFAULT_TEAM_LOGOS, f.awayLogo);
                const grpLabel = (f.teamGroup || 'men').toUpperCase();
                return `
                <div class="cms-card" style="align-items:center;padding:12px 14px">
                  <div style="width:145px;flex-shrink:0">
                    <b style="font-size:12px;color:var(--navy);display:block">🗓️ ${esc(f.date)}</b>
                    <small style="font-size:10px;color:var(--muted)">${esc(grpLabel)} · ${esc(f.comp)}</small>
                  </div>
                  <div style="flex:1;min-width:0;padding:0 10px">
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                      <img src="${esc(hCrest.logo)}" alt="${esc(f.homeTeam)}" style="width:26px;height:26px;object-fit:contain">
                      <b style="font-size:14px;color:var(--navy)">${esc(f.homeTeam)}</b>
                      <span style="background:var(--red);color:#fff;font-size:10px;padding:2px 6px;border-radius:4px">VS</span>
                      <img src="${esc(aCrest.logo)}" alt="${esc(f.awayTeam)}" style="width:26px;height:26px;object-fit:contain">
                      <b style="font-size:14px;color:var(--navy)">${esc(f.awayTeam)}</b>
                    </div>
                    <div style="font-size:11px;color:var(--muted);margin-top:3px">📍 ${esc(f.venue)}</div>
                  </div>
                  <div style="display:flex;gap:6px;flex-shrink:0">
                    <button type="button" class="btn light small" onclick="openFixtureModal('${esc(f.id)}')">✏️ Edit</button>
                    <button type="button" class="btn blue light small" onclick="markFixtureAsPlayed('${esc(f.id)}')">✅ Enter Score</button>
                    <button type="button" class="btn red light small" onclick="deleteFixture('${esc(f.id)}')">🗑️</button>
                  </div>
                </div>`;
              }).join('')}
            </div>
          ` : `
            <div class="empty-state">No upcoming fixtures scheduled. Click <b>"＋ Add Upcoming Fixture"</b> to add one.</div>
          `}
        </div>
      </div>

      <!-- Panel 3: Recent Match Results & Scorecards -->
      <div class="panel">
        <div class="panel-head">
          <div>
            <h3>🏁 3. Recent Match Results & Scorecards (fixtures.html)</h3>
            <div class="panel-sub">Manage completed match scorecards — every saved result automatically updates League Standings &amp; Homepage Latest Result.</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn light" onclick="openFixturesPdfImportModal()">📄 Upload Results / Table PDF</button>
            <button type="button" class="btn red" onclick="openResultModal()">＋ Add Match Result / Scorecard</button>
          </div>
        </div>
        <div style="margin-top:14px">
          ${(content.fixtures || []).filter(f => f.status === 'Played').length ? `
            <div style="display:flex;flex-direction:column;gap:10px">
              ${(content.fixtures || []).filter(f => f.status === 'Played').map(f => {
                const hCrest = resolveTeamCrest(f.homeTeam, content.teamLogos || DEFAULT_TEAM_LOGOS, f.homeLogo);
                const aCrest = resolveTeamCrest(f.awayTeam, content.teamLogos || DEFAULT_TEAM_LOGOS, f.awayLogo);
                return `
                <div class="cms-card" style="align-items:center;padding:12px 14px">
                  <div style="width:115px;flex-shrink:0">
                    <b style="font-size:12px;color:var(--navy);display:block">📅 ${esc(f.date)}</b>
                    <span style="font-size:10px;background:#fef3c7;color:#b45309;padding:2px 6px;border-radius:3px;font-weight:700">FULL TIME</span>
                  </div>
                  <div style="flex:1;min-width:0;padding:0 10px">
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                      <img src="${esc(hCrest.logo)}" alt="${esc(f.homeTeam)}" style="width:26px;height:26px;object-fit:contain">
                      <b style="font-size:14px;color:var(--navy)">${esc(f.homeTeam)}</b>
                      <span style="background:var(--red);color:#fff;font-size:13px;font-weight:900;padding:2px 8px;border-radius:4px">${esc(f.score || '0 - 0')}</span>
                      <img src="${esc(aCrest.logo)}" alt="${esc(f.awayTeam)}" style="width:26px;height:26px;object-fit:contain">
                      <b style="font-size:14px;color:var(--navy)">${esc(f.awayTeam)}</b>
                    </div>
                    <div style="font-size:11px;color:var(--muted);margin-top:3px">
                      ⚽ <b>${esc(f.scorers || 'Match concluded')}</b> · 📍 ${esc(f.venue)}
                    </div>
                  </div>
                  <div style="display:flex;gap:6px;flex-shrink:0">
                    <button type="button" class="btn light small" onclick="openResultModal('${esc(f.id)}')">✏️ Edit</button>
                    <button type="button" class="btn red light small" onclick="deleteFixture('${esc(f.id)}')">🗑️</button>
                  </div>
                </div>`;
              }).join('')}
            </div>
          ` : `
            <div class="empty-state">No match results recorded yet. Click <b>"＋ Add Match Result / Scorecard"</b> to add one.</div>
          `}
        </div>
      </div>

      <!-- Panel 4: Match Venue & Supporter Admission Notice -->
      <form id="venueAdmissionForm" onsubmit="event.preventDefault(); saveVenueAdmissionForm();">
        <div class="panel">
          <div class="panel-head">
            <div>
              <h3>🏟️ 4. Match Venue & Supporter Admission Notice (Bottom of fixtures.html)</h3>
              <div class="panel-sub">Edit the venue guidance and admission details shown to supporters at the bottom of the fixtures page.</div>
            </div>
            <button type="submit" class="btn red">Save Admission Notice</button>
          </div>
          <div class="form-grid" style="margin-top:14px">
            <div class="field">
              <label>Notice Heading / Title *</label>
              <input type="text" id="vaTitle" value="${esc(content.venueAdmission?.title || '🏟️ Match Venue & Supporter Admission')}" required>
            </div>
            <div class="field">
              <label>Home Ground Venue Name *</label>
              <input type="text" id="vaVenueName" value="${esc(content.venueAdmission?.venueName || 'Alua Primary School Playground')}" required>
            </div>
            <div class="field full">
              <label>Ground Location / Subcounty</label>
              <input type="text" id="vaLocation" value="${esc(content.venueAdmission?.location || 'Oluko Subcounty, Ayivu East Constituency, Arua City')}" required>
            </div>
            <div class="field full">
              <label>Supporter Guidance & Admission Description *</label>
              <textarea id="vaDesc" rows="3" required>${esc(content.venueAdmission?.description || 'All Daystar United FC home matches are hosted at Alua Primary School Playground in Oluko Subcounty. General admission is free for local community members. Come cheer on the Stars in your navy and red colors!')}</textarea>
            </div>
          </div>
          <div style="margin-top:14px;text-align:right">
            <button type="submit" class="btn red">Save Venue & Admission Notice</button>
          </div>
        </div>
      </form>

    </div>

    <!-- TAB 3: League Standings Table -->
    <div id="cmsTabStandings" style="${activeCmsTab==='standings'?'':'display:none'}">
      <div class="panel">
        <div class="panel-head">
          <div>
            <h3>🏆 Public League Table / Standings</h3>
            <div class="panel-sub">Automatically updates whenever played match results are posted/edited, or upload a Fixtures/Table PDF directly.</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn green" id="btnAutoUpdateStandingsMatches" style="background:#0f766e;color:#fff;border-color:#115e59" title="Rebuild P, W, D, L, GF, GA, GD, Pts, Form & Ranks from all Played matches">🔄 Auto-Update from Played Matches</button>
            <button type="button" class="btn light" onclick="openFixturesPdfImportModal()" title="Upload a PDF containing fixtures, results, or standings table">📄 Upload Fixtures/Table PDF</button>
            <button type="button" class="btn light" id="btnAutoCalcStandings" title="Recalculate P, GD, and Pts from W/D/L/GF/GA">🧮 Auto-Calc P/GD/Pts</button>
            <button type="button" class="btn light" id="btnAddStandingRow">+ Add Team Row</button>
            <button type="button" class="btn red" id="btnSaveStandings">Save League Table</button>
          </div>
        </div>
        <div class="table-wrap" style="margin-top:14px">
          <table class="data-table" id="cmsStandingsTable">
            <thead>
              <tr>
                <th style="width:50px">Pos</th>
                <th>Club Name</th>
                <th style="width:55px">P</th>
                <th style="width:55px">W</th>
                <th style="width:55px">D</th>
                <th style="width:55px">L</th>
                <th style="width:55px">GF</th>
                <th style="width:55px">GA</th>
                <th style="width:60px">GD</th>
                <th style="width:60px">Pts</th>
                <th style="width:90px">Form</th>
                <th style="width:70px;text-align:center">Highlight</th>
                <th style="width:50px;text-align:center">Action</th>
              </tr>
            </thead>
            <tbody>
              ${standingsRows}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 4: Squad Spotlight -->
    <div id="cmsTabSquad" style="${activeCmsTab==='squad'?'':'display:none'}">
      <form id="squadSpotlightForm">
        <div class="panel">
          <div class="panel-head">
            <div>
              <h3>👥 Public Squad Spotlight (Key Players)</h3>
              <div class="panel-sub">Showcase 4 key first-team players prominently on the public homepage.</div>
            </div>
            <button type="submit" class="btn red">Save Squad Spotlight</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:14px" id="squadSpotlightMount">
            ${squadCards}
          </div>
          <div style="margin-top:16px;text-align:right">
            <button type="submit" class="btn red">Save Squad Spotlight</button>
          </div>
        </div>
      </form>
    </div>

    <!-- TAB 5: Public Donation Accounts & Mobile Money -->
    <div id="cmsTabDonations" style="${activeCmsTab==='donations'?'':'display:none'}">
      <form id="donationAccountsForm">
        <div class="panel">
          <div class="panel-head">
            <div>
              <h3>💳 Public Donation Accounts, Mobile Money & Bank Transfers</h3>
              <div class="panel-sub">Configure the bank accounts and mobile money numbers displayed to supporters on the public website (<a href="index.html#donationSection" target="_blank" style="color:var(--navy);font-weight:700">index.html</a>) and in the interactive donation modal.</div>
            </div>
            <div style="display:flex;gap:8px">
              <a href="index.html#donationSection" target="_blank" class="btn light" style="text-decoration:none">🌐 Preview on Website ↗</a>
              <button type="submit" class="btn red">💾 Save & Publish Donation Accounts</button>
            </div>
          </div>

          <!-- Section 1: Campaign Narrative & Treasurer Contacts -->
          <div style="margin-top:16px;background:#fff;border:1px solid var(--line);border-radius:8px;padding:16px">
            <h4 style="margin:0 0 10px;font-size:13px;color:var(--navy);display:flex;align-items:center;gap:6px">
              <span>📢</span> Public Campaign Message & Accountability
            </h4>
            <div class="form-grid" style="grid-template-columns:1fr;gap:12px">
              <div class="field">
                <label>Donation Section Headline *</label>
                <input type="text" id="donHeading" value="${esc(da.heading || 'Support Daystar United FC Grassroots Football & Academy')}" required>
              </div>
              <div class="field">
                <label>Mission Statement / Accountability Narrative *</label>
                <textarea id="donSubheading" rows="3" required style="resize:vertical">${esc(da.subheading || '')}</textarea>
                <small class="muted">Explains clearly to supporters and community elders how contributions are utilized (e.g. kits, transport, academy equipment, meals).</small>
              </div>
            </div>
            <div class="form-grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:10px">
              <div class="field">
                <label>Treasurer / Contact Name *</label>
                <input type="text" id="donTreasurerName" value="${esc(da.treasurerName || 'Club Treasurer / Secretariat')}" required>
              </div>
              <div class="field">
                <label>Treasurer Phone / WhatsApp *</label>
                <input type="text" id="donTreasurerPhone" value="${esc(da.treasurerPhone || '+256 772 123 456')}" required>
              </div>
              <div class="field">
                <label>Official Inquiry Email</label>
                <input type="email" id="donTreasurerEmail" value="${esc(da.treasurerEmail || 'support@daystarunitedfc.org')}">
              </div>
            </div>
          </div>

          <!-- Section 2: Mobile Money Numbers -->
          <div style="margin-top:18px;background:#fff;border:1px solid var(--line);border-radius:8px;padding:16px">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;flex-wrap:wrap;gap:8px">
              <div>
                <h4 style="margin:0;font-size:13px;color:var(--navy);display:flex;align-items:center;gap:6px">
                  <span>📱</span> Official Mobile Money Accounts (MTN MoMo, Airtel Money)
                </h4>
                <div class="muted" style="font-size:11px">Local fans and regional supporters can send contributions directly via MoMoPay or direct transfer.</div>
              </div>
              <button type="button" class="btn light" id="btnAddMomoRow" style="font-size:11px">＋ Add Another MoMo Number</button>
            </div>
            <div id="cmsMomoContainer">
              ${momoRows}
            </div>
          </div>

          <!-- Section 3: Official Bank Accounts -->
          <div style="margin-top:18px;background:#fff;border:1px solid var(--line);border-radius:8px;padding:16px">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;flex-wrap:wrap;gap:8px">
              <div>
                <h4 style="margin:0;font-size:13px;color:var(--navy);display:flex;align-items:center;gap:6px">
                  <span>🏛️</span> Official Club Bank Accounts (Wire & Branch Transfers)
                </h4>
                <div class="muted" style="font-size:11px">For diaspora supporters, corporate sponsors, and institutional partners making larger wire transfers.</div>
              </div>
              <button type="button" class="btn light" id="btnAddBankRow" style="font-size:11px">＋ Add Another Bank Account</button>
            </div>
            <div id="cmsBankContainer">
              ${bankRows}
            </div>
          </div>

          <div style="margin-top:18px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
            <span class="muted" style="font-size:11px">🛡️ All accounts updated here are immediately reflected across the website and donation modal.</span>
            <button type="submit" class="btn red" style="padding:10px 24px;font-size:13px;font-weight:800">💾 Save & Publish Donation Accounts to Website</button>
          </div>
        </div>
      </form>
    </div>

    <!-- TAB 6: Content Control Delegation (Admin Only) -->
    ${isAdmin ? `
    <div id="cmsTabDelegation" style="${activeCmsTab==='delegation'?'':'display:none'}">
      <form id="cmsDelegationForm">
        <div class="panel">
          <div class="panel-head">
            <div>
              <h3>🛡️ Content Creation & Upload Access Delegation</h3>
              <div class="panel-sub">As Super Admin / CEO, you have authority to assign upload and content editing rights to other officials.</div>
            </div>
            <button type="submit" class="btn red">Save Delegation Settings</button>
          </div>
          <div style="margin-top:16px;display:grid;gap:14px">
            <div style="padding:14px;background:#f8fafc;border:1px solid var(--line);border-radius:8px">
              <label style="display:flex;align-items:center;gap:10px;font-weight:700;cursor:pointer">
                <input type="checkbox" checked disabled>
                <span>👑 Super Admin / CEO (admin) — Permanent Master Content Authority</span>
              </label>
              <p style="margin:4px 0 0 24px;font-size:11px;color:var(--muted)">Has full unconstrained authority to publish, edit, delete, upload images, and delegate access.</p>
            </div>

            <div style="padding:14px;background:#fff;border:1px solid var(--line);border-radius:8px">
              <label style="display:flex;align-items:center;gap:10px;font-weight:700;cursor:pointer">
                <input type="checkbox" id="delSecretary" ${delegation.allowSecretary ? 'checked' : ''}>
                <span>📋 Secretary General (secretary) — Allow News & Announcement Publishing</span>
              </label>
              <p style="margin:4px 0 0 24px;font-size:11px;color:var(--muted)">Grants the Secretary General access to this CMS module to create stories, publish club announcements, and upload photos.</p>
            </div>

            <div style="padding:14px;background:#fff;border:1px solid var(--line);border-radius:8px">
              <label style="display:flex;align-items:center;gap:10px;font-weight:700;cursor:pointer">
                <input type="checkbox" id="delManager" ${delegation.allowManager ? 'checked' : ''}>
                <span>⚽ Team Manager / Coach (manager) — Allow Match Reports & Squad Spotlight Control</span>
              </label>
              <p style="margin:4px 0 0 24px;font-size:11px;color:var(--muted)">Grants the Head Coach / Manager access to write match reports, update live results, and select featured squad players.</p>
            </div>

            <div style="padding:14px;background:#fff;border:1px solid var(--line);border-radius:8px">
              <label style="display:flex;align-items:center;gap:10px;font-weight:700;cursor:pointer">
                <input type="checkbox" id="delTreasurer" ${delegation.allowTreasurer ? 'checked' : ''}>
                <span>💰 Treasurer (treasurer) — Allow Sponsorship & Partner Announcements</span>
              </label>
              <p style="margin:4px 0 0 24px;font-size:11px;color:var(--muted)">Grants the Treasurer authority to post community donation drives and manage sponsor credits.</p>
            </div>
          </div>
          <div style="margin-top:20px;text-align:right">
            <button type="submit" class="btn red">Save & Apply Content Delegation</button>
          </div>
        </div>
      </form>
    </div>` : ''}
  `;
}

function wireCmsPage() {
  // Tab switching
  document.querySelectorAll('.cms-tab-btn').forEach(btn => {
    btn.onclick = () => {
      activeCmsTab = btn.dataset.cmstab;
      render();
    };
  });

  // Top and inner Publish story buttons
  const openCreateBtn1 = document.getElementById('openCreateStoryTopBtn');
  const openCreateBtn2 = document.getElementById('openCreateStoryInnerBtn');
  if (openCreateBtn1) openCreateBtn1.onclick = () => openStoryModal();
  if (openCreateBtn2) openCreateBtn2.onclick = () => openStoryModal();

  // Match Center form
  const mcForm = document.getElementById('matchCenterForm');
  if (mcForm) {
    const syncMcPreview = (inputId, previewId) => {
      const content = loadPublicContent();
      const val = document.getElementById(inputId)?.value || '';
      const crest = resolveTeamCrest(val, content.teamLogos || DEFAULT_TEAM_LOGOS);
      const img = document.getElementById(previewId);
      if (img) img.src = crest.logo;
    };
    const mcHomeSel = document.getElementById('mcHomeSelect');
    const mcAwaySel = document.getElementById('mcAwaySelect');
    if (mcHomeSel) {
      mcHomeSel.onchange = () => {
        if (!mcHomeSel.value) return;
        document.getElementById('mcHome').value = mcHomeSel.value;
        syncMcPreview('mcHome', 'mcHomeLogoPreview');
      };
    }
    if (mcAwaySel) {
      mcAwaySel.onchange = () => {
        if (!mcAwaySel.value) return;
        document.getElementById('mcAway').value = mcAwaySel.value;
        const content = loadPublicContent();
        const found = (content.teamLogos || DEFAULT_TEAM_LOGOS).find(t => normalizeTeamKey(t.name) === normalizeTeamKey(mcAwaySel.value));
        if (found && found.abbr && document.getElementById('mcAwayAbbr')) {
          document.getElementById('mcAwayAbbr').value = found.abbr;
        }
        syncMcPreview('mcAway', 'mcAwayLogoPreview');
      };
    }
    document.getElementById('mcHome')?.addEventListener('input', () => syncMcPreview('mcHome', 'mcHomeLogoPreview'));
    document.getElementById('mcAway')?.addEventListener('input', () => syncMcPreview('mcAway', 'mcAwayLogoPreview'));
    mcForm.onsubmit = (e) => {
      e.preventDefault();
      saveMatchCenterForm();
    };
  }

  // Standings table actions
  const btnAutoUpdateStandingsMatches = document.getElementById('btnAutoUpdateStandingsMatches');
  if (btnAutoUpdateStandingsMatches) {
    btnAutoUpdateStandingsMatches.onclick = () => {
      const content = loadPublicContent();
      const updated = recalculateStandingsFromPlayedMatches(content.fixtures || [], content.standings || [], true);
      content.standings = updated;
      syncAllFixtureSectionsAndStandings(content, { recalculateStandings: false, syncPortalMatches: true });
      savePublicContent(content);
      logActivity('update', 'Auto-recalculated league table standings from played match results');
      toast(`League table auto-updated for ${updated.length} clubs from played matches!`, 'success');
      render();
    };
  }

  const btnAutoCalc = document.getElementById('btnAutoCalcStandings');
  if (btnAutoCalc) {
    btnAutoCalc.onclick = () => {
      const rows = Array.from(document.querySelectorAll('#cmsStandingsTable tbody tr'));
      rows.forEach(r => {
        const w = Number(r.querySelector('.st-won')?.value) || 0;
        const d = Number(r.querySelector('.st-drawn')?.value) || 0;
        const l = Number(r.querySelector('.st-lost')?.value) || 0;
        const gf = Number(r.querySelector('.st-gf')?.value) || 0;
        const ga = Number(r.querySelector('.st-ga')?.value) || 0;
        const gdNum = gf - ga;
        if (r.querySelector('.st-played')) r.querySelector('.st-played').value = w + d + l;
        if (r.querySelector('.st-gd')) r.querySelector('.st-gd').value = gdNum > 0 ? `+${gdNum}` : String(gdNum);
        if (r.querySelector('.st-pts')) r.querySelector('.st-pts').value = w * 3 + d;
      });
      toast('Recalculated P, GD, and Pts from W/D/L/GF/GA! Click Save League Table to publish.', 'info');
    };
  }

  const btnAddRow = document.getElementById('btnAddStandingRow');
  if (btnAddRow) {
    btnAddRow.onclick = () => {
      const tbody = document.querySelector('#cmsStandingsTable tbody');
      if (tbody) {
        const nextPos = tbody.querySelectorAll('tr').length + 1;
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><input type="number" class="st-pos" value="${nextPos}" style="width:40px;padding:3px;text-align:center"></td>
          <td><input type="text" class="st-name" value="New Club FC" style="width:100%;min-width:140px;padding:3px"></td>
          <td><input type="number" class="st-played" value="0" style="width:45px;padding:3px;text-align:center"></td>
          <td><input type="number" class="st-won" value="0" style="width:45px;padding:3px;text-align:center"></td>
          <td><input type="number" class="st-drawn" value="0" style="width:45px;padding:3px;text-align:center"></td>
          <td><input type="number" class="st-lost" value="0" style="width:45px;padding:3px;text-align:center"></td>
          <td><input type="number" class="st-gf" value="0" style="width:45px;padding:3px;text-align:center"></td>
          <td><input type="number" class="st-ga" value="0" style="width:45px;padding:3px;text-align:center"></td>
          <td><input type="text" class="st-gd" value="+0" style="width:50px;padding:3px;text-align:center"></td>
          <td><input type="number" class="st-pts" value="0" style="width:45px;padding:3px;text-align:center;font-weight:bold"></td>
          <td><input type="text" class="st-form" value="W,D,W" style="width:85px;padding:3px;text-align:center;text-transform:uppercase"></td>
          <td style="text-align:center"><input type="checkbox" class="st-highlight"></td>
          <td style="text-align:center"><button type="button" class="btn light" style="padding:2px 6px;font-size:10px" onclick="this.closest('tr').remove()">✕</button></td>
        `;
        tbody.appendChild(tr);
      }
    };
  }

  const btnSaveStandings = document.getElementById('btnSaveStandings');
  if (btnSaveStandings) {
    btnSaveStandings.onclick = () => saveStandingsForm();
  }

  // Squad Spotlight form
  const sqForm = document.getElementById('squadSpotlightForm');
  if (sqForm) {
    sqForm.onsubmit = (e) => {
      e.preventDefault();
      saveSquadSpotlightForm();
    };
  }

  // Public Donation Accounts Form & Dynamic Rows
  const btnAddMomo = document.getElementById('btnAddMomoRow');
  if (btnAddMomo) {
    btnAddMomo.onclick = () => {
      const container = document.getElementById('cmsMomoContainer');
      if (!container) return;
      const count = container.querySelectorAll('.cms-momo-row').length + 1;
      const div = document.createElement('div');
      div.className = 'cms-item-card cms-momo-row';
      div.style.cssText = 'background:#f8fafc;border:1px solid var(--line);border-radius:8px;padding:14px;margin-bottom:12px;position:relative';
      div.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;padding-bottom:6px;border-bottom:1px solid #e2e8f0">
          <span style="font-size:12px;font-weight:800;color:var(--navy);display:flex;align-items:center;gap:6px">
            <span>📱</span> MOBILE MONEY ACCOUNT #${count}
          </span>
          <button type="button" class="btn light small" style="color:#c91525;border-color:#fca5a5" onclick="this.closest('.cms-momo-row').remove()">🗑️ Remove</button>
        </div>
        <div class="form-grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">
          <div class="field">
            <label style="font-size:11px">Provider Name (e.g. MTN MoMo / Airtel Money) *</label>
            <input type="text" class="momo-provider" value="MTN Mobile Money" required placeholder="e.g. MTN Mobile Money">
          </div>
          <div class="field">
            <label style="font-size:11px">Registered Account / Subscriber Name *</label>
            <input type="text" class="momo-accname" value="Daystar United FC" required placeholder="e.g. Daystar United FC">
          </div>
          <div class="field">
            <label style="font-size:11px">Mobile Phone Number *</label>
            <input type="text" class="momo-number" value="" required placeholder="e.g. 0772 123 456">
          </div>
          <div class="field">
            <label style="font-size:11px">Merchant Code / MoMoPay ID (Optional)</label>
            <input type="text" class="momo-code" value="" placeholder="e.g. 654321">
          </div>
          <div class="field full">
            <label style="font-size:11px">Payment Instructions / USSD Tip</label>
            <input type="text" class="momo-instructions" value="MoMoPay Merchant or Send Money" placeholder="e.g. MoMoPay or Send Money to Number">
          </div>
        </div>
      `;
      container.appendChild(div);
    };
  }

  const btnAddBank = document.getElementById('btnAddBankRow');
  if (btnAddBank) {
    btnAddBank.onclick = () => {
      const container = document.getElementById('cmsBankContainer');
      if (!container) return;
      const count = container.querySelectorAll('.cms-bank-row').length + 1;
      const div = document.createElement('div');
      div.className = 'cms-item-card cms-bank-row';
      div.style.cssText = 'background:#f8fafc;border:1px solid var(--line);border-radius:8px;padding:14px;margin-bottom:12px;position:relative';
      div.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;padding-bottom:6px;border-bottom:1px solid #e2e8f0">
          <span style="font-size:12px;font-weight:800;color:var(--navy);display:flex;align-items:center;gap:6px">
            <span>🏛️</span> BANK ACCOUNT #${count}
          </span>
          <button type="button" class="btn light small" style="color:#c91525;border-color:#fca5a5" onclick="this.closest('.cms-bank-row').remove()">🗑️ Remove</button>
        </div>
        <div class="form-grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">
          <div class="field">
            <label style="font-size:11px">Bank Name *</label>
            <input type="text" class="bank-name" value="Centenary Bank Uganda" required placeholder="e.g. Centenary Bank Uganda">
          </div>
          <div class="field">
            <label style="font-size:11px">Account Name *</label>
            <input type="text" class="bank-accname" value="Daystar United Football Club" required placeholder="e.g. Daystar United Football Club">
          </div>
          <div class="field">
            <label style="font-size:11px">Account Number *</label>
            <input type="text" class="bank-accnum" value="" required placeholder="e.g. 31000987654">
          </div>
          <div class="field">
            <label style="font-size:11px">Branch *</label>
            <input type="text" class="bank-branch" value="Arua Branch" required placeholder="e.g. Arua Branch">
          </div>
          <div class="field">
            <label style="font-size:11px">Currency</label>
            <input type="text" class="bank-currency" value="UGX" placeholder="e.g. UGX or USD">
          </div>
          <div class="field">
            <label style="font-size:11px">SWIFT / BIC Code (For Wire Transfers)</label>
            <input type="text" class="bank-swift" value="" placeholder="e.g. CERBUGKA">
          </div>
        </div>
      `;
      container.appendChild(div);
    };
  }

  const donForm = document.getElementById('donationAccountsForm');
  if (donForm) {
    donForm.onsubmit = (e) => {
      e.preventDefault();
      saveDonationAccountsForm();
    };
  }

  // Social Channels Form & Reset Handler
  const scForm = document.getElementById('socialChannelsForm');
  if (scForm) {
    scForm.onsubmit = (e) => {
      e.preventDefault();
      saveSocialChannelsForm();
    };
  }

  const btnReset = document.getElementById('btnResetSocialDefaults');
  if (btnReset) {
    btnReset.onclick = () => {
      if (confirm('Reset social links to official DAYSTAR UNITED FC OLUKO verified handles?')) {
        const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
        setVal('socWaChannelName', 'DAYSTAR UNITED FC OLUKO');
        setVal('socWaChannelUrl', 'https://whatsapp.com/channel/0029Vb7FBv2F6smuWt0nRB1V');
        setVal('socWaGroupName', 'DAYSTAR UNITED FC OLUKO');
        setVal('socWaGroupUrl', 'https://chat.whatsapp.com/KKgrq2TVrYV92dT6dgmdLQ?s=sh&p=a&iam=2');
        setVal('socFbName', 'DAYSTAR UNITED FC OLUKO');
        setVal('socFbUrl', 'https://www.facebook.com/share/g/1DiT8HZDSH/');
        setVal('socYtName', 'DAYSTAR UNITED FC OLUKO');
        setVal('socYtUrl', 'https://youtube.com/@daystarunitedfcoluko8716?si=MFIQadNdad23oqTX');
        setVal('socTwHandle', '@DaystarFC_Arua');
        setVal('socTwUrl', 'https://twitter.com/DaystarFC_Arua');
        setVal('socIgUrl', 'https://instagram.com/DaystarUnitedFC');
        setVal('socTtUrl', 'https://tiktok.com/@DaystarUnitedFC');
        setVal('socWaPhone', '+256772123456');
        setVal('socWaMsg', 'Hello Daystar United FC Oluko Secretariat, I would like to make an inquiry.');
        toast('Loaded official DAYSTAR UNITED FC OLUKO handles into form. Click Save to publish.', 'info');
      }
    };
  }

  // Delegation form
  const delForm = document.getElementById('cmsDelegationForm');
  if (delForm) {
    delForm.onsubmit = (e) => {
      e.preventDefault();
      saveCmsDelegationForm();
    };
  }
}

// Story Modal: Create or Edit Article with Image File Upload or URL
function openStoryModal(storyId = null) {
  const content = loadPublicContent();
  const story = storyId ? content.stories.find(s => s.id === storyId) : null;
  const isEdit = !!story;

  const modal = document.getElementById('modalRoot');
  modal.innerHTML = `
    <div class="modal-backdrop" id="modalBackdrop">
      <section class="modal" style="max-width:680px">
        <div class="modal-head">
          <h3>${isEdit ? '✏️ Edit Public Story / Article' : '📰 Publish New Story to Public Website'}</h3>
          <button class="btn light" type="button" id="closeCmsModal">✕ Close</button>
        </div>
        <form id="storyModalForm">
          <div class="notice" style="margin-bottom:14px">
            <b>Public Website Publisher:</b> Articles saved here appear immediately on Daystar United FC's public news homepage.
          </div>
          <div class="form-grid" style="grid-template-columns:1fr 1fr;gap:12px">
            <div class="field full">
              <label>Article Headline / Title *</label>
              <input type="text" id="storyTitle" value="${esc(story?.title || '')}" required placeholder="Enter compelling headline">
            </div>

            <div class="field">
              <label>News Category *</label>
              <select id="storyCategory" required>
                <option value="Match Report" ${story?.category === 'Match Report' ? 'selected' : ''}>Match Report</option>
                <option value="Club Announcement" ${story?.category === 'Club Announcement' ? 'selected' : ''}>Club Announcement</option>
                <option value="Community & Youth" ${story?.category === 'Community & Youth' ? 'selected' : ''}>Community & Youth</option>
                <option value="Squad Spotlight" ${story?.category === 'Squad Spotlight' ? 'selected' : ''}>Squad Spotlight</option>
              </select>
            </div>

            <div class="field">
              <label>Author / Byline *</label>
              <input type="text" id="storyAuthor" value="${esc(story?.author || (currentUser?.fullName || 'Daystar Media Team'))}" required>
            </div>

            <div class="field">
              <label>Match / Story Location</label>
              <input type="text" id="storyLocation" value="${esc(story?.location || 'Alua Primary School Playground, Oluko')}" placeholder="e.g. Alua Primary School Playground">
            </div>

            <div class="field">
              <label>Publication Date Display</label>
              <input type="text" id="storyDate" value="${esc(story?.date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }))}" required>
            </div>

            <div class="field full">
              <label style="display:flex;align-items:center;gap:8px;font-weight:700;color:var(--navy);cursor:pointer">
                <input type="checkbox" id="storyIsHero" ${story?.isHero ? 'checked' : ''}>
                <span>⭐ Set as Featured Breaking Hero Story on Public Homepage</span>
              </label>
            </div>

            <!-- Image Upload or Image URL -->
            <div class="field full">
              <label>Featured Image (Upload file from device or provide Image URL) *</label>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:6px">
                <div>
                  <small style="display:block;margin-bottom:4px;color:var(--muted)">Option A: Upload Image File</small>
                  <input type="file" id="storyImageFile" accept="image/*" style="font-size:11px">
                </div>
                <div>
                  <small style="display:block;margin-bottom:4px;color:var(--muted)">Option B: Image Web URL</small>
                  <input type="text" id="storyImageUrl" value="${esc(normalizeCmsStoryImage(story?.image))}" required placeholder="https://... or uploaded image">
                </div>
              </div>
              <div class="img-preview-box">
                <small style="display:block;margin-bottom:6px;font-weight:700;color:var(--muted)">Live Image Preview</small>
                <img id="storyImagePreview" src="${esc(normalizeCmsStoryImage(story?.image))}" style="max-height:140px;margin:0 auto;border-radius:6px;object-fit:cover;display:block">
              </div>
            </div>

            <div class="field full">
              <label>Short Excerpt (Displayed on news cards) *</label>
              <textarea id="storyExcerpt" rows="2" required placeholder="Brief 1-2 sentence summary">${esc(story?.excerpt || '')}</textarea>
            </div>

            <div class="field full">
              <label>Full Article Body (Separated by empty lines for paragraphs) *</label>
              <textarea id="storyParagraphs" rows="6" required placeholder="Enter full story content. Hit enter twice between paragraphs to create neat reader paragraphs.">${esc(Array.isArray(story?.paragraphs) ? story.paragraphs.join('\n\n') : (story?.paragraphs || story?.excerpt || ''))}</textarea>
            </div>
          </div>

          <div style="margin-top:16px;display:flex;justify-content:flex-end;gap:8px">
            <button type="button" class="btn light" id="cancelCmsModal">Cancel</button>
            <button type="submit" class="btn red" id="submitCmsStoryBtn">${isEdit ? 'Save Story Changes' : 'Publish to Public Website'}</button>
          </div>
        </form>
      </section>
    </div>
  `;

  const closeBtn = document.getElementById('closeCmsModal');
  const cancelBtn = document.getElementById('cancelCmsModal');
  const closeModalFn = () => modal.innerHTML = '';
  if (closeBtn) closeBtn.onclick = closeModalFn;
  if (cancelBtn) cancelBtn.onclick = closeModalFn;

  // Live image preview & compressed file reader
  const imgUrlInput = document.getElementById('storyImageUrl');
  const imgFileInput = document.getElementById('storyImageFile');
  const imgPreview = document.getElementById('storyImagePreview');

  if (imgUrlInput && imgPreview) {
    imgUrlInput.oninput = () => {
      imgPreview.src = safeUrl(imgUrlInput.value, 'assets/daystar-crest.svg');
    };
  }

  if (imgFileInput && imgPreview && imgUrlInput) {
    imgFileInput.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const dataUrl = await readStoryImageAsDataUrl(file, 960);
        imgUrlInput.value = dataUrl;
        imgPreview.src = dataUrl;
      } catch (err) {
        toast(err.message || 'Could not process image file.', 'error');
      }
    };
  }

  // Handle Form Submit
  const form = document.getElementById('storyModalForm');
  if (form) {
    form.onsubmit = async (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById('submitCmsStoryBtn');
      const prevBtnText = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Publishing...';
      }

      try {
        const title = document.getElementById('storyTitle').value.trim();
        const category = document.getElementById('storyCategory').value;
        const author = document.getElementById('storyAuthor').value.trim();
        const location = document.getElementById('storyLocation').value.trim();
        const date = document.getElementById('storyDate').value.trim();
        const isHero = document.getElementById('storyIsHero').checked;
        const image = document.getElementById('storyImageUrl').value.trim();
        const excerpt = document.getElementById('storyExcerpt').value.trim();
        const rawBody = document.getElementById('storyParagraphs').value.trim();

        const paragraphs = rawBody.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);

        let badgeClass = 'match';
        if (category.includes('Announcement')) badgeClass = 'club';
        else if (category.includes('Community')) badgeClass = 'community';
        else if (category.includes('Squad')) badgeClass = 'squad';

        const contentData = loadPublicContent();

        if (isHero) {
          // If this story is hero, unset hero flag on all other stories
          contentData.stories.forEach(s => s.isHero = false);
        }

        let newStory = null;
        let savedStory = null;
        const resolvedImg = normalizeCmsStoryImage(image);

        if (isEdit) {
          const targetStory = contentData.stories.find(s => s.id === storyId);
          if (targetStory) {
            targetStory.title = title;
            targetStory.category = category;
            targetStory.badgeClass = badgeClass;
            targetStory.author = author;
            targetStory.location = location;
            targetStory.date = date;
            targetStory.isHero = isHero;
            targetStory.image = resolvedImg;
            targetStory.excerpt = excerpt;
            targetStory.paragraphs = paragraphs;
            savedStory = targetStory;
          }
        } else {
          newStory = {
            id: 'story_' + Date.now(),
            title,
            category,
            badgeClass,
            author,
            location,
            date,
            isHero,
            image: resolvedImg,
            excerpt,
            paragraphs
          };
          contentData.stories.unshift(newStory);
          savedStory = newStory;
        }

        let syncedToServer = false;
        if (savedStory && isConnectedToBackend && currentUser?.token) {
          const apiPayload = buildArticleApiPayload(savedStory);
          try {
            let apiResp = null;
            if (isEdit && /^\d+$/.test(String(storyId))) {
              apiResp = await apiRequest(`/articles/${storyId}`, {
                method: 'PUT',
                body: JSON.stringify(apiPayload)
              });
            } else {
              apiResp = await apiRequest('/articles', {
                method: 'POST',
                body: JSON.stringify(apiPayload)
              });
            }
            if (apiResp && apiResp.id != null) {
              savedStory.id = String(apiResp.id);
              syncedToServer = true;
            }
          } catch (apiErr) {
            toast(`Server publication failed: ${apiErr.message}`, 'error');
          }
        }

        if (!syncedToServer) {
          toast('Story was not published. Please check your connection and try again.', 'error');
          return;
        }

        savePublicContent(contentData);

        if (isEdit) {
          logActivity('update', `Updated public story: "${title}"`);
          toast('Story updated on the shared server and public website!', 'success');
        } else {
          logActivity('create', `Published new public story: "${title}"`);
          toast('Story published to the shared server for all devices!', 'success');
        }

        closeModalFn();
        render();
        if (!isEdit && newStory) {
          openSocialBroadcastModal(newStory.id, true);
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = prevBtnText || (isEdit ? 'Save Story Changes' : 'Publish to Public Website');
        }
      }
    };
  }
}

// 1-Click Social Media Syndication / Broadcast Modal
function openSocialBroadcastModal(storyId, isNew = false) {
  const content = loadPublicContent();
  const story = content.stories.find(s => s.id === storyId);
  if (!story) return;

  const publicUrl = window.location.origin + '/news.html';
  const whatsappBroadcastText = `🚨 *DAYSTAR UNITED FC OLUKO · CLUB UPDATE* 🚨\n\n📌 *${story.title}*\n\n${story.excerpt}\n\n📍 *Alua Primary School Playground, Oluko, Ayivu East*\n🔗 *Read full update on our official website:*\n${publicUrl}\n\n#DaystarUnitedFC #NeverGiveUp #Oluko #AruaCity #WestNileLeague`;
  const whatsappGroupText = `⚽ *DAYSTAR UNITED FC OLUKO COMMUNITY UPDATE*\n\nHey Daystar fans! Check out the latest club update from Alua Playground:\n👉 *${story.title}*\n\n${story.excerpt}\n\n💬 Drop your comments & read the full story on our website:\n${publicUrl}`;
  const tweetText = `${story.title} - Daystar United FC (Oluko, Arua City) #DaystarUnitedFC #Oluko #WestNileLeague`;
  const fbShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(publicUrl)}`;
  const waChannelUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(whatsappBroadcastText)}`;
  const waGroupUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(whatsappGroupText)}`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}&url=${encodeURIComponent(publicUrl)}`;

  const modal = document.getElementById('modalRoot');
  modal.innerHTML = `
    <div class="modal-backdrop" id="socialBroadcastBackdrop">
      <section class="modal" style="max-width:680px">
        <div class="modal-head" style="background:linear-gradient(135deg,#071d3b,#0a2a54);color:#fff;padding:16px 20px;border-radius:12px 12px 0 0">
          <div>
            <span style="background:var(--gold);color:var(--navy);font-size:10px;font-weight:800;padding:2px 8px;border-radius:4px;display:inline-block;margin-bottom:4px">
              ${isNew ? '🚀 ARTICLE PUBLISHED LIVE!' : '📢 SOCIAL MEDIA SYNDICATION DESK'}
            </span>
            <h3 style="margin:0;font-size:18px;color:#fff">Broadcast to Club Social Media Channels</h3>
            <small style="color:#cbd5e1;font-size:11px">Auto-formatted for DAYSTAR UNITED FC OLUKO channels</small>
          </div>
          <button class="btn light" type="button" id="closeBroadcastModal" style="background:rgba(255,255,255,0.2);color:#fff;border:0">✕ Close</button>
        </div>

        <div style="padding:20px">
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;margin-bottom:16px;display:flex;gap:12px;align-items:center">
            <img src="${esc(safeUrl(story.image))}" style="width:70px;height:70px;border-radius:6px;object-fit:cover" onerror="this.onerror=null;this.src='assets/daystar-crest.svg'">
            <div style="flex:1;min-width:0">
              <span class="category-badge match" style="font-size:10px">${esc(story.category)}</span>
              <strong style="display:block;font-size:13px;color:var(--navy);margin:3px 0">${esc(story.title)}</strong>
              <small style="color:var(--muted);font-size:11px">Published on live website: <b>${esc(story.date)}</b></small>
            </div>
          </div>

          <h4 style="font-size:13px;font-weight:800;color:var(--navy);margin:0 0 10px">1-Click Instant Social Broadcast Buttons:</h4>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px">
            <!-- WhatsApp Channel -->
            <a href="${waChannelUrl}" target="_blank" rel="noopener" class="btn" style="background:#25d366;color:#fff;border:0;display:flex;align-items:center;justify-content:center;gap:8px;padding:12px;text-decoration:none;font-weight:800;border-radius:8px">
              <span style="font-size:16px">📢</span>
              <span>Broadcast to WhatsApp Channel</span>
            </a>

            <!-- WhatsApp Group -->
            <a href="${waGroupUrl}" target="_blank" rel="noopener" class="btn" style="background:#128c7e;color:#fff;border:0;display:flex;align-items:center;justify-content:center;gap:8px;padding:12px;text-decoration:none;font-weight:800;border-radius:8px">
              <span style="font-size:16px">👥</span>
              <span>Post to WhatsApp Fans Group</span>
            </a>

            <!-- Facebook Group & Page -->
            <a href="${fbShareUrl}" target="_blank" rel="noopener" class="btn" style="background:#1877f2;color:#fff;border:0;display:flex;align-items:center;justify-content:center;gap:8px;padding:12px;text-decoration:none;font-weight:800;border-radius:8px">
              <span style="font-size:16px">f</span>
              <span>Post to Facebook (DAYSTAR UNITED)</span>
            </a>

            <!-- Twitter / X -->
            <a href="${twitterUrl}" target="_blank" rel="noopener" class="btn" style="background:#0f1419;color:#fff;border:0;display:flex;align-items:center;justify-content:center;gap:8px;padding:12px;text-decoration:none;font-weight:800;border-radius:8px">
              <span style="font-size:16px">𝕏</span>
              <span>Post to X / Twitter</span>
            </a>
          </div>

          <!-- Official Club Social Destinations -->
          <div style="margin-bottom:14px;padding:10px 14px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <span style="font-size:11px;color:var(--navy);font-weight:700">Official Club Channels (Direct Destination):</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <a href="${content.socialChannels?.whatsappChannel?.url || 'https://whatsapp.com/channel/0029Vb7FBv2F6smuWt0nRB1V'}" target="_blank" rel="noopener" class="btn light small" style="font-size:10px;padding:3px 8px">📢 WA Channel ↗</a>
              <a href="${content.socialChannels?.whatsappGroup?.url || 'https://chat.whatsapp.com/KKgrq2TVrYV92dT6dgmdLQ?s=sh&p=a&iam=2'}" target="_blank" rel="noopener" class="btn light small" style="font-size:10px;padding:3px 8px">👥 WA Group ↗</a>
              <a href="${content.socialChannels?.facebook?.url || 'https://www.facebook.com/share/g/1DiT8HZDSH/'}" target="_blank" rel="noopener" class="btn light small" style="font-size:10px;padding:3px 8px">f Facebook ↗</a>
              <a href="${content.socialChannels?.youtube?.url || 'https://youtube.com/@daystarunitedfcoluko8716?si=MFIQadNdad23oqTX'}" target="_blank" rel="noopener" class="btn light small" style="font-size:10px;padding:3px 8px">▶ YouTube ↗</a>
            </div>
          </div>

          <!-- Pre-formatted text box with 1-click copy -->
          <div style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:12px;margin-bottom:12px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
              <span style="font-size:11px;font-weight:700;color:var(--navy)">📋 Pre-Formatted Broadcast Message (Ready to Copy/Paste)</span>
              <button type="button" class="btn light small" id="copyBroadcastBtn" style="font-size:11px;padding:3px 10px">📋 Copy Message</button>
            </div>
            <textarea id="broadcastTextArea" readonly rows="5" style="width:100%;font-size:12px;font-family:monospace;background:#f8fafc;padding:8px;border:1px solid #cbd5e1;border-radius:6px;line-height:1.5">${whatsappBroadcastText}</textarea>
          </div>

          <div style="text-align:right">
            <button type="button" class="btn light" id="doneBroadcastBtn" style="padding:8px 20px">✓ Done</button>
          </div>
        </div>
      </section>
    </div>
  `;

  document.getElementById('closeBroadcastModal').onclick = () => modal.innerHTML = '';
  document.getElementById('doneBroadcastBtn').onclick = () => modal.innerHTML = '';
  document.getElementById('copyBroadcastBtn').onclick = () => {
    const area = document.getElementById('broadcastTextArea');
    area.select();
    navigator.clipboard.writeText(area.value);
    document.getElementById('copyBroadcastBtn').textContent = '✓ Copied!';
    setTimeout(() => {
      document.getElementById('copyBroadcastBtn').textContent = '📋 Copy Message';
    }, 2000);
  };
}

// Open CMS Bulletin Modal (Super Admin in Portal)
function openCmsBulletinModal(bulletinId = null) {
  const content = loadPublicContent();
  if (!content.bulletins) content.bulletins = [];
  const bulletin = bulletinId ? content.bulletins.find(b => b.id === bulletinId) : null;
  const isEdit = !!bulletin;

  const modal = document.getElementById('modalRoot');
  modal.innerHTML = `
    <div class="modal-backdrop" id="bulletinCmsBackdrop">
      <section class="modal" style="max-width:640px">
        <div class="modal-head">
          <h3>${isEdit ? '✏️ Edit Front-End Notice' : '📣 Publish New Front-End Notice'}</h3>
          <button class="btn light" type="button" id="closeBulletinModal">✕ Close</button>
        </div>
        <form id="cmsBulletinForm">
          <div class="form-grid" style="grid-template-columns:1fr 1fr;gap:12px">
            <div class="field full">
              <label>Notice Headline / Title *</label>
              <input type="text" id="cmsBTitle" value="${esc(bulletin?.title || '')}" required placeholder="e.g. 2026/2027 Season Supporters Membership Drive">
            </div>

            <div class="field">
              <label>Notice Category *</label>
              <select id="cmsBCategory">
                <option value="Executive Statement" ${bulletin?.category==='Executive Statement'?'selected':''}>Executive Statement</option>
                <option value="Matchday Advisory" ${bulletin?.category==='Matchday Advisory'?'selected':''}>Matchday Advisory</option>
                <option value="Youth Academy Desk" ${bulletin?.category==='Youth Academy Desk'?'selected':''}>Youth Academy Desk</option>
                <option value="Community Notice" ${bulletin?.category==='Community Notice'?'selected':''}>Community Notice</option>
                <option value="Transfer & Squad" ${bulletin?.category==='Transfer & Squad'?'selected':''}>Transfer & Squad</option>
                <option value="Club Secretariat" ${bulletin?.category==='Club Secretariat'?'selected':''}>Club Secretariat</option>
              </select>
            </div>

            <div class="field">
              <label>Author / Department *</label>
              <input type="text" id="cmsBAuthor" value="${esc(bulletin?.author || 'Executive Secretariat')}" required>
            </div>

            <div class="field">
              <label>Date Label *</label>
              <input type="text" id="cmsBDate" value="${esc(bulletin?.date || 'November 2026')}" required>
            </div>

            <div class="field">
              <label>Action Button Label</label>
              <input type="text" id="cmsBActionText" value="${esc(bulletin?.actionText || 'Read Full Notice →')}" placeholder="e.g. Join Fans Club →">
            </div>

            <div class="field full">
              <label>Action Button Destination</label>
              <select id="cmsBActionType">
                <option value="modal" ${bulletin?.actionType==='modal'?'selected':''}>Open Notice Details Modal</option>
                <option value="supporterModal" ${bulletin?.actionType==='supporterModal'?'selected':''}>Open Supporters Club Registration Modal</option>
                <option value="contactModal" ${bulletin?.actionType==='contactModal'?'selected':''}>Open Match Venue & Contact Modal</option>
                <option value="academyLink" ${bulletin?.actionType==='academyLink'?'selected':''}>Navigate to Youth Academy Trials Page</option>
              </select>
            </div>

            <div class="field full">
              <label style="display:flex;align-items:center;gap:8px;font-weight:700;color:var(--navy);cursor:pointer">
                <input type="checkbox" id="cmsBPinned" ${bulletin?.pinned?'checked':''}>
                <span>📌 Pin this notice to the front as Featured Announcement</span>
              </label>
            </div>

            <div class="field full">
              <label>Notice Body / Summary *</label>
              <textarea id="cmsBSummary" rows="5" required placeholder="Type the full announcement content here...">${esc(bulletin?.summary || '')}</textarea>
            </div>
          </div>

          <div style="margin-top:16px;display:flex;justify-content:flex-end;gap:8px">
            <button type="button" class="btn light" id="cancelBulletinModal">Cancel</button>
            <button type="submit" class="btn red">${isEdit ? 'Save Changes' : 'Publish Notice to Front-End'}</button>
          </div>
        </form>
      </section>
    </div>
  `;

  document.getElementById('closeBulletinModal').onclick = () => modal.innerHTML = '';
  document.getElementById('cancelBulletinModal').onclick = () => modal.innerHTML = '';

  document.getElementById('cmsBulletinForm').onsubmit = (e) => {
    e.preventDefault();
    const title = document.getElementById('cmsBTitle').value.trim();
    const category = document.getElementById('cmsBCategory').value;
    const author = document.getElementById('cmsBAuthor').value.trim();
    const date = document.getElementById('cmsBDate').value.trim();
    const actionText = document.getElementById('cmsBActionText').value.trim();
    const actionType = document.getElementById('cmsBActionType').value;
    const pinned = document.getElementById('cmsBPinned').checked;
    const summary = document.getElementById('cmsBSummary').value.trim();

    let badgeClass = 'club';
    if (category.includes('Match')) badgeClass = 'match';
    else if (category.includes('Academy')) badgeClass = 'community';
    else if (category.includes('Transfer')) badgeClass = 'squad';

    const cData = loadPublicContent();
    if (!cData.bulletins) cData.bulletins = [];

    if (isEdit) {
      const target = cData.bulletins.find(b => b.id === bulletinId);
      if (target) {
        target.title = title;
        target.category = category;
        target.badgeClass = badgeClass;
        target.author = author;
        target.date = date;
        target.actionText = actionText;
        target.actionType = actionType;
        target.pinned = pinned;
        target.summary = summary;
      }
      logActivity('update', `Updated front-end bulletin: "${title}"`);
      toast('Bulletin updated successfully on the front-end!', 'success');
    } else {
      const newB = {
        id: 'bulletin_' + Date.now(),
        title,
        category,
        badgeClass,
        author,
        date,
        actionText,
        actionType,
        pinned,
        summary
      };
      if (pinned) cData.bulletins.unshift(newB);
      else cData.bulletins.push(newB);
      logActivity('create', `Published new front-end bulletin: "${title}"`);
      toast('New bulletin published to front-end website!', 'success');
    }

    savePublicContent(cData);
    modal.innerHTML = '';
    render();
  };
}

function deleteCmsBulletin(bulletinId) {
  const content = loadPublicContent();
  if (!content.bulletins) return;
  const target = content.bulletins.find(b => b.id === bulletinId);
  if (!target) return;

  if (confirm(`Remove the notice "${target.title}" from the live front-end?`)) {
    content.bulletins = content.bulletins.filter(b => b.id !== bulletinId);
    savePublicContent(content);
    logActivity('delete', `Deleted front-end bulletin: "${target.title}"`);
    toast('Bulletin removed from live website.', 'success');
    render();
  }
}

// Sync all local stories (including hero photo) up to the Laravel backend database
async function syncAllLocalStoriesToBackend() {
  if (!isConnectedToBackend || !currentUser?.token) {
    toast('Not connected to live backend API.', 'error');
    return;
  }
  const content = loadPublicContent();
  if (!Array.isArray(content.stories) || !content.stories.length) {
    toast('No local stories to sync.', 'info');
    return;
  }

  let synced = 0;
  for (const story of content.stories) {
    const payload = buildArticleApiPayload(story);
    try {
      let resp = null;
      if (/^\d+$/.test(String(story.id))) {
        resp = await apiRequest(`/articles/${story.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      } else {
        resp = await apiRequest('/articles', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }
      if (resp && resp.id != null) {
        story.id = String(resp.id);
        synced++;
      }
    } catch (err) {
      toast(`Sync stopped on "${story.title}": ${err.message}`, 'error');
      break;
    }
  }

  savePublicContent(content);
  toast(`Synced ${synced} stor${synced === 1 ? 'y' : 'ies'} (including hero photo) to live server!`, 'success');
  render();
}

// Set a story as the Breaking Hero story
async function setHeroStory(storyId) {
  const content = loadPublicContent();
  const target = content.stories.find(s => s.id === storyId);
  if (!target) return;

  content.stories.forEach(s => s.isHero = false);
  target.isHero = true;

  if (isConnectedToBackend && currentUser?.token) {
    try {
      if (/^\d+$/.test(String(target.id))) {
        await apiRequest(`/articles/${target.id}`, {
          method: 'PUT',
          body: JSON.stringify({ is_hero: true })
        });
      } else {
        const created = await apiRequest('/articles', {
          method: 'POST',
          body: JSON.stringify(buildArticleApiPayload(target))
        });
        if (created && created.id != null) {
          target.id = String(created.id);
        }
      }
    } catch (err) {
      toast(`Updated locally, but server hero sync failed: ${err.message}`, 'error');
    }
  }

  savePublicContent(content);
  logActivity('update', `Set "${target.title}" as Breaking Hero banner on public site`);
  toast(`"${target.title}" is now the Featured Breaking Story on the homepage!`, 'success');
  render();
}

// Delete a story with confirmation
async function deleteStory(storyId) {
  const content = loadPublicContent();
  const target = content.stories.find(s => s.id === storyId);
  if (!target) return;

  if (confirm(`Are you sure you want to delete the story: "${target.title}" from the public website?`)) {
    if (isConnectedToBackend && currentUser?.token && /^\d+$/.test(String(target.id))) {
      try {
        await apiRequest(`/articles/${target.id}`, { method: 'DELETE' });
      } catch (err) {
        toast(`Could not delete from server: ${err.message}`, 'error');
      }
    }
    content.stories = content.stories.filter(s => s.id !== storyId);
    if (target.isHero && content.stories.length > 0) {
      content.stories[0].isHero = true;
      if (isConnectedToBackend && currentUser?.token && /^\d+$/.test(String(content.stories[0].id))) {
        apiRequest(`/articles/${content.stories[0].id}`, {
          method: 'PUT',
          body: JSON.stringify({ is_hero: true })
        }).catch(() => {});
      }
    }
    savePublicContent(content);
    logActivity('delete', `Deleted story from public website: "${target.title}"`);
    toast('Story removed from public website.', 'info');
    render();
  }
}

// Team & Opponent Logo Library Modal (Admin Full Control)
function openTeamLogoModal(teamId = null) {
  const content = loadPublicContent();
  const list = content.teamLogos || DEFAULT_TEAM_LOGOS;
  const existing = teamId ? list.find(t => t.id === teamId) : null;
  const isEdit = !!existing;
  const currentCrest = existing
    ? resolveTeamCrest(existing.name, list)
    : { logo: buildTeamCrestSvgDataUrl('FC', 'FC', '#071d3b'), color: '#071d3b' };

  const modal = document.getElementById('modalRoot');
  modal.innerHTML = `
    <div class="modal-backdrop" id="modalBackdrop">
      <section class="modal" style="max-width:540px">
        <div class="modal-head">
          <h3>${isEdit ? '✏️ Edit Team &amp; Logo' : '🛡️ Add Team &amp; Logo to Library'}</h3>
          <button class="btn light" type="button" id="closeTeamLogoModal">✕ Close</button>
        </div>
        <form id="teamLogoForm">
          <div style="display:flex;align-items:center;gap:14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;margin-bottom:14px">
            <img id="tlPreviewImg" src="${esc(currentCrest.logo)}" alt="Team Logo Preview" style="width:62px;height:62px;object-fit:contain;border-radius:8px;background:#fff;border:1px solid #cbd5e1;padding:4px">
            <div style="font-size:12px;color:var(--muted)">
              <b style="display:block;color:var(--navy);font-size:13px">Live Crest Preview</b>
              Upload a PNG/JPG/SVG logo from your device or paste an image URL below. Saved teams appear in all fixture &amp; result pickers.
            </div>
          </div>
          <div class="form-grid" style="grid-template-columns:1fr 1fr;gap:12px">
            <div class="field">
              <label>Team / Club Name *</label>
              <input type="text" id="tlName" value="${esc(existing?.name || '')}" required placeholder="e.g. Mvara Boys">
            </div>
            <div class="field">
              <label>Short Code / Initials *</label>
              <input type="text" id="tlAbbr" value="${esc(existing?.abbr || '')}" required maxlength="4" placeholder="e.g. MB">
            </div>
            <div class="field">
              <label>Fallback Crest Color</label>
              <input type="color" id="tlColor" value="${esc(existing?.color || '#071d3b')}" style="height:38px;padding:3px">
            </div>
            <div class="field">
              <label>Upload Logo File (PNG/JPG/SVG)</label>
              <input type="file" id="tlFile" accept="image/*">
            </div>
            <div class="field full">
              <label>Or Logo Image URL / Data Path</label>
              <input type="text" id="tlUrl" value="${esc(existing?.logo || '')}" placeholder="e.g. assets/daystar-logo.png or https://...">
              <small class="hint">Leave blank to use the clean shield crest generated from Short Code &amp; Color.</small>
            </div>
            <div class="field full">
              <label>Alternate Names (comma-separated, optional)</label>
              <input type="text" id="tlAliases" value="${esc((existing?.aliases || []).join(', '))}" placeholder="e.g. Mvara Boys FC, Mvara FC">
            </div>
          </div>
          <div style="margin-top:16px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn light" id="tlClearLogoBtn">Use Generated Crest</button>
            <div style="display:flex;gap:8px">
              <button type="button" class="btn light" id="cancelTeamLogoModal">Cancel</button>
              <button type="submit" class="btn red">${isEdit ? 'Save Team & Logo' : 'Add Team to Library'}</button>
            </div>
          </div>
        </form>
      </section>
    </div>
  `;

  const closeFn = () => modal.innerHTML = '';
  document.getElementById('closeTeamLogoModal').onclick = closeFn;
  document.getElementById('cancelTeamLogoModal').onclick = closeFn;
  document.getElementById('modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop') closeFn(); });

  const refreshPreview = () => {
    const url = document.getElementById('tlUrl').value.trim();
    const name = document.getElementById('tlName').value.trim() || 'FC';
    const abbr = document.getElementById('tlAbbr').value.trim();
    const color = document.getElementById('tlColor').value || '#071d3b';
    const img = document.getElementById('tlPreviewImg');
    if (img) img.src = url ? safeUrl(url, buildTeamCrestSvgDataUrl(name, abbr, color)) : buildTeamCrestSvgDataUrl(name, abbr, color);
  };

  document.getElementById('tlUrl').addEventListener('input', refreshPreview);
  document.getElementById('tlName').addEventListener('input', refreshPreview);
  document.getElementById('tlAbbr').addEventListener('input', refreshPreview);
  document.getElementById('tlColor').addEventListener('input', refreshPreview);

  document.getElementById('tlClearLogoBtn').onclick = () => {
    document.getElementById('tlUrl').value = '';
    const fIn = document.getElementById('tlFile');
    if (fIn) fIn.value = '';
    refreshPreview();
  };

  document.getElementById('tlFile').addEventListener('change', async (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readLogoFileAsDataUrl(file, 256);
      document.getElementById('tlUrl').value = dataUrl;
      refreshPreview();
      toast('Logo image loaded! Click Save to keep it in your library.', 'success');
    } catch (err) {
      toast(err.message || 'Could not process logo image.', 'error');
    }
  });

  document.getElementById('teamLogoForm').onsubmit = (e) => {
    e.preventDefault();
    const contentData = loadPublicContent();
    const logos = Array.isArray(contentData.teamLogos) ? [...contentData.teamLogos] : [...DEFAULT_TEAM_LOGOS];
    const name = document.getElementById('tlName').value.trim();
    const abbr = document.getElementById('tlAbbr').value.trim().toUpperCase();
    const color = document.getElementById('tlColor').value || '#071d3b';
    const rawLogo = document.getElementById('tlUrl').value.trim();
    const logo = rawLogo ? safeUrl(rawLogo, '') : '';
    const aliases = document.getElementById('tlAliases').value.split(',').map(s => s.trim()).filter(Boolean);

    if (!name) return;

    const entry = {
      id: existing?.id || 'team_' + Date.now(),
      name,
      abbr,
      color,
      logo,
      aliases
    };

    const idx = existing ? logos.findIndex(t => t.id === existing.id) : logos.findIndex(t => normalizeTeamKey(t.name) === normalizeTeamKey(name));
    if (idx >= 0) {
      logos[idx] = { ...logos[idx], ...entry, id: logos[idx].id };
    } else {
      logos.push(entry);
    }

    contentData.teamLogos = logos;
    savePublicContent(contentData);
    logActivity('update', `${isEdit ? 'Updated' : 'Added'} team logo in library: ${name}`);
    toast(`Saved ${name} & logo to your Dashboard Library!`, 'success');
    closeFn();
    render();
  };
}

function deleteTeamLogo(teamId) {
  if (teamId === 'team_daystar') {
    toast('Daystar United primary club crest cannot be deleted.', 'error');
    return;
  }
  const content = loadPublicContent();
  const list = content.teamLogos || [...DEFAULT_TEAM_LOGOS];
  const target = list.find(t => t.id === teamId);
  if (!target) return;
  if (confirm(`Remove "${target.name}" from your Team Logos Library?`)) {
    content.teamLogos = list.filter(t => t.id !== teamId);
    savePublicContent(content);
    logActivity('delete', `Removed team logo from library: ${target.name}`);
    toast(`Removed ${target.name} from Team Logos Library.`, 'info');
    render();
  }
}

window.openTeamLogoModal = openTeamLogoModal;
window.deleteTeamLogo = deleteTeamLogo;

function extractIsoDateForInput(f) {
  if (f?.isoDate && /^\d{4}-\d{2}-\d{2}$/.test(f.isoDate)) return f.isoDate;
  const raw = String(f?.date || '').trim();
  const dmy = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  const parsed = Date.parse(raw.split('·')[0].trim());
  if (!isNaN(parsed)) {
    const d = new Date(parsed);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  return new Date().toISOString().slice(0, 10);
}

function extractTimeForInput(f) {
  if (f?.time && /^\d{2}:\d{2}$/.test(f.time)) return f.time;
  const raw = String(f?.date || '');
  const m = raw.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (m) {
    let hh = parseInt(m[1], 10);
    const mm = m[2];
    const ap = (m[3] || '').toUpperCase();
    if (ap === 'PM' && hh < 12) hh += 12;
    if (ap === 'AM' && hh === 12) hh = 0;
    return `${String(hh).padStart(2, '0')}:${mm}`;
  }
  return '16:00';
}

function formatFixtureDisplayDate(isoDate, time24) {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const base = `${parts[2]}/${parts[1]}/${parts[0]}`;
  if (!time24) return base;
  const [hStr, mStr] = time24.split(':');
  const h = parseInt(hStr, 10);
  if (isNaN(h)) return base;
  const ap = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${base} · ${h12}:${mStr || '00'} ${ap}`;
}

function upsertTeamLogoFromMatchForm(contentData, teamName, explicitLogo) {
  const cleanName = String(teamName || '').trim();
  if (!cleanName) return;
  if (!Array.isArray(contentData.teamLogos)) contentData.teamLogos = [...DEFAULT_TEAM_LOGOS];
  const idx = contentData.teamLogos.findIndex(t =>
    normalizeTeamKey(t.name) === normalizeTeamKey(cleanName) ||
    (Array.isArray(t.aliases) && t.aliases.some(a => normalizeTeamKey(a) === normalizeTeamKey(cleanName)))
  );
  if (idx >= 0) {
    if (explicitLogo) contentData.teamLogos[idx].logo = explicitLogo;
  } else {
    const abbr = cleanName.replace(/\b(fc|sc|united|youth|dev|club)\b/gi, '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase().slice(0, 3) || cleanName.slice(0, 2).toUpperCase();
    contentData.teamLogos.push({
      id: 'team_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      name: cleanName,
      abbr,
      color: '#1e293b',
      logo: explicitLogo || '',
      aliases: []
    });
  }
}

// Save Match Center Form
function saveMatchCenterForm() {
  const content = loadPublicContent();
  const badgeEl = document.getElementById('mcBadge');
  const homeTeam = document.getElementById('mcHome').value.trim();
  const awayTeam = document.getElementById('mcAway').value.trim();
  const homeCrest = resolveTeamCrest(homeTeam, content.teamLogos || DEFAULT_TEAM_LOGOS).logo;
  const awayCrestObj = resolveTeamCrest(awayTeam, content.teamLogos || DEFAULT_TEAM_LOGOS);

  content.matchCenter = {
    badge: badgeEl ? badgeEl.value.trim() : 'MATCHDAY 15',
    competition: document.getElementById('mcComp').value.trim(),
    homeTeam,
    homeCrest,
    awayTeam,
    awayCrest: awayCrestObj.logo,
    awayAbbr: document.getElementById('mcAwayAbbr').value.trim().toUpperCase(),
    venue: document.getElementById('mcVenue').value.trim(),
    venueSub: document.getElementById('mcVenueSub').value.trim(),
    dateLabel: document.getElementById('mcDateLabel').value.trim(),
    targetDate: document.getElementById('mcTargetDate').value
  };

  savePublicContent(content);
  logActivity('update', `Updated public featured matchday countdown: vs ${content.matchCenter.awayTeam}`);
  toast('Featured Matchday Countdown & Timer updated on public website!', 'success');
  render();
}

// 1. Fixture Modal (Add or Edit upcoming fixture with Saved Team & Logo Pickers)
function openFixtureModal(fixtureId = null) {
  const content = loadPublicContent();
  const logos = content.teamLogos || DEFAULT_TEAM_LOGOS;
  const f = fixtureId ? (content.fixtures || []).find(x => x.id === fixtureId) : null;
  const isEdit = !!f;
  const defaultIso = extractIsoDateForInput(f);
  const defaultTime = extractTimeForInput(f);
  const homeName = f?.homeTeam || 'DAYSTAR UNITED';
  const awayName = f?.awayTeam || '';
  const homeCrest = resolveTeamCrest(homeName, logos, f?.homeLogo);
  const awayCrest = resolveTeamCrest(awayName || 'Opponent', logos, f?.awayLogo);

  const modal = document.getElementById('modalRoot');
  modal.innerHTML = `
    <div class="modal-backdrop" id="modalBackdrop">
      <section class="modal" style="max-width:640px">
        <div class="modal-head">
          <h3>${isEdit ? '✏️ Edit Upcoming Fixture' : '📅 Schedule New Upcoming Fixture'}</h3>
          <button class="btn light" type="button" id="closeFixtureModal">✕ Close</button>
        </div>
        <form id="fixtureModalForm">
          <div class="notice" style="margin-bottom:14px">
            <b>Choose Teams &amp; Logos:</b> Pick any saved club from your Team Logos Library, or type a new opponent name and upload its logo right here.
          </div>
          <div class="form-grid" style="grid-template-columns:1fr 1fr;gap:12px">
            <div class="field">
              <label>Match Date *</label>
              <input type="date" id="fixIsoDate" value="${esc(defaultIso)}" required>
            </div>
            <div class="field">
              <label>Kickoff Time (24h) *</label>
              <input type="time" id="fixTime" value="${esc(defaultTime)}" required>
            </div>
            <div class="field">
              <label>Squad / Team Category *</label>
              <select id="fixTeamGroup">
                <option value="men" ${(f?.teamGroup || 'men') === 'men' ? 'selected' : ''}>Men (Senior First Team)</option>
                <option value="women" ${f?.teamGroup === 'women' ? 'selected' : ''}>Women</option>
                <option value="academy" ${f?.teamGroup === 'academy' ? 'selected' : ''}>Academy</option>
              </select>
            </div>
            <div class="field">
              <label>Competition Name *</label>
              <input type="text" id="fixComp" value="${esc(f?.comp || 'ADFA Arua City Zone 5th Division')}" required>
            </div>

            <!-- Home Team + Logo Picker -->
            <div class="field" style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0">
              <label>Home Team *</label>
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
                <img id="fixHomePreview" src="${esc(homeCrest.logo)}" alt="Home logo" style="width:38px;height:38px;object-fit:contain;border-radius:6px;background:#fff;border:1px solid #cbd5e1;padding:2px">
                <select id="fixHomeSelect" style="flex:1">
                  <option value="">Choose saved team…</option>
                  ${logos.map(t => `<option value="${esc(t.name)}" ${normalizeTeamKey(t.name) === normalizeTeamKey(homeName) ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
                </select>
              </div>
              <input type="text" id="fixHome" value="${esc(homeName)}" required placeholder="Home team name">
              <div style="display:flex;gap:6px;align-items:center;margin-top:6px">
                <input type="text" id="fixHomeLogo" value="${esc(f?.homeLogo || '')}" placeholder="Optional custom logo URL" style="flex:1;font-size:11px">
                <label class="btn light small" style="margin:0;cursor:pointer;padding:5px 8px;font-size:10.5px" title="Upload custom logo">
                  📁<input type="file" id="fixHomeLogoFile" accept="image/*" hidden>
                </label>
              </div>
            </div>

            <!-- Away Team + Logo Picker -->
            <div class="field" style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0">
              <label>Away Team *</label>
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
                <img id="fixAwayPreview" src="${esc(awayCrest.logo)}" alt="Away logo" style="width:38px;height:38px;object-fit:contain;border-radius:6px;background:#fff;border:1px solid #cbd5e1;padding:2px">
                <select id="fixAwaySelect" style="flex:1">
                  <option value="">Choose saved team…</option>
                  ${logos.map(t => `<option value="${esc(t.name)}" ${normalizeTeamKey(t.name) === normalizeTeamKey(awayName) ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
                </select>
              </div>
              <input type="text" id="fixAway" value="${esc(awayName)}" required placeholder="Away team name">
              <div style="display:flex;gap:6px;align-items:center;margin-top:6px">
                <input type="text" id="fixAwayLogo" value="${esc(f?.awayLogo || '')}" placeholder="Optional custom logo URL" style="flex:1;font-size:11px">
                <label class="btn light small" style="margin:0;cursor:pointer;padding:5px 8px;font-size:10.5px" title="Upload custom logo">
                  📁<input type="file" id="fixAwayLogoFile" accept="image/*" hidden>
                </label>
              </div>
            </div>

            <div class="field full">
              <label>Venue (Stadium / Pitch &amp; Home/Away tag) *</label>
              <input type="text" id="fixVenue" value="${esc(f?.venue || 'ALUA P/S (Home)')}" required>
            </div>
            <div class="field full">
              <label>Matchday / Ticket Info Tooltip (Optional — shows on (i) button)</label>
              <input type="text" id="fixInfoNote" value="${esc(f?.infoNote || '')}" placeholder="e.g. Free community admission at Alua P/S · Gates open at 2:30 PM EAT">
            </div>
            <div class="field full">
              <label style="display:flex;align-items:center;gap:8px;font-weight:600;cursor:pointer">
                <input type="checkbox" id="fixSaveLogosToLib" checked> Save any new team names / uploaded logos into my Team Logos Library
              </label>
            </div>
          </div>
          <div style="margin-top:16px;display:flex;justify-content:flex-end;gap:8px">
            <button type="button" class="btn light" id="cancelFixtureModal">Cancel</button>
            <button type="submit" class="btn red">${isEdit ? 'Save Changes' : 'Add to Public Fixtures'}</button>
          </div>
        </form>
      </section>
    </div>
  `;

  const closeFn = () => modal.innerHTML = '';
  document.getElementById('closeFixtureModal').onclick = closeFn;
  document.getElementById('cancelFixtureModal').onclick = closeFn;
  document.getElementById('modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop') closeFn(); });

  const bindTeamSide = (selId, txtId, urlId, fileId, previewId) => {
    const sel = document.getElementById(selId);
    const txt = document.getElementById(txtId);
    const urlIn = document.getElementById(urlId);
    const fileIn = document.getElementById(fileId);
    const img = document.getElementById(previewId);

    const updatePreview = () => {
      const latestLogos = loadPublicContent().teamLogos || DEFAULT_TEAM_LOGOS;
      const c = resolveTeamCrest(txt.value.trim() || 'FC', latestLogos, urlIn.value.trim());
      if (img) img.src = c.logo;
    };

    sel.onchange = () => {
      if (!sel.value) return;
      txt.value = sel.value;
      urlIn.value = '';
      updatePreview();
    };
    txt.addEventListener('input', updatePreview);
    urlIn.addEventListener('input', updatePreview);
    fileIn.addEventListener('change', async (ev) => {
      const file = ev.target.files?.[0];
      if (!file) return;
      try {
        urlIn.value = await readLogoFileAsDataUrl(file, 256);
        updatePreview();
      } catch (err) {
        toast(err.message || 'Could not load logo.', 'error');
      }
    });
  };

  bindTeamSide('fixHomeSelect', 'fixHome', 'fixHomeLogo', 'fixHomeLogoFile', 'fixHomePreview');
  bindTeamSide('fixAwaySelect', 'fixAway', 'fixAwayLogo', 'fixAwayLogoFile', 'fixAwayPreview');

  document.getElementById('fixtureModalForm').onsubmit = (e) => {
    e.preventDefault();
    const contentData = loadPublicContent();
    if (!contentData.fixtures) contentData.fixtures = [];

    const isoDate = document.getElementById('fixIsoDate').value;
    const time = document.getElementById('fixTime').value || '16:00';
    const homeTeam = document.getElementById('fixHome').value.trim();
    const awayTeam = document.getElementById('fixAway').value.trim();
    const homeLogoRaw = document.getElementById('fixHomeLogo').value.trim();
    const awayLogoRaw = document.getElementById('fixAwayLogo').value.trim();
    const homeLogo = homeLogoRaw ? safeUrl(homeLogoRaw, '') : '';
    const awayLogo = awayLogoRaw ? safeUrl(awayLogoRaw, '') : '';

    if (document.getElementById('fixSaveLogosToLib')?.checked) {
      upsertTeamLogoFromMatchForm(contentData, homeTeam, homeLogo);
      upsertTeamLogoFromMatchForm(contentData, awayTeam, awayLogo);
    }

    const fixObj = {
      id: f?.id || 'fix_' + Date.now(),
      teamGroup: document.getElementById('fixTeamGroup').value || 'men',
      isoDate,
      time,
      date: formatFixtureDisplayDate(isoDate, time),
      comp: document.getElementById('fixComp').value.trim(),
      homeTeam,
      awayTeam,
      homeLogo,
      awayLogo,
      venue: document.getElementById('fixVenue').value.trim(),
      infoNote: document.getElementById('fixInfoNote').value.trim(),
      status: 'Upcoming'
    };

    if (isEdit) {
      const idx = contentData.fixtures.findIndex(x => x.id === f.id);
      if (idx !== -1) contentData.fixtures[idx] = fixObj;
      if (f.status === 'Played') {
        syncFixtureDeltaToStandings(contentData, f, null);
      }
      logActivity('update', `Updated fixture: ${fixObj.homeTeam} vs ${fixObj.awayTeam}`);
      toast('Fixture updated & synced across all sections!', 'success');
    } else {
      contentData.fixtures.unshift(fixObj);
      logActivity('create', `Scheduled new upcoming fixture: ${fixObj.homeTeam} vs ${fixObj.awayTeam}`);
      toast('New fixture added & synced across Match Center & Portal!', 'success');
    }

    syncAllFixtureSectionsAndStandings(contentData, { recalculateStandings: false, syncPortalMatches: true });
    savePublicContent(contentData);
    closeFn();
    render();
  };
}

// 2. Result Modal (Add or Edit match result scorecard with Saved Team & Logo Pickers)
function openResultModal(resultId = null) {
  const content = loadPublicContent();
  const logos = content.teamLogos || DEFAULT_TEAM_LOGOS;
  const f = resultId ? (content.fixtures || []).find(x => x.id === resultId) : null;
  const isEdit = !!f;
  const defaultIso = extractIsoDateForInput(f);
  const homeName = f?.homeTeam || 'DAYSTAR UNITED';
  const awayName = f?.awayTeam || '';
  const homeCrest = resolveTeamCrest(homeName, logos, f?.homeLogo);
  const awayCrest = resolveTeamCrest(awayName || 'Opponent', logos, f?.awayLogo);

  const modal = document.getElementById('modalRoot');
  modal.innerHTML = `
    <div class="modal-backdrop" id="modalBackdrop">
      <section class="modal" style="max-width:640px">
        <div class="modal-head">
          <h3>${isEdit ? '✏️ Edit Match Result & Scorecard' : '🏁 Publish New Match Result & Scorecard'}</h3>
          <button class="btn light" type="button" id="closeResultModal">✕ Close</button>
        </div>
        <form id="resultModalForm">
          <div class="notice" style="margin-bottom:14px">
            <b>Public Results & Scorecards:</b> Results saved here appear under Results &amp; Month cards on <a href="fixtures.html" target="_blank" style="color:var(--navy);font-weight:700">fixtures.html</a> and the homepage sidebar.
          </div>
          <div class="form-grid" style="grid-template-columns:1fr 1fr;gap:12px">
            <div class="field">
              <label>Match Date *</label>
              <input type="date" id="resIsoDate" value="${esc(defaultIso)}" required>
            </div>
            <div class="field">
              <label>Squad / Team Category *</label>
              <select id="resTeamGroup">
                <option value="men" ${(f?.teamGroup || 'men') === 'men' ? 'selected' : ''}>Men (Senior First Team)</option>
                <option value="women" ${f?.teamGroup === 'women' ? 'selected' : ''}>Women</option>
                <option value="academy" ${f?.teamGroup === 'academy' ? 'selected' : ''}>Academy</option>
              </select>
            </div>
            <div class="field full">
              <label>Competition *</label>
              <input type="text" id="resComp" value="${esc(f?.comp || 'ADFA Arua City Zone 5th Division')}" required>
            </div>

            <!-- Home Team + Logo Picker -->
            <div class="field" style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0">
              <label>Home Team *</label>
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
                <img id="resHomePreview" src="${esc(homeCrest.logo)}" alt="Home logo" style="width:38px;height:38px;object-fit:contain;border-radius:6px;background:#fff;border:1px solid #cbd5e1;padding:2px">
                <select id="resHomeSelect" style="flex:1">
                  <option value="">Choose saved team…</option>
                  ${logos.map(t => `<option value="${esc(t.name)}" ${normalizeTeamKey(t.name) === normalizeTeamKey(homeName) ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
                </select>
              </div>
              <input type="text" id="resHome" value="${esc(homeName)}" required>
              <div style="display:flex;gap:6px;align-items:center;margin-top:6px">
                <input type="text" id="resHomeLogo" value="${esc(f?.homeLogo || '')}" placeholder="Optional custom logo URL" style="flex:1;font-size:11px">
                <label class="btn light small" style="margin:0;cursor:pointer;padding:5px 8px;font-size:10.5px" title="Upload custom logo">
                  📁<input type="file" id="resHomeLogoFile" accept="image/*" hidden>
                </label>
              </div>
            </div>

            <!-- Away Team + Logo Picker -->
            <div class="field" style="background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #e2e8f0">
              <label>Away Team *</label>
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
                <img id="resAwayPreview" src="${esc(awayCrest.logo)}" alt="Away logo" style="width:38px;height:38px;object-fit:contain;border-radius:6px;background:#fff;border:1px solid #cbd5e1;padding:2px">
                <select id="resAwaySelect" style="flex:1">
                  <option value="">Choose saved team…</option>
                  ${logos.map(t => `<option value="${esc(t.name)}" ${normalizeTeamKey(t.name) === normalizeTeamKey(awayName) ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
                </select>
              </div>
              <input type="text" id="resAway" value="${esc(awayName)}" required placeholder="e.g. Nebbi Central FC">
              <div style="display:flex;gap:6px;align-items:center;margin-top:6px">
                <input type="text" id="resAwayLogo" value="${esc(f?.awayLogo || '')}" placeholder="Optional custom logo URL" style="flex:1;font-size:11px">
                <label class="btn light small" style="margin:0;cursor:pointer;padding:5px 8px;font-size:10.5px" title="Upload custom logo">
                  📁<input type="file" id="resAwayLogoFile" accept="image/*" hidden>
                </label>
              </div>
            </div>

            <div class="field">
              <label>Final Score (e.g. 2 - 1) *</label>
              <input type="text" id="resScore" value="${esc(f?.score || '2 - 1')}" required placeholder="e.g. 2 - 1">
            </div>
            <div class="field">
              <label>Match Venue *</label>
              <input type="text" id="resVenue" value="${esc(f?.venue || 'Alua Primary School Playground')}" required>
            </div>
            <div class="field full">
              <label>Goalscorers Commentary *</label>
              <input type="text" id="resScorers" value="${esc(f?.scorers || '')}" placeholder="e.g. D. Aliga 74', E. Drani 88' (Daystar) | O. Patrick 31' (Nebbi)">
            </div>
            <div class="field full">
              <label style="display:flex;align-items:center;gap:8px;font-weight:600;cursor:pointer">
                <input type="checkbox" id="resSaveLogosToLib" checked> Save any new team names / uploaded logos into my Team Logos Library
              </label>
            </div>
          </div>
          <div style="margin-top:16px;display:flex;justify-content:flex-end;gap:8px">
            <button type="button" class="btn light" id="cancelResultModal">Cancel</button>
            <button type="submit" class="btn red">${isEdit ? 'Save Result' : 'Publish Result to Public Site'}</button>
          </div>
        </form>
      </section>
    </div>
  `;

  const closeFn = () => modal.innerHTML = '';
  document.getElementById('closeResultModal').onclick = closeFn;
  document.getElementById('cancelResultModal').onclick = closeFn;
  document.getElementById('modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop') closeFn(); });

  const bindResSide = (selId, txtId, urlId, fileId, previewId) => {
    const sel = document.getElementById(selId);
    const txt = document.getElementById(txtId);
    const urlIn = document.getElementById(urlId);
    const fileIn = document.getElementById(fileId);
    const img = document.getElementById(previewId);

    const updatePreview = () => {
      const latestLogos = loadPublicContent().teamLogos || DEFAULT_TEAM_LOGOS;
      const c = resolveTeamCrest(txt.value.trim() || 'FC', latestLogos, urlIn.value.trim());
      if (img) img.src = c.logo;
    };
    sel.onchange = () => {
      if (!sel.value) return;
      txt.value = sel.value;
      urlIn.value = '';
      updatePreview();
    };
    txt.addEventListener('input', updatePreview);
    urlIn.addEventListener('input', updatePreview);
    fileIn.addEventListener('change', async (ev) => {
      const file = ev.target.files?.[0];
      if (!file) return;
      try {
        urlIn.value = await readLogoFileAsDataUrl(file, 256);
        updatePreview();
      } catch (err) {
        toast(err.message || 'Could not load logo.', 'error');
      }
    });
  };

  bindResSide('resHomeSelect', 'resHome', 'resHomeLogo', 'resHomeLogoFile', 'resHomePreview');
  bindResSide('resAwaySelect', 'resAway', 'resAwayLogo', 'resAwayLogoFile', 'resAwayPreview');

  document.getElementById('resultModalForm').onsubmit = (e) => {
    e.preventDefault();
    const contentData = loadPublicContent();
    if (!contentData.fixtures) contentData.fixtures = [];

    const isoDate = document.getElementById('resIsoDate').value;
    const homeTeam = document.getElementById('resHome').value.trim();
    const awayTeam = document.getElementById('resAway').value.trim();
    const homeLogoRaw = document.getElementById('resHomeLogo').value.trim();
    const awayLogoRaw = document.getElementById('resAwayLogo').value.trim();
    const homeLogo = homeLogoRaw ? safeUrl(homeLogoRaw, '') : '';
    const awayLogo = awayLogoRaw ? safeUrl(awayLogoRaw, '') : '';

    if (document.getElementById('resSaveLogosToLib')?.checked) {
      upsertTeamLogoFromMatchForm(contentData, homeTeam, homeLogo);
      upsertTeamLogoFromMatchForm(contentData, awayTeam, awayLogo);
    }

    const resObj = {
      id: f?.id || 'res_' + Date.now(),
      teamGroup: document.getElementById('resTeamGroup').value || 'men',
      isoDate,
      time: f?.time || '16:00',
      date: formatFixtureDisplayDate(isoDate, ''),
      comp: document.getElementById('resComp').value.trim(),
      homeTeam,
      awayTeam,
      homeLogo,
      awayLogo,
      score: document.getElementById('resScore').value.trim(),
      venue: document.getElementById('resVenue').value.trim(),
      scorers: document.getElementById('resScorers').value.trim(),
      status: 'Played'
    };

    const prevFixture = isEdit ? { ...f } : null;
    if (isEdit) {
      const idx = contentData.fixtures.findIndex(x => x.id === f.id);
      if (idx !== -1) contentData.fixtures[idx] = resObj;
      logActivity('update', `Updated match result: ${resObj.homeTeam} ${resObj.score} ${resObj.awayTeam}`);
      toast('Match result updated & League Table auto-updated!', 'success');
    } else {
      contentData.fixtures.unshift(resObj);
      logActivity('create', `Published match result: ${resObj.homeTeam} ${resObj.score} ${resObj.awayTeam}`);
      toast('Match scorecard published & League Table auto-updated!', 'success');
    }

    syncFixtureDeltaToStandings(contentData, prevFixture, resObj);
    syncAllFixtureSectionsAndStandings(contentData, { recalculateStandings: false, syncPortalMatches: true });

    savePublicContent(contentData);
    closeFn();
    render();
  };
}

// 3. Mark Fixture as Played / Enter Score
function markFixtureAsPlayed(fixtureId) {
  openResultModal(fixtureId);
}

// 4. Delete Fixture / Result
function deleteFixture(fixtureId) {
  const content = loadPublicContent();
  const f = (content.fixtures || []).find(x => x.id === fixtureId);
  if (!f) return;

  if (confirm(`Are you sure you want to delete this match record:\n"${f.homeTeam} vs ${f.awayTeam}" (${f.date})?`)) {
    if (f.status === 'Played') {
      syncFixtureDeltaToStandings(content, f, null);
    }
    content.fixtures = content.fixtures.filter(x => x.id !== fixtureId);
    db.matches = (db.matches || []).filter(m => m.publicFixtureId !== fixtureId);
    saveDB();
    syncAllFixtureSectionsAndStandings(content, { recalculateStandings: false, syncPortalMatches: true });
    savePublicContent(content);
    logActivity('delete', `Deleted match record: ${f.homeTeam} vs ${f.awayTeam}`);
    toast('Match record deleted & fixtures/standings auto-synced.', 'info');
    render();
  }
}

/* ==========================================================================
   AUTO-SYNC FIXTURES, STANDINGS RECALCULATION & PDF FIXTURES IMPORTER
   ========================================================================== */

function parseMatchScorePair(scoreStr) {
  const m = String(scoreStr || '').match(/(\d+)\s*[-:]\s*(\d+)/);
  if (!m) return null;
  return { hg: Number(m[1]), ag: Number(m[2]) };
}

function canonicalStandingClubKey(name) {
  const cleaned = String(name || '')
    .replace(/⭐/g, '')
    .replace(/\bfc\b|\bsc\b|\bunited\b/gi, m => (m.toLowerCase() === 'united' ? 'united' : ''))
    .trim();
  const k = normalizeTeamKey(cleaned);
  if (k.includes('daystar')) return 'daystar united';
  if (k.includes('arua hill')) return 'arua hill youth';
  if (k.includes('paidha black angels')) return 'paidha black angels';
  if (k.includes('nebbi central')) return 'nebbi central';
  if (k.includes('onduparaka')) return 'onduparaka junior';
  return normalizeTeamKey(String(name || '').replace(/⭐/g, ''));
}

function displayStandingClubName(rawName) {
  const clean = String(rawName || '').replace(/⭐/g, '').trim();
  if (/daystar/i.test(clean)) return '⭐ Daystar United FC';
  return clean;
}

function isCompetitiveStandingFixture(f) {
  if (!f || f.status !== 'Played') return false;
  if (!parseMatchScorePair(f.score)) return false;
  if (/friendly/i.test(String(f.comp || ''))) return false;
  return true;
}

function sortAndRankStandings(rows) {
  const list = (Array.isArray(rows) ? rows : []).map(r => {
    const gf = num(r.gf);
    const ga = num(r.ga);
    const gdNum = gf - ga;
    const isDaystar = /daystar/i.test(String(r.name || ''));
    return {
      ...r,
      name: isDaystar ? '⭐ Daystar United FC' : String(r.name || '').trim(),
      played: Math.max(0, num(r.played)),
      won: Math.max(0, num(r.won)),
      drawn: Math.max(0, num(r.drawn)),
      lost: Math.max(0, num(r.lost)),
      gf: Math.max(0, gf),
      ga: Math.max(0, ga),
      gd: gdNum > 0 ? `+${gdNum}` : String(gdNum),
      pts: Math.max(0, num(r.won) * 3 + num(r.drawn)),
      isHighlight: r.isHighlight || isDaystar,
      form: Array.isArray(r.form) && r.form.length ? r.form.slice(-5) : []
    };
  });
  list.sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    const gdA = parseInt(a.gd, 10) || 0;
    const gdB = parseInt(b.gd, 10) || 0;
    if (gdB !== gdA) return gdB - gdA;
    if (b.gf !== a.gf) return b.gf - a.gf;
    return String(a.name).localeCompare(String(b.name));
  });
  return list.map((r, i) => ({ ...r, pos: i + 1 }));
}

function applyTeamResultDelta(standings, teamName, gfVal, gaVal, sign = 1) {
  if (!teamName || !Array.isArray(standings)) return;
  const key = canonicalStandingClubKey(teamName);
  let row = standings.find(r => canonicalStandingClubKey(r.name) === key);
  if (!row && sign > 0) {
    row = {
      pos: standings.length + 1,
      name: displayStandingClubName(teamName),
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      gf: 0,
      ga: 0,
      gd: '0',
      pts: 0,
      isHighlight: /daystar/i.test(teamName),
      form: []
    };
    standings.push(row);
  }
  if (!row) return;

  row.played = Math.max(0, num(row.played) + sign);
  const outcome = gfVal > gaVal ? 'w' : gfVal === gaVal ? 'd' : 'l';
  if (outcome === 'w') row.won = Math.max(0, num(row.won) + sign);
  else if (outcome === 'd') row.drawn = Math.max(0, num(row.drawn) + sign);
  else row.lost = Math.max(0, num(row.lost) + sign);

  row.gf = Math.max(0, num(row.gf) + sign * gfVal);
  row.ga = Math.max(0, num(row.ga) + sign * gaVal);
  const gdNum = row.gf - row.ga;
  row.gd = gdNum > 0 ? `+${gdNum}` : String(gdNum);
  row.pts = row.won * 3 + row.drawn;

  if (!Array.isArray(row.form)) row.form = [];
  if (sign > 0) {
    row.form = [...row.form, outcome].slice(-5);
  } else if (row.form.length && row.form[row.form.length - 1] === outcome) {
    row.form = row.form.slice(0, -1);
  }
}

function syncFixtureDeltaToStandings(contentData, prevFixture, nextFixture) {
  if (!contentData) return;
  const list = Array.isArray(contentData.standings) ? contentData.standings.map(r => ({ ...r, form: [...(r.form || [])] })) : [];

  if (prevFixture && isCompetitiveStandingFixture(prevFixture)) {
    const prevScore = parseMatchScorePair(prevFixture.score);
    if (prevScore) {
      applyTeamResultDelta(list, prevFixture.homeTeam, prevScore.hg, prevScore.ag, -1);
      applyTeamResultDelta(list, prevFixture.awayTeam, prevScore.ag, prevScore.hg, -1);
    }
  }
  if (nextFixture && isCompetitiveStandingFixture(nextFixture)) {
    const nextScore = parseMatchScorePair(nextFixture.score);
    if (nextScore) {
      applyTeamResultDelta(list, nextFixture.homeTeam, nextScore.hg, nextScore.ag, 1);
      applyTeamResultDelta(list, nextFixture.awayTeam, nextScore.ag, nextScore.hg, 1);
    }
  }
  contentData.standings = sortAndRankStandings(list);
}

function recalculateStandingsFromPlayedMatches(fixtures = [], existingStandings = [], includeTeamRoster = true) {
  const playedList = (Array.isArray(fixtures) ? fixtures : [])
    .filter(f => f && f.status === 'Played' && parseMatchScorePair(f.score))
    .sort((a, b) => (extractIsoDateForInput(a) || '').localeCompare(extractIsoDateForInput(b) || ''));

  const competitive = playedList.filter(f => !/friendly/i.test(String(f.comp || '')));
  const sourceMatches = competitive.length ? competitive : playedList;

  const map = new Map();
  if (includeTeamRoster && Array.isArray(existingStandings)) {
    existingStandings.forEach(s => {
      const k = canonicalStandingClubKey(s.name);
      if (!k) return;
      map.set(k, {
        pos: 0,
        name: displayStandingClubName(s.name),
        played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: '0', pts: 0,
        isHighlight: /daystar/i.test(s.name) || !!s.isHighlight,
        form: []
      });
    });
  }

  const ensureTeam = (teamName) => {
    const k = canonicalStandingClubKey(teamName);
    if (!map.has(k)) {
      map.set(k, {
        pos: 0,
        name: displayStandingClubName(teamName),
        played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: '0', pts: 0,
        isHighlight: /daystar/i.test(teamName),
        form: []
      });
    }
    return map.get(k);
  };

  sourceMatches.forEach(m => {
    const sc = parseMatchScorePair(m.score);
    if (!sc) return;
    const h = ensureTeam(m.homeTeam);
    const a = ensureTeam(m.awayTeam);
    h.played += 1; a.played += 1;
    h.gf += sc.hg; h.ga += sc.ag;
    a.gf += sc.ag; a.ga += sc.hg;
    if (sc.hg > sc.ag) {
      h.won += 1; a.lost += 1;
      h.form.push('w'); a.form.push('l');
    } else if (sc.hg === sc.ag) {
      h.drawn += 1; a.drawn += 1;
      h.form.push('d'); a.form.push('d');
    } else {
      a.won += 1; h.lost += 1;
      a.form.push('w'); h.form.push('l');
    }
  });

  return sortAndRankStandings(Array.from(map.values()));
}

function syncAllFixtureSectionsAndStandings(contentData, opts = {}) {
  if (!contentData) return contentData;
  const fixtures = Array.isArray(contentData.fixtures) ? contentData.fixtures : [];
  const logos = contentData.teamLogos || DEFAULT_TEAM_LOGOS;

  // 1. Auto-update Homepage & Fixtures Matchday Countdown (earliest Upcoming Daystar fixture)
  const upcomingDaystar = fixtures
    .filter(f => f.status !== 'Played' && (/daystar/i.test(f.homeTeam || '') || /daystar/i.test(f.awayTeam || '')))
    .sort((a, b) => {
      const da = extractIsoDateForInput(a) || '9999-12-31';
      const dbStr = extractIsoDateForInput(b) || '9999-12-31';
      return da.localeCompare(dbStr);
    });

  if (upcomingDaystar.length) {
    const next = upcomingDaystar[0];
    const iso = extractIsoDateForInput(next) || '2026-12-08';
    const time = next.time || '16:00';
    const awayCrestObj = resolveTeamCrest(next.awayTeam, logos, next.awayLogo);
    const homeCrestObj = resolveTeamCrest(next.homeTeam, logos, next.homeLogo);
    const dt = new Date(`${iso}T${time}:00`);
    const dateLabel = isNaN(dt.getTime())
      ? (next.date || `${iso} · ${time}`)
      : dt.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' }) + ' · ' + dt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }) + ' EAT';
    contentData.matchCenter = {
      ...(contentData.matchCenter || {}),
      competition: next.comp || 'ADFA 5th Division · Matchday',
      homeTeam: next.homeTeam,
      homeCrest: homeCrestObj.logo,
      awayTeam: next.awayTeam,
      awayLogo: awayCrestObj.logo,
      awayAbbr: awayCrestObj.abbr || String(next.awayTeam || 'OPP').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase(),
      venue: next.venue || 'Alua Primary School Playground',
      venueSub: contentData.matchCenter?.venueSub || 'Oluko Subcounty, Ayivu East, Arua City',
      dateLabel,
      targetDate: `${iso}T${time}:00`
    };
  }

  // 2. Auto-update Homepage Latest Result Banner (latest Played Daystar fixture)
  const playedDaystar = fixtures
    .filter(f => f.status === 'Played' && parseMatchScorePair(f.score) && (/daystar/i.test(f.homeTeam || '') || /daystar/i.test(f.awayTeam || '')))
    .sort((a, b) => {
      const da = extractIsoDateForInput(a) || '';
      const dbStr = extractIsoDateForInput(b) || '';
      return dbStr.localeCompare(da);
    });

  if (playedDaystar.length) {
    const latest = playedDaystar[0];
    const sc = parseMatchScorePair(latest.score);
    if (sc) {
      contentData.latestResult = {
        homeTeam: latest.homeTeam,
        homeScore: String(sc.hg),
        awayTeam: latest.awayTeam,
        awayScore: String(sc.ag),
        scorers: latest.scorers || 'Match concluded'
      };
    }
  }

  // 3. Optionally recalculate full standings from played matches
  if (opts.recalculateStandings) {
    contentData.standings = recalculateStandingsFromPlayedMatches(fixtures, contentData.standings || [], true);
  } else if (Array.isArray(contentData.standings)) {
    contentData.standings = sortAndRankStandings(contentData.standings);
  }

  // 4. Sync Daystar fixtures into Portal Management db.matches
  if (opts.syncPortalMatches !== false && typeof db !== 'undefined' && Array.isArray(db.matches)) {
    const daystarFixtures = fixtures.filter(f => /daystar/i.test(f.homeTeam || '') || /daystar/i.test(f.awayTeam || ''));
    daystarFixtures.forEach(f => {
      const isHome = /daystar/i.test(f.homeTeam || '');
      const opp = isHome ? f.awayTeam : f.homeTeam;
      const iso = extractIsoDateForInput(f) || new Date().toISOString().slice(0, 10);
      const sc = parseMatchScorePair(f.score);
      const dGoals = sc ? String(isHome ? sc.hg : sc.ag) : '';
      const oGoals = sc ? String(isHome ? sc.ag : sc.hg) : '';
      const mappedStatus = f.status === 'Played' ? 'Played' : 'Scheduled';

      const existing = db.matches.find(m =>
        m.publicFixtureId === f.id ||
        (m.date === iso && normalizeTeamKey(m.opponent) === normalizeTeamKey(opp))
      );
      const portalObj = {
        ...(existing || { id: id() }),
        publicFixtureId: f.id,
        date: iso,
        competition: f.comp || 'ADFA 5th Division',
        opponent: opp || 'TBA',
        venue: f.venue || (isHome ? 'Alua P/S (Home)' : 'Away'),
        homeAway: isHome ? 'Home' : 'Away',
        daystarGoals: dGoals,
        opponentGoals: oGoals,
        scorers: f.scorers || '',
        status: mappedStatus
      };
      if (existing) Object.assign(existing, portalObj);
      else db.matches.push(portalObj);
    });
    saveDB();
  }

  return contentData;
}

function syncPortalMatchesToPublicContent(recalcStandings = true) {
  const contentData = loadPublicContent();
  if (!Array.isArray(contentData.fixtures)) contentData.fixtures = [];
  const portalMatches = Array.isArray(db.matches) ? db.matches : [];

  portalMatches.forEach(m => {
    const isHome = m.homeAway !== 'Away';
    const homeTeam = isHome ? (db.profile?.shortName || 'DAYSTAR UNITED') : m.opponent;
    const awayTeam = isHome ? m.opponent : (db.profile?.shortName || 'DAYSTAR UNITED');
    const isPlayed = m.status === 'Played' && m.daystarGoals !== '' && m.opponentGoals !== '';
    const dGoals = isHome ? m.daystarGoals : m.opponentGoals;
    const oGoals = isHome ? m.opponentGoals : m.daystarGoals;

    let idx = contentData.fixtures.findIndex(f =>
      f.id === m.publicFixtureId ||
      (extractIsoDateForInput(f) === m.date &&
       normalizeTeamKey(isHome ? f.awayTeam : f.homeTeam) === normalizeTeamKey(m.opponent))
    );

    const prev = idx >= 0 ? { ...contentData.fixtures[idx] } : null;
    const fixObj = {
      ...(prev || {}),
      id: prev?.id || m.publicFixtureId || ('fix_pm_' + m.id),
      teamGroup: prev?.teamGroup || 'men',
      isoDate: m.date,
      time: prev?.time || '16:00',
      date: isPlayed ? formatFixtureDisplayDate(m.date, '') : formatFixtureDisplayDate(m.date, prev?.time || '16:00'),
      comp: m.competition || prev?.comp || 'League Match',
      homeTeam,
      awayTeam,
      venue: m.venue || (isHome ? 'ALUA P/S (Home)' : 'Away'),
      score: isPlayed ? `${dGoals} - ${oGoals}` : '',
      scorers: m.scorers || '',
      status: isPlayed ? 'Played' : 'Upcoming'
    };
    m.publicFixtureId = fixObj.id;

    if (idx >= 0) contentData.fixtures[idx] = fixObj;
    else contentData.fixtures.unshift(fixObj);

    if (recalcStandings) {
      syncFixtureDeltaToStandings(contentData, prev, fixObj);
    }
  });

  // Remove public fixtures that originated from portal matches if deleted in portal
  const activePortalIds = new Set(portalMatches.map(m => m.publicFixtureId).filter(Boolean));
  const beforeLen = contentData.fixtures.length;
  contentData.fixtures = contentData.fixtures.filter(f => {
    if (!String(f.id || '').startsWith('fix_pm_')) return true;
    const keep = activePortalIds.has(f.id);
    if (!keep && recalcStandings && f.status === 'Played') {
      syncFixtureDeltaToStandings(contentData, f, null);
    }
    return keep;
  });

  if (beforeLen !== contentData.fixtures.length || portalMatches.length) {
    syncAllFixtureSectionsAndStandings(contentData, { recalculateStandings: false, syncPortalMatches: false });
    savePublicContent(contentData);
    saveDB();
  }
}

async function loadPdfJsForReader() {
  if (window.pdfjsLib) return window.pdfjsLib;
  if (!navigator.onLine) return null;
  return new Promise(resolve => {
    const timer = setTimeout(() => resolve(null), 5000);
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.onload = () => {
      clearTimeout(timer);
      try {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        }
        resolve(window.pdfjsLib || null);
      } catch (e) {
        resolve(null);
      }
    };
    script.onerror = () => { clearTimeout(timer); resolve(null); };
    document.head.appendChild(script);
  });
}

function unescapePdfString(str) {
  return String(str || '')
    .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)))
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\\\/g, '\\');
}

function extractLinesFromPdfOperators(opText) {
  const lines = [];
  let curLine = '';
  const blocks = opText.match(/BT[\s\S]*?ET/g) || [opText];
  blocks.forEach(block => {
    const tokens = block.match(/\[[^\]]*\]\s*TJ|\((?:\\.|[^\\)])*\)\s*(?:Tj|'|\")|[\d.-]+\s+[\d.-]+\s+T[dDm]|T\*/g) || [];
    tokens.forEach(tok => {
      if (/T[dD*m]$/.test(tok)) {
        if (curLine.trim()) {
          lines.push(curLine.replace(/\s+/g, ' ').trim());
          curLine = '';
        }
      } else if (/TJ$/.test(tok)) {
        const parts = tok.match(/\((?:\\.|[^\\)])*\)/g) || [];
        curLine += parts.map(p => unescapePdfString(p.slice(1, -1))).join('');
        curLine += ' ';
      } else {
        const m = tok.match(/\(((?:\\.|[^\\)])*)\)/);
        if (m) curLine += unescapePdfString(m[1]) + ' ';
      }
    });
    if (curLine.trim()) {
      lines.push(curLine.replace(/\s+/g, ' ').trim());
      curLine = '';
    }
  });
  return lines.join('\n');
}

async function extractTextFromPdfFile(file) {
  if (!file) return '';
  if (!/\.pdf$/i.test(file.name || '') && file.type !== 'application/pdf') {
    return await file.text();
  }

  const buffer = await file.arrayBuffer();

  // Attempt rich coordinate-aware extraction with pdf.js when available
  try {
    const pdfjs = await loadPdfJsForReader();
    if (pdfjs) {
      const pdf = await pdfjs.getDocument({ data: buffer.slice(0) }).promise;
      const pagesOut = [];
      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        const rowsMap = new Map();
        (content.items || []).forEach(item => {
          const str = String(item.str || '').trim();
          if (!str) return;
          const y = Math.round((item.transform?.[5] || 0) / 3) * 3;
          const x = item.transform?.[4] || 0;
          if (!rowsMap.has(y)) rowsMap.set(y, []);
          rowsMap.get(y).push({ x, str });
        });
        const ys = Array.from(rowsMap.keys()).sort((a, b) => b - a);
        const pageLines = ys.map(y => {
          const items = rowsMap.get(y).sort((a, b) => a.x - b.x);
          let line = '';
          let prevX = null;
          items.forEach(it => {
            if (prevX !== null && it.x - prevX > 18) line += ' | ';
            else if (line) line += ' ';
            line += it.str;
            prevX = it.x + it.str.length * 4;
          });
          return line.trim();
        }).filter(Boolean);
        pagesOut.push(pageLines.join('\n'));
      }
      const joined = pagesOut.join('\n').trim();
      if (joined.length > 20) return joined;
    }
  } catch (e) {}

  // Offline built-in PDF stream decompressor & text extractor (zero external dependencies)
  const rawLatin = new TextDecoder('latin1').decode(new Uint8Array(buffer));
  const rawBytes = new Uint8Array(buffer);
  const extractedChunks = [];

  const streamRe = /stream\r?\n([\s\S]*?)endstream/g;
  let match;
  while ((match = streamRe.exec(rawLatin)) !== null) {
    const startOffset = match.index + match[0].indexOf(match[1]);
    const endOffset = startOffset + match[1].length;
    const chunkBytes = rawBytes.slice(startOffset, endOffset);
    let decoded = '';

    // Check for zlib/deflate header (0x78) or FlateDecode near stream dictionary
    const dictSlice = rawLatin.slice(Math.max(0, match.index - 220), match.index);
    const isFlate = /FlateDecode/i.test(dictSlice) || (chunkBytes[0] === 0x78 && [0x01, 0x5e, 0x9c, 0xda].includes(chunkBytes[1]));
    if (isFlate && typeof DecompressionStream !== 'undefined') {
      for (const fmt of ['deflate', 'deflate-raw']) {
        try {
          const ds = new DecompressionStream(fmt);
          const writer = ds.writable.getWriter();
          writer.write(fmt === 'deflate-raw' && chunkBytes.length > 2 ? chunkBytes.slice(2) : chunkBytes);
          writer.close();
          const outBuf = await new Response(ds.readable).arrayBuffer();
          decoded = new TextDecoder('latin1').decode(outBuf);
          if (decoded) break;
        } catch (err) {}
      }
    }
    if (!decoded) decoded = match[1];
    if (decoded.includes('Tj') || decoded.includes('TJ') || decoded.includes('BT')) {
      const txt = extractLinesFromPdfOperators(decoded);
      if (txt.trim()) extractedChunks.push(txt);
    }
  }

  return extractedChunks.join('\n').trim();
}

function parseFlexibleFixtureDate(rawStr) {
  const s = String(rawStr || '').trim();
  const months = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', sept: '09', oct: '10', nov: '11', dec: '12' };

  let m = s.match(/\b(\d{4})[-/](\d{1,2})[-/](\d{1,2})\b/);
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;

  m = s.match(/\b(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})\b/);
  if (m) {
    const yr = m[3].length === 2 ? `20${m[3]}` : m[3];
    return `${yr}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  }

  m = s.match(/\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*[\s,]+(\d{4})\b/i);
  if (m) {
    return `${m[3]}-${months[m[2].toLowerCase()] || '01'}-${m[1].padStart(2, '0')}`;
  }

  m = s.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+(\d{1,2})[\s,]+(\d{4})\b/i);
  if (m) {
    return `${m[3]}-${months[m[1].toLowerCase()] || '01'}-${m[2].padStart(2, '0')}`;
  }
  return '';
}

function parseFlexibleTimeTo24h(rawStr) {
  const m12 = String(rawStr || '').match(/\b(\d{1,2}):(\d{2})\s*(AM|PM)\b/i);
  if (m12) {
    let h = Number(m12[1]);
    const min = m12[2];
    const ap = m12[3].toUpperCase();
    if (ap === 'PM' && h < 12) h += 12;
    if (ap === 'AM' && h === 12) h = 0;
    return `${String(h).padStart(2, '0')}:${min}`;
  }
  const m24 = String(rawStr || '').match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (m24) return `${m24[1].padStart(2, '0')}:${m24[2]}`;
  return '16:00';
}

function normalizePdfLineForParsing(line) {
  return String(line || '')
    // Heal PDF kerning gaps inside dates like "1 8 /12/2026" -> "18/12/2026"
    .replace(/(\d)\s+(\d)\s*\/\s*(\d)\s*(\d)\s*\/\s*(\d{2,4})/g, '$1$2/$3$4/$5')
    .replace(/\s+\|\s+/g, ' | ')
    .trim();
}

function cleanParsedTeamName(str) {
  return String(str || '')
    .replace(/\|/g, ' ')
    .replace(/^\d+[\).\s]+/, '')
    .replace(/\b\d{4}[-/]\d{1,2}[-/]\d{1,2}\b/g, ' ')
    .replace(/\b\d{1,2}[-/]\d{1,2}[-/]\d{2,4}\b/g, ' ')
    .replace(/\b\d{1,2}:\d{2}\s*(?:AM|PM)?\b/ig, ' ')
    .replace(/\((?:home|away)\)/ig, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseFixturesAndStandingsFromText(rawText) {
  const trimmed = String(rawText || '').trim();
  const upcoming = [];
  const results = [];
  const standings = [];
  const discoveredTeams = new Set();
  const clubList = [];
  if (!trimmed) return { upcoming, results, standings, discoveredTeams: [], clubList: [] };

  // Support JSON fixture exports seamlessly
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      const arr = Array.isArray(parsed) ? parsed : (parsed.fixtures || parsed.matches || []);
      if (Array.isArray(arr)) {
        arr.forEach((f, idx) => {
          const homeTeam = f.homeTeam || f.home || '';
          const awayTeam = f.awayTeam || f.away || '';
          if (!homeTeam || !awayTeam) return;
          discoveredTeams.add(homeTeam);
          discoveredTeams.add(awayTeam);
          const sc = parseMatchScorePair(f.score);
          const isoDate = f.isoDate || parseFlexibleFixtureDate(f.date) || new Date().toISOString().slice(0, 10);
          const obj = {
            id: f.id || `pdf_${Date.now()}_${idx}`,
            teamGroup: f.teamGroup || 'men',
            isoDate,
            time: f.time || '16:00',
            date: formatFixtureDisplayDate(isoDate, sc ? '' : (f.time || '16:00')),
            comp: f.comp || f.competition || 'ADFA 5th Division',
            homeTeam,
            awayTeam,
            venue: f.venue || (/daystar/i.test(homeTeam) ? 'ALUA P/S (Home)' : 'Away'),
            score: sc ? `${sc.hg} - ${sc.ag}` : '',
            scorers: f.scorers || '',
            status: sc || f.status === 'Played' ? 'Played' : 'Upcoming'
          };
          if (obj.status === 'Played') results.push(obj);
          else upcoming.push(obj);
        });
      }
      if (Array.isArray(parsed?.standings)) {
        parsed.standings.forEach(s => standings.push(s));
      }
      return { upcoming, results, standings, discoveredTeams: Array.from(discoveredTeams), clubList };
    } catch (e) {}
  }

  const rawLines = trimmed.split(/\r?\n/).map(normalizePdfLineForParsing).filter(l => l.length >= 3);
  let activeDivision = 'ADFA 5th Division';
  let activeMatchday = '';
  let activeDate = '';
  let inClubsList = false;

  const getActiveComp = () => activeMatchday ? `${activeDivision} · ${activeMatchday}` : activeDivision;

  const normalizeSeasonClub = (rawName) => {
    const t = cleanParsedTeamName(rawName)
      .replace(/^\d+\.\s*/, '')
      .replace(/\bELITE\s+SC\b/i, 'ELITE SOCCER')
      .replace(/\bTANGANYIKA$/i, 'TANGANYIKA FC');
    return t;
  };

  rawLines.forEach((line, idx) => {
    // Track document headers ("5th DIVISION 2026 - 2027 SEASON", "LIST OF CLUBS", "MATCH DAY 1")
    if (/division/i.test(line) && /\d{4}/.test(line) && !/\bvs?\b/i.test(line)) {
      const cleanedDiv = line.replace(/\|/g, ' ').replace(/\s+/g, ' ').trim();
      if (/5\s*(?:th)?\s*division/i.test(cleanedDiv)) activeDivision = 'ADFA 5th Division';
      else if (cleanedDiv.length <= 60) activeDivision = cleanedDiv;
      return;
    }

    if (/^list of clubs/i.test(line)) {
      inClubsList = true;
      return;
    }
    if (/^s\/no\b|^date\s*\|/i.test(line) || /^match\s*day\b/i.test(line)) {
      inClubsList = false;
      if (/home\s*team/i.test(line) && /away\s*team/i.test(line)) return;
    }

    const mdMatch = line.match(/\b(match\s*day\s*\d+|round\s*\d+|week\s*\d+)\b/i);
    if (mdMatch && !/\bvs?\b/i.test(line) && !/\d+\s*[-:]\s*\d+\s+[A-Za-z]/.test(line)) {
      activeMatchday = mdMatch[1].replace(/\s+/g, ' ').replace(/match day/i, 'Match Day').trim();
      return;
    }

    // Parse LIST OF CLUBS entries (e.g. "3. | DAYSTAR | UNITED", "8. | EDIOFE FC 9. | NYAYIA FC")
    if (inClubsList && /^\d+\./.test(line)) {
      const cleanedListLine = line.replace(/\|/g, ' ').replace(/\s+/g, ' ');
      const segments = cleanedListLine.split(/(?=\b\d+\.\s)/).map(s => s.replace(/^\d+\.\s*/, '').replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
      segments.forEach(seg => {
        const clubName = normalizeSeasonClub(seg);
        if (clubName.length >= 2) {
          discoveredTeams.add(clubName);
          if (!clubList.some(c => normalizeTeamKey(c) === normalizeTeamKey(clubName))) {
            clubList.push(clubName);
          }
        }
      });
      return;
    }

    const lineDate = parseFlexibleFixtureDate(line);
    if (lineDate) activeDate = lineDate;
    const lineTime = parseFlexibleTimeTo24h(line);

    // 1. Detect Standings Table Row: e.g. "1 Daystar United FC 14 10 3 1 26 8 +18 33"
    const flatLine = line.replace(/\|/g, ' ').replace(/\s+/g, ' ').trim();
    const stFull = flatLine.match(/^(\d{1,2})\s+([A-Za-z0-9⭐\s.'&/-]{3,42}?)\s+(\d{1,2})\s+(\d{1,2})\s+(\d{1,2})\s+(\d{1,2})\s+(\d{1,3})\s+(\d{1,3})\s+([+-]?\d{1,3})\s+(\d{1,3})\b/);
    if (stFull && !/\bvs?\b/i.test(stFull[2]) && !/\d{1,2}\/\d{1,2}\/\d{2,4}/.test(flatLine)) {
      const name = stFull[2].trim();
      discoveredTeams.add(name);
      standings.push({
        pos: Number(stFull[1]),
        name: displayStandingClubName(name),
        played: Number(stFull[3]),
        won: Number(stFull[4]),
        drawn: Number(stFull[5]),
        lost: Number(stFull[6]),
        gf: Number(stFull[7]),
        ga: Number(stFull[8]),
        gd: Number(stFull[9]) > 0 ? `+${Number(stFull[9])}` : String(Number(stFull[9])),
        pts: Number(stFull[10]),
        isHighlight: /daystar/i.test(name),
        form: []
      });
      return;
    }

    // 2. Detect Compact Standings Row: "1 TeamName 10 7 2 1 +12 23"
    const stCompact = flatLine.match(/^(\d{1,2})\s+([A-Za-z0-9⭐\s.'&/-]{3,42}?)\s+(\d{1,2})\s+(\d{1,2})\s+(\d{1,2})\s+(\d{1,2})\s+([+-]?\d{1,3})\s+(\d{1,3})$/);
    if (stCompact && !/\bvs?\b/i.test(stCompact[2]) && !/\d{1,2}\/\d{1,2}\/\d{2,4}/.test(flatLine)) {
      const name = stCompact[2].trim();
      discoveredTeams.add(name);
      standings.push({
        pos: Number(stCompact[1]),
        name: displayStandingClubName(name),
        played: Number(stCompact[3]),
        won: Number(stCompact[4]),
        drawn: Number(stCompact[5]),
        lost: Number(stCompact[6]),
        gf: 0,
        ga: 0,
        gd: Number(stCompact[7]) > 0 ? `+${Number(stCompact[7])}` : String(Number(stCompact[7])),
        pts: Number(stCompact[8]),
        isHighlight: /daystar/i.test(name),
        form: []
      });
      return;
    }

    // 3. Pipe-delimited PDF table row parser (handles "1. | 08/12/2026 | EDIOFE FC | Vs | TANGANYIKA FC | 4:00PM | EDIOFE | P/S")
    if (line.includes('|')) {
      const cells = line.split('|').map(c => c.trim()).filter(Boolean);
      const vsColIdx = cells.findIndex(c => /^vs?\.?$/i.test(c));
      if (vsColIdx >= 1 && vsColIdx < cells.length - 1) {
        const homeTeam = normalizeSeasonClub(cells[vsColIdx - 1]);
        const awayTeam = normalizeSeasonClub(cells[vsColIdx + 1]);
        const tailCells = cells.slice(vsColIdx + 2);
        const timeCell = tailCells.find(c => /\b\d{1,2}:\d{2}\s*(?:AM|PM)?\b/i.test(c));
        const rowTime = timeCell ? parseFlexibleTimeTo24h(timeCell) : lineTime;
        const venueParts = tailCells.filter(c => c !== timeCell && !/^vs?\.?$/i.test(c));
        let venue = venueParts.join(' ').replace(/\s+/g, ' ').trim();
        if (!venue) venue = /daystar/i.test(homeTeam) ? 'ALUA P/S (Home)' : 'Away Ground';
        else if (/daystar/i.test(homeTeam) && !/\(home\)/i.test(venue)) venue = `${venue} (Home)`;
        else if (/daystar/i.test(awayTeam) && !/\(away\)/i.test(venue)) venue = `${venue} (Away)`;

        const serialLead = cells[0]?.match(/^(\d{1,3})\./);
        const compStr = serialLead ? `${getActiveComp()} (S/No ${serialLead[1]})` : getActiveComp();
        const isoDate = lineDate || activeDate || new Date().toISOString().slice(0, 10);

        if (homeTeam.length >= 2 && awayTeam.length >= 2 && homeTeam.toLowerCase() !== awayTeam.toLowerCase() && !/^(home\s*team|away\s*team|club|team)$/i.test(homeTeam) && !/^(home\s*team|away\s*team|club|team)$/i.test(awayTeam)) {
          discoveredTeams.add(homeTeam);
          discoveredTeams.add(awayTeam);
          upcoming.push({
            id: `pdf_fix_${Date.now()}_${idx}`,
            teamGroup: 'men',
            isoDate,
            time: rowTime,
            date: formatFixtureDisplayDate(isoDate, rowTime),
            comp: compStr,
            homeTeam,
            awayTeam,
            venue,
            status: 'Upcoming'
          });
          return;
        }
      }

      // Check pipe-delimited Played Result row ("08/12/2026 | DAYSTAR UNITED | 2 - 1 | MVARA BOYS | ALUA P/S")
      const scoreColIdx = cells.findIndex(c => /^\d{1,2}\s*[-:]\s*\d{1,2}$/.test(c));
      if (scoreColIdx >= 1 && scoreColIdx < cells.length - 1) {
        const sc = parseMatchScorePair(cells[scoreColIdx]);
        const homeTeam = normalizeSeasonClub(cells[scoreColIdx - 1]);
        const awayTeam = normalizeSeasonClub(cells[scoreColIdx + 1]);
        const tailCells = cells.slice(scoreColIdx + 2);
        const timeCell = tailCells.find(c => /\b\d{1,2}:\d{2}\s*(?:AM|PM)?\b/i.test(c));
        const venue = tailCells.filter(c => c !== timeCell).join(' ').replace(/\s+/g, ' ').trim() || (/daystar/i.test(homeTeam) ? 'ALUA P/S (Home)' : 'Away Ground');
        const isoDate = lineDate || activeDate || new Date().toISOString().slice(0, 10);
        if (sc && homeTeam.length >= 2 && awayTeam.length >= 2) {
          discoveredTeams.add(homeTeam);
          discoveredTeams.add(awayTeam);
          results.push({
            id: `pdf_res_${Date.now()}_${idx}`,
            teamGroup: 'men',
            isoDate,
            time: lineTime,
            date: formatFixtureDisplayDate(isoDate, ''),
            comp: getActiveComp(),
            homeTeam,
            awayTeam,
            score: `${sc.hg} - ${sc.ag}`,
            venue,
            scorers: '',
            status: 'Played'
          });
          return;
        }
      }
    }

    // 4. Plain / non-pipe line parser
    let venue = '';
    let matchSegment = line;
    const vPipe = matchSegment.match(/\|\s*([^|]*(?:p\/s|playground|ground|stadium|arena|field|home|away|barifa|alua|arua|jiako|aliba|abi|ptc|police)[^|]*)$/i);
    if (vPipe) {
      venue = vPipe[1].trim();
      matchSegment = matchSegment.slice(0, matchSegment.lastIndexOf('|')).trim();
    }
    matchSegment = matchSegment
      .replace(/^\d{1,3}[\).\s]+/, ' ')
      .replace(/\|/g, ' ')
      .replace(/\b\d{4}[-/]\d{1,2}[-/]\d{1,2}\b/g, ' ')
      .replace(/\b\d{1,2}[-/]\d{1,2}[-/]\d{2,4}\b/g, ' ')
      .replace(/\b\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*[\s,]+\d{4}\b/ig, ' ')
      .replace(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+\d{1,2}[\s,]+\d{4}\b/ig, ' ')
      .replace(/\b\d{1,2}:\d{2}\s*(?:AM|PM)?\b/ig, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // Strip known trailing venue tokens when parsing plain lines without pipe before venue
    const trailingVenue = matchSegment.match(/\s+((?:ALUA|ARUA|EDIOFE|JIAKO|ALIBA)\s+P\/S|POLICE GROUND|CORE PTC|BARIFA(?:\s+STADIUM)?|ABI(?:\s+GROUND)?)$/i);
    if (trailingVenue && !venue) {
      venue = trailingVenue[1].trim();
      matchSegment = matchSegment.slice(0, matchSegment.length - trailingVenue[0].length).trim();
    }

    // Played Result ("Team A 2 - 1 Team B")
    const resMatch = matchSegment.match(/([A-Za-z][A-Za-z0-9\s.'&-]{1,42}?)\s+(\d{1,2})\s*[-:]\s*(\d{1,2})\s+([A-Za-z][A-Za-z0-9\s.'&-]{1,42})/);
    if (resMatch) {
      const homeTeam = normalizeSeasonClub(resMatch[1]);
      const awayTeam = normalizeSeasonClub(resMatch[4]);
      if (homeTeam.length >= 2 && awayTeam.length >= 2 && homeTeam.toLowerCase() !== awayTeam.toLowerCase()) {
        const isoDate = lineDate || activeDate || new Date().toISOString().slice(0, 10);
        discoveredTeams.add(homeTeam);
        discoveredTeams.add(awayTeam);
        results.push({
          id: `pdf_res_${Date.now()}_${idx}`,
          teamGroup: 'men',
          isoDate,
          time: lineTime,
          date: formatFixtureDisplayDate(isoDate, ''),
          comp: getActiveComp(),
          homeTeam,
          awayTeam,
          score: `${resMatch[2]} - ${resMatch[3]}`,
          venue: venue || (/daystar/i.test(homeTeam) ? 'ALUA P/S (Home)' : 'Away Ground'),
          scorers: '',
          status: 'Played'
        });
        return;
      }
    }

    // Upcoming Fixture ("Team A vs Team B" or "Team A v Team B")
    const upMatch = matchSegment.match(/([A-Za-z][A-Za-z0-9\s.'&-]{1,42}?)\s+\b(?:vs?\.?)\b\s+([A-Za-z][A-Za-z0-9\s.'&-]{1,42})/i);
    if (upMatch) {
      const homeTeam = normalizeSeasonClub(upMatch[1]);
      const awayTeam = normalizeSeasonClub(upMatch[2]);
      if (homeTeam.length >= 2 && awayTeam.length >= 2 && homeTeam.toLowerCase() !== awayTeam.toLowerCase()) {
        const isoDate = lineDate || activeDate || new Date().toISOString().slice(0, 10);
        discoveredTeams.add(homeTeam);
        discoveredTeams.add(awayTeam);
        upcoming.push({
          id: `pdf_fix_${Date.now()}_${idx}`,
          teamGroup: 'men',
          isoDate,
          time: lineTime,
          date: formatFixtureDisplayDate(isoDate, lineTime),
          comp: getActiveComp(),
          homeTeam,
          awayTeam,
          venue: venue || (/daystar/i.test(homeTeam) ? 'ALUA P/S (Home)' : 'Away Ground'),
          status: 'Upcoming'
        });
      }
    }
  });

  return {
    upcoming,
    results,
    standings: standings.length ? sortAndRankStandings(standings) : [],
    discoveredTeams: Array.from(discoveredTeams),
    clubList
  };
}

function openFixturesPdfImportModal() {
  if (!canAccessPage('cms') && !canEdit('matches')) {
    toast('You do not have permission to upload fixtures.', 'error');
    return;
  }

  let parsedBundle = { upcoming: [], results: [], standings: [], discoveredTeams: [] };

  const modal = document.getElementById('modalRoot');
  modal.innerHTML = `
    <div class="modal-backdrop" id="modalBackdrop">
      <section class="modal" style="max-width:780px">
        <div class="modal-head">
          <h3>📄 Upload Fixtures / Results / Table PDF &amp; Auto-Update</h3>
          <button class="btn light" type="button" id="closePdfFixModal">✕ Close</button>
        </div>

        <div class="notice" style="margin-bottom:14px">
          <b>Smart Auto-Importer:</b> Upload a <b>PDF fixture sheet, results sheet, or league table</b> (or <code>.csv</code>/<code>.txt</code>/<code>.json</code>). The system automatically extracts fixtures &amp; scores and updates:
          <ul style="margin:6px 0 0 18px;font-size:11.5px;line-height:1.5">
            <li>Public <b>Fixtures &amp; Results</b> (<a href="fixtures.html" target="_blank">fixtures.html</a>) &amp; Homepage <b>Match Countdown / Latest Result</b></li>
            <li>Internal <b>Portal Matches Register</b> &amp; <b>Team Logos Library</b></li>
            <li>Public <b>League Table Standings</b> (<a href="standings.html" target="_blank">standings.html</a>) automatically!</li>
          </ul>
        </div>

        <div style="background:#f8fafc;border:2px dashed #94a3b8;border-radius:10px;padding:16px;text-align:center;margin-bottom:14px">
          <div style="font-size:24px;margin-bottom:4px">📑</div>
          <div style="font-weight:800;color:var(--navy);margin-bottom:4px">Select Fixtures / Results / Standings PDF File</div>
          <div class="muted" style="font-size:11px;margin-bottom:10px">Supports text-based PDFs (ADFA fixtures lists, match results sheets, league tables), CSV, TXT, or JSON</div>
          <input type="file" id="pdfFixtureFileInput" accept=".pdf,.txt,.csv,.json,application/pdf" style="max-width:320px">
          <div id="pdfExtractStatus" style="margin-top:8px;font-size:11.5px;font-weight:700;color:#0369a1"></div>
        </div>

        <div class="field" style="margin-bottom:12px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
            <label style="margin:0">Extracted / Pasted Fixture Text (Editable Preview)</label>
            <div style="display:flex;gap:6px">
              <button type="button" class="btn light small" id="pdfLoadSampleBtn">✨ Load Sample Text</button>
              <button type="button" class="btn blue light small" id="pdfReParseBtn">🔍 Re-Parse Text</button>
            </div>
          </div>
          <textarea id="pdfRawTextArea" rows="5" placeholder="Extracted PDF text appears here automatically. You can also paste fixture lines such as:&#10;12/12/2026 | Daystar United vs Paidha Black Angels Dev | ALUA P/S (Home)&#10;06/12/2026 | Daystar United 3 - 1 Onduparaka Junior Team | ALUA P/S (Home)"></textarea>
        </div>

        <div id="pdfParsedPreviewBox" style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:12px;margin-bottom:14px;max-height:200px;overflow-y:auto">
          <div class="muted" style="font-size:12px">Upload a PDF or paste lines above to preview detected Upcoming Fixtures, Results, and League Standings...</div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;background:#f0fdf4;border:1px solid #bbf7d0;padding:12px;border-radius:8px;margin-bottom:14px;font-size:12px">
          <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="pdfOptSyncAll" checked> Update Public Fixtures, Match Center &amp; Portal</label>
          <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="pdfOptAutoStandings" checked> Auto-update League Table Standings</label>
          <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="pdfOptTeamLogos" checked> Register new clubs in Team Logos Library</label>
          <label style="display:flex;align-items:center;gap:6px;cursor:pointer"><input type="checkbox" id="pdfOptReplaceUpcoming"> Replace existing Upcoming fixtures with PDF</label>
        </div>

        <div class="form-actions">
          <button type="button" class="btn light" id="cancelPdfFixModal">Cancel</button>
          <button type="button" class="btn red" id="applyPdfImportBtn" disabled>✅ Apply &amp; Auto-Update All Sections</button>
        </div>
      </section>
    </div>`;

  const closeFn = () => modal.innerHTML = '';
  document.getElementById('closePdfFixModal').onclick = closeFn;
  document.getElementById('cancelPdfFixModal').onclick = closeFn;
  document.getElementById('modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop') closeFn(); });

  const renderPreview = () => {
    const raw = document.getElementById('pdfRawTextArea').value;
    parsedBundle = parseFixturesAndStandingsFromText(raw);
    const totalCount = parsedBundle.upcoming.length + parsedBundle.results.length + parsedBundle.standings.length;
    document.getElementById('applyPdfImportBtn').disabled = totalCount === 0;
    const repBox = document.getElementById('pdfOptReplaceUpcoming');
    if (repBox && parsedBundle.upcoming.length >= 8) repBox.checked = true;

    const box = document.getElementById('pdfParsedPreviewBox');
    if (!totalCount) {
      box.innerHTML = `<div class="muted" style="font-size:12px">No structured fixtures, scores, or standings rows matched yet. Ensure lines follow formats like <code>12/12/2026 Home vs Away</code> or <code>Home 2 - 1 Away</code>, then click <b>Re-Parse Text</b>.</div>`;
      return;
    }

    box.innerHTML = `
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:8px;font-size:12px;font-weight:800">
        <span style="background:#e0f2fe;color:#0369a1;padding:3px 9px;border-radius:99px">📅 ${parsedBundle.upcoming.length} Upcoming Fixture(s)</span>
        <span style="background:#dcfce7;color:#15803d;padding:3px 9px;border-radius:99px">🏁 ${parsedBundle.results.length} Played Result(s)</span>
        <span style="background:#fef3c7;color:#b45309;padding:3px 9px;border-radius:99px">🏆 ${parsedBundle.standings.length} Standing Row(s)</span>
        <span style="background:#f1f5f9;color:#071d3b;padding:3px 9px;border-radius:99px">🛡️ ${parsedBundle.discoveredTeams.length} Team(s) Detected</span>
      </div>
      ${parsedBundle.upcoming.length ? `
        <div style="font-size:11px;font-weight:800;color:var(--navy);margin:6px 0 3px">Upcoming Fixtures:</div>
        <ul style="margin:0 0 8px 16px;font-size:11px">
          ${parsedBundle.upcoming.slice(0, 8).map(f => `<li><b>${esc(f.isoDate)}</b> · ${esc(f.homeTeam)} vs ${esc(f.awayTeam)} <span class="muted">(${esc(f.venue)})</span></li>`).join('')}
          ${parsedBundle.upcoming.length > 8 ? `<li class="muted">+ ${parsedBundle.upcoming.length - 8} more…</li>` : ''}
        </ul>` : ''}
      ${parsedBundle.results.length ? `
        <div style="font-size:11px;font-weight:800;color:#15803d;margin:6px 0 3px">Played Match Results:</div>
        <ul style="margin:0 0 8px 16px;font-size:11px">
          ${parsedBundle.results.slice(0, 8).map(f => `<li><b>${esc(f.isoDate)}</b> · ${esc(f.homeTeam)} <b>${esc(f.score)}</b> ${esc(f.awayTeam)}</li>`).join('')}
          ${parsedBundle.results.length > 8 ? `<li class="muted">+ ${parsedBundle.results.length - 8} more…</li>` : ''}
        </ul>` : ''}
      ${parsedBundle.standings.length ? `
        <div style="font-size:11px;font-weight:800;color:#b45309;margin:6px 0 3px">Standings Rows Detected:</div>
        <div style="font-size:11px">${parsedBundle.standings.map(s => `#${s.pos} <b>${esc(s.name)}</b> (P:${s.played}, GD:${s.gd}, Pts:${s.pts})`).join(' · ')}</div>` : ''}
    `;
  };

  document.getElementById('pdfRawTextArea').addEventListener('input', renderPreview);
  document.getElementById('pdfReParseBtn').onclick = renderPreview;
  document.getElementById('pdfLoadSampleBtn').onclick = () => {
    document.getElementById('pdfRawTextArea').value =
      'ADFA 5th Division · Round 1 & Round 2\n' +
      '06/12/2026 | Daystar United 3 - 1 Mvara Boys | ALUA P/S (Home)\n' +
      '07/12/2026 | Cloud 9 1 - 2 Abi-Zardi FC | Arua P/S (Away)\n' +
      '14/12/2026 | Daystar United vs Onduparaka Junior Team | ALUA P/S (Home)\n' +
      '20/12/2026 | Paidha Black Angels Dev vs Daystar United | Zombo Ground (Away)';
    document.getElementById('pdfExtractStatus').textContent = 'Sample fixtures & results loaded — preview updated below.';
    renderPreview();
  };

  document.getElementById('pdfFixtureFileInput').addEventListener('change', async (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    const statusEl = document.getElementById('pdfExtractStatus');
    statusEl.textContent = `Reading ${file.name}…`;
    try {
      const txt = await extractTextFromPdfFile(file);
      document.getElementById('pdfRawTextArea').value = txt;
      renderPreview();
      const total = parsedBundle.upcoming.length + parsedBundle.results.length + parsedBundle.standings.length;
      statusEl.textContent = txt
        ? `Extracted ${txt.split(/\r?\n/).length} lines from "${file.name}" (${total} structured items matched).`
        : `No readable text layer found in "${file.name}" (it may be a scanned image PDF). You can paste text lines directly below.`;
    } catch (err) {
      statusEl.textContent = `Could not parse PDF directly (${err.message || 'error'}). Paste text lines below to import.`;
    }
  });

  document.getElementById('applyPdfImportBtn').onclick = () => {
    const contentData = loadPublicContent();
    if (!Array.isArray(contentData.fixtures)) contentData.fixtures = [];
    if (!Array.isArray(contentData.teamLogos)) contentData.teamLogos = [...DEFAULT_TEAM_LOGOS];

    // 1. Auto-register newly discovered clubs in Team Logos Library
    if (document.getElementById('pdfOptTeamLogos')?.checked) {
      parsedBundle.discoveredTeams.forEach(name => upsertTeamLogoFromMatchForm(contentData, name, ''));
    }

    // 2. Replace upcoming fixtures if requested (auto-checked when uploading a full schedule)
    const replaceUpcoming = document.getElementById('pdfOptReplaceUpcoming')?.checked;
    if (replaceUpcoming && parsedBundle.upcoming.length) {
      contentData.fixtures = contentData.fixtures.filter(f => f.status === 'Played');
    }

    // 3. Merge upcoming & played results cleanly (deduping same isoDate + homeTeam + awayTeam)
    const incoming = [...parsedBundle.results, ...parsedBundle.upcoming];
    let addedCount = 0;
    let updatedCount = 0;
    incoming.forEach(item => {
      const idx = contentData.fixtures.findIndex(f =>
        extractIsoDateForInput(f) === item.isoDate &&
        normalizeTeamKey(f.homeTeam) === normalizeTeamKey(item.homeTeam) &&
        normalizeTeamKey(f.awayTeam) === normalizeTeamKey(item.awayTeam)
      );
      if (idx >= 0) {
        const prev = { ...contentData.fixtures[idx] };
        contentData.fixtures[idx] = { ...prev, ...item, id: prev.id };
        updatedCount++;
      } else {
        contentData.fixtures.unshift(item);
        addedCount++;
      }
    });

    // 4. Update League Standings (from explicit PDF table rows, or rebuild season table for all PDF clubs + played matches)
    if (document.getElementById('pdfOptAutoStandings')?.checked) {
      if (parsedBundle.standings.length) {
        contentData.standings = sortAndRankStandings(parsedBundle.standings);
      } else if (parsedBundle.discoveredTeams.length >= 2) {
        const clubRosterSeeds = [];
        const seenClubs = new Set();
        const addClubSeed = (name) => {
          const k = canonicalStandingClubKey(name);
          if (!k || seenClubs.has(k)) return;
          seenClubs.add(k);
          clubRosterSeeds.push({
            pos: clubRosterSeeds.length + 1,
            name: displayStandingClubName(name),
            played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: '0', pts: 0,
            isHighlight: /daystar/i.test(name),
            form: []
          });
        };
        (parsedBundle.clubList || []).forEach(addClubSeed);
        parsedBundle.discoveredTeams.forEach(addClubSeed);
        const existingPool = (replaceUpcoming || (parsedBundle.upcoming.length >= 8 && !parsedBundle.results.length))
          ? clubRosterSeeds
          : [...(contentData.standings || []), ...clubRosterSeeds];
        const relevantFixtures = (replaceUpcoming && !parsedBundle.results.length)
          ? contentData.fixtures.filter(f =>
              f.status !== 'Played' ||
              (seenClubs.has(canonicalStandingClubKey(f.homeTeam)) && seenClubs.has(canonicalStandingClubKey(f.awayTeam)))
            )
          : contentData.fixtures;
        contentData.standings = recalculateStandingsFromPlayedMatches(relevantFixtures, existingPool, true);
      } else if (parsedBundle.results.length) {
        contentData.standings = recalculateStandingsFromPlayedMatches(contentData.fixtures, contentData.standings || [], true);
      }
    }

    // 5. Sync Homepage Matchday Countdown, Latest Result, and Portal Matches
    if (document.getElementById('pdfOptSyncAll')?.checked) {
      syncAllFixtureSectionsAndStandings(contentData, { recalculateStandings: false, syncPortalMatches: true });
    }

    savePublicContent(contentData);
    logActivity('create', `Imported fixtures PDF (${addedCount} added, ${updatedCount} updated, ${parsedBundle.standings.length ? 'table updated' : 'standings auto-synced'})`);
    closeFn();
    render();
    toast(`PDF Import complete! ${addedCount} added, ${updatedCount} updated — Fixtures, Match Center, Portal & Standings auto-synced!`, 'success');
  };
}

// 5. Save Venue & Admission Notice
function saveVenueAdmissionForm() {
  const content = loadPublicContent();
  content.venueAdmission = {
    title: document.getElementById('vaTitle').value.trim(),
    venueName: document.getElementById('vaVenueName').value.trim(),
    location: document.getElementById('vaLocation').value.trim(),
    description: document.getElementById('vaDesc').value.trim()
  };
  savePublicContent(content);
  logActivity('update', 'Updated match venue & supporter admission public notice');
  toast('Venue & admission notice updated on public website!', 'success');
  render();
}

// Global window bindings
window.openFixtureModal = openFixtureModal;
window.openResultModal = openResultModal;
window.markFixtureAsPlayed = markFixtureAsPlayed;
window.deleteFixture = deleteFixture;
window.saveVenueAdmissionForm = saveVenueAdmissionForm;
window.saveMatchCenterForm = saveMatchCenterForm;
window.openFixturesPdfImportModal = openFixturesPdfImportModal;
window.recalculateStandingsFromPlayedMatches = recalculateStandingsFromPlayedMatches;
window.syncAllFixtureSectionsAndStandings = syncAllFixtureSectionsAndStandings;
window.syncPortalMatchesToPublicContent = syncPortalMatchesToPublicContent;

// Save League Standings Table
function saveStandingsForm() {
  const tbody = document.querySelector('#cmsStandingsTable tbody');
  if (!tbody) return;

  const rows = Array.from(tbody.querySelectorAll('tr'));
  const standings = rows.map(r => {
    const formRaw = (r.querySelector('.st-form')?.value || 'W,W,D,W,W')
      .split(',')
      .map(s => s.trim().toLowerCase())
      .filter(ch => ['w', 'd', 'l'].includes(ch));
    return {
      pos: Number(r.querySelector('.st-pos')?.value) || 1,
      name: r.querySelector('.st-name')?.value.trim() || '',
      played: Number(r.querySelector('.st-played')?.value) || 0,
      won: Number(r.querySelector('.st-won')?.value) || 0,
      drawn: Number(r.querySelector('.st-drawn')?.value) || 0,
      lost: Number(r.querySelector('.st-lost')?.value) || 0,
      gf: Number(r.querySelector('.st-gf')?.value) || 0,
      ga: Number(r.querySelector('.st-ga')?.value) || 0,
      gd: r.querySelector('.st-gd')?.value.trim() || '0',
      pts: Number(r.querySelector('.st-pts')?.value) || 0,
      form: formRaw.length ? formRaw : ['w', 'w', 'd', 'w', 'w'],
      isHighlight: !!r.querySelector('.st-highlight')?.checked
    };
  }).filter(row => row.name);

  const content = loadPublicContent();
  content.standings = standings;
  savePublicContent(content);

  logActivity('update', 'Updated public league standings table');
  toast('League standings table updated on the public website!', 'success');
  render();
}

// Save Squad Spotlight Form
function saveSquadSpotlightForm() {
  const mount = document.getElementById('squadSpotlightMount');
  if (!mount) return;

  const cards = Array.from(mount.children);
  const spotlight = cards.map((c, i) => {
    const name = c.querySelector('.sq-name').value.trim();
    const role = c.querySelector('.sq-role').value.trim();
    const number = c.querySelector('.sq-number').value.trim();
    const initials = c.querySelector('.sq-initials').value.trim().toUpperCase() || 'DF';

    const colors = [
      { bg: '#071d3b', color: '#ffffff' },
      { bg: '#fee2e2', color: '#dc2626' },
      { bg: '#e0f2fe', color: '#0284c7' },
      { bg: '#fef3c7', color: '#d97706' }
    ];

    return {
      name,
      role,
      number,
      initials,
      bg: colors[i % colors.length].bg,
      color: colors[i % colors.length].color
    };
  });

  const content = loadPublicContent();
  content.squadSpotlight = spotlight;
  savePublicContent(content);

  logActivity('update', 'Updated squad spotlight on public website');
  toast('Squad spotlight updated on public website!', 'success');
  render();
}

// Save CMS Access Delegation (Admin Authority)
function saveCmsDelegationForm() {
  if (currentUser?.role !== 'Admin') {
    toast('Only Super Admin / CEO has authority to delegate content controls.', 'error');
    return;
  }

  const allowSecretary = document.getElementById('delSecretary')?.checked || false;
  const allowManager = document.getElementById('delManager')?.checked || false;
  const allowTreasurer = document.getElementById('delTreasurer')?.checked || false;

  const delegation = { allowSecretary, allowManager, allowTreasurer };
  saveCmsDelegation(delegation);

  logActivity('update', `Updated content creation and upload delegation permissions (Secretary: ${allowSecretary}, Manager: ${allowManager}, Treasurer: ${allowTreasurer})`);
  toast('Content creation & upload permissions successfully updated and applied!', 'success');
  render();
}

// Save Public Donation Accounts & Mobile Money Form
function saveDonationAccountsForm() {
  const content = loadPublicContent();

  const momoRows = Array.from(document.querySelectorAll('#cmsMomoContainer .cms-momo-row'));
  const mobileMoney = momoRows.map(r => ({
    provider: r.querySelector('.momo-provider')?.value.trim() || '',
    accountName: r.querySelector('.momo-accname')?.value.trim() || '',
    number: r.querySelector('.momo-number')?.value.trim() || '',
    merchantCode: r.querySelector('.momo-code')?.value.trim() || '',
    instructions: r.querySelector('.momo-instructions')?.value.trim() || ''
  })).filter(m => m.provider || m.number);

  const bankRows = Array.from(document.querySelectorAll('#cmsBankContainer .cms-bank-row'));
  const banks = bankRows.map(r => ({
    bankName: r.querySelector('.bank-name')?.value.trim() || '',
    accountName: r.querySelector('.bank-accname')?.value.trim() || '',
    accountNumber: r.querySelector('.bank-accnum')?.value.trim() || '',
    branch: r.querySelector('.bank-branch')?.value.trim() || '',
    currency: r.querySelector('.bank-currency')?.value.trim() || 'UGX',
    swift: r.querySelector('.bank-swift')?.value.trim() || ''
  })).filter(b => b.bankName || b.accountNumber);

  content.donationAccounts = {
    heading: document.getElementById('donHeading')?.value.trim() || 'Support Daystar United FC Grassroots Football & Academy',
    subheading: document.getElementById('donSubheading')?.value.trim() || '',
    treasurerName: document.getElementById('donTreasurerName')?.value.trim() || 'Club Treasurer / Secretariat',
    treasurerPhone: document.getElementById('donTreasurerPhone')?.value.trim() || '+256 772 123 456',
    treasurerEmail: document.getElementById('donTreasurerEmail')?.value.trim() || 'support@daystarunitedfc.org',
    mobileMoney,
    banks
  };

  savePublicContent(content);
  logActivity('update', `Updated public donation accounts (${banks.length} banks, ${mobileMoney.length} mobile money numbers)`);
  toast('Donation accounts & mobile money numbers saved! Live on public website.', 'success');
  render();
}

window.saveDonationAccountsForm = saveDonationAccountsForm;

// Save Official Club Social Media Channels Form
function saveSocialChannelsForm() {
  const content = loadPublicContent();
  if (!content.socialChannels) content.socialChannels = {};

  const waChannelUrl = document.getElementById('socWaChannelUrl')?.value.trim() || 'https://whatsapp.com/channel/0029Vb7FBv2F6smuWt0nRB1V';
  const waChannelName = document.getElementById('socWaChannelName')?.value.trim() || 'DAYSTAR UNITED FC OLUKO';

  const waGroupUrl = document.getElementById('socWaGroupUrl')?.value.trim() || 'https://chat.whatsapp.com/KKgrq2TVrYV92dT6dgmdLQ?s=sh&p=a&iam=2';
  const waGroupName = document.getElementById('socWaGroupName')?.value.trim() || 'DAYSTAR UNITED FC OLUKO';

  const fbUrl = document.getElementById('socFbUrl')?.value.trim() || 'https://www.facebook.com/share/g/1DiT8HZDSH/';
  const fbName = document.getElementById('socFbName')?.value.trim() || 'DAYSTAR UNITED FC OLUKO';

  const ytUrl = document.getElementById('socYtUrl')?.value.trim() || 'https://youtube.com/@daystarunitedfcoluko8716?si=MFIQadNdad23oqTX';
  const ytName = document.getElementById('socYtName')?.value.trim() || 'DAYSTAR UNITED FC OLUKO';

  const twHandle = document.getElementById('socTwHandle')?.value.trim() || '@DaystarFC_Arua';
  const twUrl = document.getElementById('socTwUrl')?.value.trim() || 'https://twitter.com/DaystarFC_Arua';

  const igUrl = document.getElementById('socIgUrl')?.value.trim() || 'https://instagram.com/DaystarUnitedFC';
  const ttUrl = document.getElementById('socTtUrl')?.value.trim() || 'https://tiktok.com/@DaystarUnitedFC';

  const waPhone = document.getElementById('socWaPhone')?.value.trim() || '+256772123456';
  const waMsg = document.getElementById('socWaMsg')?.value.trim() || 'Hello Daystar United FC Oluko Secretariat, I would like to make an inquiry.';

  content.socialChannels = {
    facebook: {
      name: fbName,
      handle: fbName,
      url: fbUrl,
      directGroupUrl: fbUrl,
      directPageUrl: fbUrl,
      desc: 'Official Facebook Group and Page for DAYSTAR UNITED FC OLUKO. High-definition match photos from Alua Playground, official announcements, and community discussions.'
    },
    whatsappGroup: {
      name: waGroupName,
      handle: `${waGroupName} (Fans Group)`,
      url: waGroupUrl,
      fallbackJoinUrl: `https://wa.me/${waPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello Daystar United FC Oluko, kindly add me to the ${waGroupName} WhatsApp Group!`)}`,
      desc: 'Interactive supporters and community group. Starting XI reactions, matchday travel coordination, fan debates, and youth academy discussions.'
    },
    whatsappChannel: {
      name: waChannelName,
      handle: `${waChannelName} (Official)`,
      url: waChannelUrl,
      fallbackJoinUrl: `https://wa.me/${waPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello Daystar United FC Oluko, please send me the direct link to the ${waChannelName} WhatsApp Channel!`)}`,
      desc: 'Official 1-way verified broadcast channel. Instant breaking news, confirmed lineups, live score alerts, and club press bulletins directly on WhatsApp.'
    },
    youtube: {
      name: ytName,
      handle: `${ytName} (Daystar TV)`,
      url: ytUrl,
      searchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(ytName)}`,
      desc: 'Watch full-length match highlights, goal replays, Coach Otuti Ronald tactical interviews, and youth academy skill development series.'
    },
    twitter: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: twHandle,
      url: twUrl,
      desc: 'Live minute-by-minute matchday commentary, half-time and full-time scores, and regional league table alerts.'
    },
    instagram: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: '@DaystarUnitedFC',
      url: igUrl,
      desc: 'Matchday photo albums, squad training reels, and behind-the-scenes celebrations from Alua Playground.'
    },
    tiktok: {
      name: 'DAYSTAR UNITED FC OLUKO',
      handle: '@DaystarUnitedFC',
      url: ttUrl,
      desc: 'Viral grassroots skills, trick shots, matchday celebrations, and youth academy highlights from Ayivu East.'
    },
    whatsappPhone: waPhone,
    inquiryMessage: waMsg
  };

  savePublicContent(content);
  logActivity('update', 'Updated official club social media channel links across all public pages');
  toast('Social media channel links successfully saved! Live across all public website pages.', 'success');
  render();
}

window.saveSocialChannelsForm = saveSocialChannelsForm;

/* ==========================================================================
   MANAGEMENT COMMUNICATION & INTERNAL CHAT ROOM
   Real-time cross-tab + optional Laravel API sync across club officials
   ========================================================================== */
const CHAT_STORAGE_KEY = 'daystar_management_chat_v1';
const CHAT_READ_KEY = 'daystar_management_chat_read_v1';

const CHAT_CHANNELS = [
  { id: 'general', name: 'All Management', icon: '🏛️', desc: 'Club-wide official coordination' },
  { id: 'executive', name: 'Executive Board', icon: '👑', desc: 'CEO, leadership & key decisions' },
  { id: 'technical', name: 'Technical & Squad', icon: '⚽', desc: 'Coaches, players, training & fixtures' },
  { id: 'finance', name: 'Finance & Treasury', icon: '💰', desc: 'Contributions, budgets & expenses' },
  { id: 'secretariat', name: 'Secretariat & Academy', icon: '📋', desc: 'Members, inquiries & youth trials' }
];

let activeChatChannel = 'general';
let activeChatReplyId = null;
let chatSearchTerm = '';

function defaultChatSeed() {
  const now = Date.now();
  return [
    {
      id: 'chat_seed_1',
      username: 'admin',
      fullName: 'Otuti Ronald',
      role: 'Admin',
      channel: 'general',
      message: 'Welcome to the Management Communication Room. Use these channels to coordinate matchday logistics, budgets, squad updates, and public inquiries.',
      priority: 'normal',
      pinned: true,
      replyToId: null,
      createdAt: new Date(now - 3600000 * 5).toISOString()
    },
    {
      id: 'chat_seed_2',
      username: 'manager',
      fullName: 'Demo Team Manager',
      role: 'Team Manager',
      channel: 'technical',
      message: 'Training session confirmed at Alua Primary School Playground at 4:00 PM. All senior squad players should report 30 minutes early.',
      priority: 'normal',
      pinned: false,
      replyToId: null,
      createdAt: new Date(now - 3600000 * 3).toISOString()
    },
    {
      id: 'chat_seed_3',
      username: 'treasurer',
      fullName: 'Demo Treasurer',
      role: 'Treasurer',
      channel: 'finance',
      message: 'Matchday transport & refreshment budget has been updated. Please submit any new receipts in the Expenses module before Friday.',
      priority: 'normal',
      pinned: false,
      replyToId: null,
      createdAt: new Date(now - 3600000 * 2).toISOString()
    }
  ];
}

function loadChatMessages() {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) {
      const seed = defaultChatSeed();
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return defaultChatSeed();
  }
}

function saveChatMessages(list) {
  try {
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(list.slice(-300)));
  } catch (e) {}
}

function loadChatReadMap() {
  try {
    const raw = localStorage.getItem(CHAT_READ_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (e) {
    return {};
  }
}

function saveChatReadMap(map) {
  try {
    localStorage.setItem(CHAT_READ_KEY, JSON.stringify(map));
  } catch (e) {}
}

function markChatChannelRead(channelId = activeChatChannel) {
  if (!currentUser) return;
  const msgs = loadChatMessages().filter(m => m.channel === channelId);
  const map = loadChatReadMap();
  const userKey = currentUser.username || 'guest';
  if (!map[userKey] || typeof map[userKey] !== 'object') map[userKey] = {};
  const latest = msgs[msgs.length - 1];
  map[userKey][channelId] = latest ? latest.createdAt : new Date().toISOString();
  saveChatReadMap(map);
  updateChatUnreadBadge();
}

function getUnreadChatMessages() {
  if (!currentUser) return [];
  const msgs = loadChatMessages();
  const map = loadChatReadMap();
  const userMap = map[currentUser.username] || {};
  return msgs.filter(m => {
    if (m.username === currentUser.username) return false;
    const lastSeen = userMap[m.channel];
    if (!lastSeen) return (Date.now() - new Date(m.createdAt).getTime()) < 7 * 24 * 3600000;
    return String(m.createdAt || '') > String(lastSeen);
  });
}

function updateChatUnreadBadge() {
  const badge = document.getElementById('navChatBadge');
  if (!badge) return;
  const unread = getUnreadChatMessages();
  if (unread.length > 0 && page !== 'chat') {
    badge.textContent = unread.length > 99 ? '99+' : String(unread.length);
    badge.style.display = 'inline-block';
  } else {
    badge.style.display = 'none';
  }
}

function mapApiChatMessage(m) {
  return {
    id: String(m.id),
    username: m.username,
    fullName: m.full_name || m.fullName || m.username,
    role: m.role || 'Official',
    channel: m.channel || 'general',
    message: m.message || '',
    priority: m.priority || 'normal',
    pinned: !!m.pinned,
    replyToId: m.reply_to_id != null ? String(m.reply_to_id) : null,
    createdAt: m.created_at || m.createdAt || new Date().toISOString()
  };
}

async function fetchChatMessagesFromApi() {
  if (!isConnectedToBackend || !currentUser?.token) return;
  try {
    const rows = await apiRequest('/chat');
    if (Array.isArray(rows) && rows.length) {
      const mapped = rows.map(mapApiChatMessage);
      saveChatMessages(mapped);
      updateChatUnreadBadge();
      if (page === 'chat') {
        const feed = document.getElementById('chatFeedMount');
        if (feed) renderChatFeedOnly();
      }
    }
  } catch (e) {}
}

function formatChatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function renderChatMessagesHTML(allMsgs, channelId) {
  const role = normalizeRole(currentUser?.role);
  const canModerate = role === 'Admin';
  const oversightOnly = ['Chairman', 'Head of Trustees'].includes(role);
  const editable = canEdit('chat');
  const term = chatSearchTerm.trim().toLowerCase();
  const channelMsgs = allMsgs.filter(m => m.channel === channelId && (!term || String(m.message || '').toLowerCase().includes(term) || String(m.fullName || '').toLowerCase().includes(term)));

  if (!channelMsgs.length) {
    return `
      <div class="empty-state" style="margin:auto">
        <b>${term ? 'No matching messages found' : 'No messages in this channel yet'}</b>
        ${editable ? 'Start the conversation with your management team below.' : 'Messages posted by club officials will appear here.'}
      </div>`;
  }

  return channelMsgs.map(m => {
    const isOwn = currentUser && m.username === currentUser.username;
    const roleClass = String(m.role || 'viewer').toLowerCase().replace(/\s+/g, '');
    const replyTarget = m.replyToId ? allMsgs.find(x => String(x.id) === String(m.replyToId)) : null;
    return `
      <div class="chat-msg ${isOwn ? 'own' : 'other'} ${m.priority === 'urgent' ? 'urgent' : ''}" data-msg-id="${esc(m.id)}">
        <div class="chat-msg-meta">
          <strong>${esc(m.fullName || m.username)}</strong>
          <span class="role-pill ${esc(roleClass)}">${esc(m.role)}</span>
          ${m.priority === 'urgent' ? '<span class="notif-sev urgent">🚨 URGENT</span>' : ''}
          ${m.pinned ? '<span class="notif-sev warning">📌 PINNED</span>' : ''}
          <span>${esc(formatChatTime(m.createdAt))}</span>
        </div>
        <div class="chat-bubble">
          ${replyTarget ? `<div class="chat-reply-quote"><b>↩ ${esc(replyTarget.fullName)}:</b> ${esc(String(replyTarget.message || '').slice(0, 90))}</div>` : ''}
          <div>${esc(m.message)}</div>
        </div>
        <div class="chat-msg-actions">
          ${editable ? `<button type="button" class="chat-act-btn" onclick="setChatReply('${esc(m.id)}')">↩ Reply</button>` : ''}
          ${canModerate ? `<button type="button" class="chat-act-btn" onclick="togglePinChatMessage('${esc(m.id)}')">${m.pinned ? 'Unpin' : '📌 Pin'}</button>` : ''}
          ${(canModerate || (isOwn && !oversightOnly)) && editable ? `<button type="button" class="chat-act-btn" style="color:#b91c1c" onclick="deleteChatMessage('${esc(m.id)}')">Delete</button>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function renderChatFeedOnly() {
  const feed = document.getElementById('chatFeedMount');
  if (!feed) return;
  const allMsgs = loadChatMessages();
  feed.innerHTML = renderChatMessagesHTML(allMsgs, activeChatChannel);
  feed.scrollTop = feed.scrollHeight;
  markChatChannelRead(activeChatChannel);
}

function chatHTML() {
  if (!canAccessPage('chat')) return accessDeniedHTML();

  const allMsgs = loadChatMessages();
  const unread = getUnreadChatMessages();
  const currentCh = CHAT_CHANNELS.find(c => c.id === activeChatChannel) || CHAT_CHANNELS[0];
  const pinnedMsg = [...allMsgs].reverse().find(m => m.channel === currentCh.id && m.pinned);
  const editable = canEdit('chat');
  const officials = Object.entries(AUTHORIZED_ACCOUNTS);
  const replyTarget = activeChatReplyId ? allMsgs.find(m => String(m.id) === String(activeChatReplyId)) : null;

  return `
    <div class="page-heading">
      <div>
        <h2>💬 Management Communication Hub</h2>
        <p>Private internal chat room for ${esc(db.profile.clubName)} officials across Executive, Technical, Treasury, and Secretariat desks.</p>
      </div>
      <div class="heading-actions">
        <button type="button" class="btn light small" onclick="exportChatTranscript()">⬇ Export Transcript</button>
        <span class="status-chip"><span class="live-dot"></span> ${isConnectedToBackend ? 'API Live Sync' : 'Live Browser Sync'}</span>
      </div>
    </div>

    <div class="chat-shell">
      <!-- Channel Sidebar -->
      <aside class="chat-channels" aria-label="Management Chat Channels">
        <div style="font-size:10px;font-weight:800;color:var(--muted);letter-spacing:.6px;text-transform:uppercase;padding:2px 4px">Management Channels</div>
        ${CHAT_CHANNELS.map(ch => {
          const chUnread = unread.filter(u => u.channel === ch.id).length;
          return `
            <button type="button" class="chat-channel-btn ${ch.id === currentCh.id ? 'active' : ''}" data-chat-channel="${esc(ch.id)}">
              <div>
                <div>${ch.icon} #${esc(ch.id)} · ${esc(ch.name)}</div>
                <small>${esc(ch.desc)}</small>
              </div>
              ${chUnread && ch.id !== currentCh.id ? `<span class="chat-ch-count">${chUnread}</span>` : ''}
            </button>
          `;
        }).join('')}

        <div class="chat-officials-box">
          <div style="font-size:10px;font-weight:800;color:var(--muted);letter-spacing:.6px;text-transform:uppercase;margin-bottom:6px">Club Officials (${officials.length})</div>
          ${officials.map(([u, acc]) => `
            <div class="chat-official-pill">
              <span class="live-dot ${u === currentUser?.username ? '' : 'warn'}" style="width:7px;height:7px;flex-shrink:0"></span>
              <div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                <b>${esc(acc.fullName)}</b> <span class="muted">(${esc(acc.role)})</span>
              </div>
            </div>
          `).join('')}
        </div>
      </aside>

      <!-- Active Channel Window -->
      <section class="chat-main">
        <div class="chat-head">
          <div>
            <strong style="font-size:15px;color:var(--navy)">${currentCh.icon} #${esc(currentCh.id)} — ${esc(currentCh.name)}</strong>
            <div class="muted" style="font-size:11px">${esc(currentCh.desc)}</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <input type="search" id="chatSearchInput" class="search" style="min-width:170px;padding:7px 10px;font-size:12px" placeholder="Search messages..." value="${esc(chatSearchTerm)}">
          </div>
        </div>

        ${pinnedMsg ? `
          <div class="chat-pinned-bar">
            <div>📌 <b>Pinned Directive (${esc(pinnedMsg.fullName)}):</b> ${esc(pinnedMsg.message)}</div>
            ${currentUser?.role === 'Admin' ? `<button type="button" class="btn light small" style="padding:2px 8px;font-size:10px" onclick="togglePinChatMessage('${esc(pinnedMsg.id)}')">Unpin</button>` : ''}
          </div>` : ''}

        <div class="chat-feed" id="chatFeedMount">
          ${renderChatMessagesHTML(allMsgs, currentCh.id)}
        </div>

        ${editable ? `
          <form class="chat-compose" id="chatComposeForm">
            ${replyTarget ? `
              <div class="chat-reply-banner">
                <span>↩ Replying to <b>${esc(replyTarget.fullName)}</b>: "${esc(String(replyTarget.message || '').slice(0, 80))}"</span>
                <button type="button" class="chat-act-btn" onclick="clearChatReply()">✕ Cancel</button>
              </div>` : ''}
            <div class="chat-compose-row">
              <textarea id="chatMessageInput" placeholder="Write a message to #${esc(currentCh.id)} (${esc(currentCh.name)})... Press Enter to send, Shift+Enter for new line." required maxlength="2000"></textarea>
              <div style="display:flex;flex-direction:column;gap:6px;flex-shrink:0">
                <label style="font-size:10px;font-weight:700;color:#b91c1c;display:flex;align-items:center;gap:4px;cursor:pointer" title="Triggers notification bell & alarm for other officials">
                  <input type="checkbox" id="chatUrgentCheck"> 🚨 Urgent
                </label>
                <button type="submit" class="btn red">Send ↗</button>
              </div>
            </div>
          </form>` : `
          <div class="chat-compose">
            <div class="notice" style="margin:0">👁️ <b>Read-Only Access:</b> Your role (${esc(currentUser.role)}) can view management discussions but cannot post messages.</div>
          </div>`}
      </section>
    </div>
  `;
}

function wireChatPage() {
  markChatChannelRead(activeChatChannel);
  const feed = document.getElementById('chatFeedMount');
  if (feed) feed.scrollTop = feed.scrollHeight;

  document.querySelectorAll('[data-chat-channel]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeChatChannel = btn.dataset.chatChannel;
      activeChatReplyId = null;
      render();
    });
  });

  const searchInput = document.getElementById('chatSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      chatSearchTerm = searchInput.value;
      renderChatFeedOnly();
    });
  }

  const form = document.getElementById('chatComposeForm');
  const input = document.getElementById('chatMessageInput');
  if (input && form) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        form.requestSubmit();
      }
    });
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      await sendManagementChatMessage();
    });
  }
}

async function sendManagementChatMessage() {
  if (!canEdit('chat')) {
    toast('Read-only role cannot send messages.', 'error');
    return;
  }
  const input = document.getElementById('chatMessageInput');
  const urgentEl = document.getElementById('chatUrgentCheck');
  const text = input?.value.trim();
  if (!text) return;

  const priority = urgentEl?.checked ? 'urgent' : 'normal';
  const localMsg = {
    id: 'chat_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    username: currentUser.username,
    fullName: currentUser.fullName || currentUser.username,
    role: currentUser.role,
    channel: activeChatChannel,
    message: text,
    priority,
    pinned: false,
    replyToId: activeChatReplyId,
    createdAt: new Date().toISOString()
  };

  if (isConnectedToBackend && currentUser?.token) {
    try {
      const saved = await apiRequest('/chat', {
        method: 'POST',
        body: JSON.stringify({
          channel: activeChatChannel,
          message: text,
          priority,
          reply_to_id: /^\d+$/.test(String(activeChatReplyId || '')) ? Number(activeChatReplyId) : null
        })
      });
      if (saved && saved.id) {
        localMsg.id = String(saved.id);
        localMsg.createdAt = saved.created_at || localMsg.createdAt;
      }
    } catch (e) {}
  }

  const all = loadChatMessages();
  all.push(localMsg);
  saveChatMessages(all);
  activeChatReplyId = null;
  if (input) input.value = '';
  if (urgentEl) urgentEl.checked = false;

  if (priority === 'urgent') {
    logActivity('create', `Sent urgent management chat broadcast in #${activeChatChannel}`);
    toast('🚨 Urgent broadcast sent to management!', 'success');
  }
  markChatChannelRead(activeChatChannel);
  render();
}

window.setChatReply = function(msgId) {
  activeChatReplyId = msgId;
  render();
  setTimeout(() => document.getElementById('chatMessageInput')?.focus(), 40);
};

window.clearChatReply = function() {
  activeChatReplyId = null;
  render();
};

window.togglePinChatMessage = async function(msgId) {
  if (currentUser?.role !== 'Admin') {
    toast('Only Admin can pin or unpin messages.', 'error');
    return;
  }
  const all = loadChatMessages();
  const target = all.find(m => String(m.id) === String(msgId));
  if (!target) return;
  target.pinned = !target.pinned;
  saveChatMessages(all);

  if (isConnectedToBackend && currentUser?.token && /^\d+$/.test(String(msgId))) {
    apiRequest(`/chat/${msgId}/pin`, { method: 'PATCH' }).catch(() => {});
  }
  toast(target.pinned ? '📌 Message pinned to channel.' : 'Message unpinned.', 'info');
  render();
};

window.deleteChatMessage = async function(msgId) {
  const role = normalizeRole(currentUser?.role);
  if (['Chairman', 'Head of Trustees'].includes(role)) {
    toast('This role has read-only message access and cannot delete messages.', 'error');
    return;
  }
  const all = loadChatMessages();
  const target = all.find(m => String(m.id) === String(msgId));
  if (!target) return;
  if (currentUser?.role !== 'Admin' && target.username !== currentUser?.username) {
    toast('You can only delete your own messages.', 'error');
    return;
  }
  if (!confirm('Delete this chat message?')) return;

  saveChatMessages(all.filter(m => String(m.id) !== String(msgId)));
  if (isConnectedToBackend && currentUser?.token && /^\d+$/.test(String(msgId))) {
    apiRequest(`/chat/${msgId}`, { method: 'DELETE' }).catch(() => {});
  }
  toast('Message deleted.');
  render();
};

window.exportChatTranscript = function() {
  const all = loadChatMessages().filter(m => m.channel === activeChatChannel);
  const lines = all.map(m => `[${formatChatTime(m.createdAt)}] ${m.fullName} (${m.role})${m.priority === 'urgent' ? ' [URGENT]' : ''}: ${m.message}`);
  const blob = new Blob([`# ${db.profile.clubName} — Management Chat (#${activeChatChannel})\n\n` + lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `management-chat-${activeChatChannel}.txt`;
  a.click();
  URL.revokeObjectURL(a.href);
};

window.addEventListener('storage', (e) => {
  if (e.key === CHAT_STORAGE_KEY && currentUser) {
    updateChatUnreadBadge();
    updateNotificationBell(true);
    if (page === 'chat') renderChatFeedOnly();
  }
});

// Start
initApp();
