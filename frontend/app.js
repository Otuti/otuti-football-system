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
      ['jersey', 'Jersey number', 'number'],
      ['position', 'Playing position', 'select', ['Goalkeeper', 'Defender', 'Midfielder', 'Forward', 'Utility']],
      ['team', 'Team / Category', 'select', ['Senior', 'Youth', 'Academy']],
      ['dob', 'Date of birth', 'date'],
      ['phone', 'Phone / Guardian contact', 'tel'],
      ['joined', 'Date joined', 'date'],
      ['status', 'Status', 'select', ['Active', 'Injured', 'Suspended', 'Trial', 'Released']],
      ['notes', 'Medical / contract notes', 'textarea']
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
      ['role', 'Management role', 'select', ['Admin', 'Secretary', 'Treasurer', 'Team Manager', 'Viewer'], 1],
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
    allowedPages: ['dashboard', 'profile', 'members', 'inquiries', 'players', 'academy', 'staff', 'matches', 'activities', 'contributions', 'expenses', 'sponsors', 'reports', 'cms', 'audit', 'users', 'settings'],
    canEdit: ['profile', 'members', 'inquiries', 'players', 'academy', 'staff', 'matches', 'activities', 'contributions', 'expenses', 'sponsors', 'cms', 'users', 'settings']
  },
  treasurer: {
    password: 'DemoTreasurer!2026#',
    fullName: 'Demo Treasurer',
    role: 'Treasurer',
    title: 'Club Treasurer / Finance Officer',
    badgeClass: 'treasurer',
    allowedPages: ['dashboard', 'contributions', 'expenses', 'sponsors', 'reports', 'cms'],
    canEdit: ['contributions', 'expenses', 'sponsors', 'cms']
  },
  manager: {
    password: 'DemoManager!2026#',
    fullName: 'Demo Team Manager',
    role: 'Team Manager',
    title: 'Head Coach / Team Manager',
    badgeClass: 'manager',
    allowedPages: ['dashboard', 'players', 'academy', 'staff', 'matches', 'activities'],
    canEdit: ['players', 'academy', 'staff', 'matches', 'activities']
  },
  secretary: {
    password: 'DemoSecretary!2026#',
    fullName: 'Demo Secretary',
    role: 'Secretary',
    title: 'Secretary General',
    badgeClass: 'secretary',
    allowedPages: ['dashboard', 'profile', 'members', 'inquiries', 'academy', 'activities'],
    canEdit: ['profile', 'members', 'inquiries', 'academy', 'activities']
  },
  viewer: {
    password: 'DemoViewer!2026#',
    fullName: 'Demo Viewer',
    role: 'Viewer',
    title: 'Read-only Viewer',
    badgeClass: 'viewer',
    allowedPages: ['dashboard', 'profile', 'members', 'players', 'academy', 'matches', 'activities'],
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

    // Ensure Admin & Secretary have Inquiries authority
    if (!merged.admin.allowedPages.includes('inquiries')) merged.admin.allowedPages.push('inquiries');
    if (!merged.admin.canEdit.includes('inquiries')) merged.admin.canEdit.push('inquiries');
    if (!merged.secretary.allowedPages.includes('inquiries')) merged.secretary.allowedPages.push('inquiries');
    if (!merged.secretary.canEdit.includes('inquiries')) merged.secretary.canEdit.push('inquiries');

    // Ensure Admin & Technical staff have Academy authority
    if (!merged.admin.allowedPages.includes('academy')) merged.admin.allowedPages.push('academy');
    if (!merged.admin.canEdit.includes('academy')) merged.admin.canEdit.push('academy');
    if (!merged.manager.allowedPages.includes('academy')) merged.manager.allowedPages.push('academy');
    if (!merged.manager.canEdit.includes('academy')) merged.manager.canEdit.push('academy');
    if (!merged.secretary.allowedPages.includes('academy')) merged.secretary.allowedPages.push('academy');
    if (!merged.secretary.canEdit.includes('academy')) merged.secretary.canEdit.push('academy');
    if (!merged.viewer.allowedPages.includes('academy')) merged.viewer.allowedPages.push('academy');

    // Ensure Admin always has CMS authority
    if (!merged.admin.allowedPages.includes('cms')) merged.admin.allowedPages.push('cms');
    if (!merged.admin.canEdit.includes('cms')) merged.admin.canEdit.push('cms');

    // Apply Admin's CMS Delegation Settings
    const delegation = loadCmsDelegation();
    if (delegation.allowSecretary) {
      if (!merged.secretary.allowedPages.includes('cms')) merged.secretary.allowedPages.push('cms');
      if (!merged.secretary.canEdit.includes('cms')) merged.secretary.canEdit.push('cms');
    } else {
      merged.secretary.allowedPages = merged.secretary.allowedPages.filter(p => p !== 'cms');
      merged.secretary.canEdit = merged.secretary.canEdit.filter(p => p !== 'cms');
    }

    if (delegation.allowManager) {
      if (!merged.manager.allowedPages.includes('cms')) merged.manager.allowedPages.push('cms');
      if (!merged.manager.canEdit.includes('cms')) merged.manager.canEdit.push('cms');
    } else {
      merged.manager.allowedPages = merged.manager.allowedPages.filter(p => p !== 'cms');
      merged.manager.canEdit = merged.manager.canEdit.filter(p => p !== 'cms');
    }

    if (delegation.allowTreasurer) {
      if (!merged.treasurer.allowedPages.includes('cms')) merged.treasurer.allowedPages.push('cms');
      if (!merged.treasurer.canEdit.includes('cms')) merged.treasurer.canEdit.push('cms');
    } else {
      merged.treasurer.allowedPages = merged.treasurer.allowedPages.filter(p => p !== 'cms');
      merged.treasurer.canEdit = merged.treasurer.canEdit.filter(p => p !== 'cms');
    }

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
  if (/^(https?:\/\/|\/|\.\/|assets\/|data:image\/(png|jpeg|jpg|gif|webp|svg\+xml);base64,)/i.test(trimmed)) {
    return trimmed;
  }
  return fallback;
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
function canAccessPage(p) {
  if (!currentUser) return false;
  const conf = AUTHORIZED_ACCOUNTS[currentUser.username];
  if (!conf) return false;
  return conf.allowedPages.includes(p);
}

function canEdit(module) {
  if (!currentUser) return false;
  const conf = AUTHORIZED_ACCOUNTS[currentUser.username];
  if (!conf) return false;
  return conf.canEdit.includes(module);
}

// Initialize Application
async function initApp() {
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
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

  // Check existing session
  const session = getSession();
  if (session && session.username && AUTHORIZED_ACCOUNTS[session.username]) {
    currentUser = session;
    showApp();
  } else {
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
  document.getElementById('loginScreen').style.display = 'grid';
  document.getElementById('appContainer').style.display = 'none';
  const pass = document.getElementById('passwordInput');
  if (pass) pass.value = '';
  setPasswordVisibility(false);
}

function showApp() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('appContainer').style.display = 'grid';

  const userConf = AUTHORIZED_ACCOUNTS[currentUser.username] || { role: currentUser.role, badgeClass: 'admin' };

  // Update User Profile in Sidebar
  const avatar = document.getElementById('userAvatar');
  const nameEl = document.getElementById('userFullName');
  const roleTitleEl = document.getElementById('userRoleTitle');
  const roleBadge = document.getElementById('userRoleBadge');

  const names = (currentUser.fullName || currentUser.username).split(' ');
  const initials = names.map(n => n[0]).join('').slice(0, 2).toUpperCase();

  if (avatar) avatar.textContent = initials;
  if (nameEl) nameEl.textContent = currentUser.fullName;
  if (roleTitleEl) roleTitleEl.textContent = currentUser.title || currentUser.role;
  if (roleBadge) {
    roleBadge.textContent = currentUser.role;
    roleBadge.className = 'role-badge ' + (userConf.badgeClass || 'admin');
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
  setPage('dashboard');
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
    const userKey = username.trim().toLowerCase();

    // If Laravel API backend is reachable, authenticate via Sanctum API first
    if (isConnectedToBackend) {
      try {
        const resp = await apiRequest('/login', {
          method: 'POST',
          body: JSON.stringify({ username: userKey, password })
        });
        if (resp && resp.token && resp.user) {
          const localConf = AUTHORIZED_ACCOUNTS[resp.user.username] || AUTHORIZED_ACCOUNTS[userKey] || {
            role: resp.user.role,
            title: resp.user.department || resp.user.role,
            badgeClass: (resp.user.role || 'viewer').toLowerCase().replace(/\s+/g, '')
          };
          setSession({
            id: resp.user.id,
            username: resp.user.username,
            fullName: resp.user.full_name || resp.user.username,
            role: resp.user.role,
            title: localConf.title || resp.user.department || resp.user.role,
            badgeClass: localConf.badgeClass || 'admin',
            token: resp.token
          });
          logActivity('login', `User @${resp.user.username} (${resp.user.full_name} - ${resp.user.role}) signed in via Laravel API`);
          toast(`Welcome back, ${resp.user.full_name}!`, 'success');
          await syncFromBackend();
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

    const acc = AUTHORIZED_ACCOUNTS[userKey];

    // Must match authorized user and exact password
    if (!acc) {
      errBox.textContent = 'Unauthorized username. Access is restricted to registered club officials.';
      errBox.style.display = 'block';
      return;
    }

    if (acc.password !== password) {
      errBox.textContent = 'Incorrect password. You cannot log in using another user\'s credentials.';
      errBox.style.display = 'block';
      return;
    }

    // Set session
    setSession({
      username: userKey,
      fullName: acc.fullName,
      role: acc.role,
      title: acc.title,
      badgeClass: acc.badgeClass
    });

    logActivity('login', `User @${userKey} (${acc.fullName} - ${acc.role}) signed in`);
    toast(`Welcome back, ${acc.fullName}!`, 'success');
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
      if (Array.isArray(rows) && rows.length) {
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
    supportType: 'support_type'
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

// Event Listeners Setup
function setupEventListeners() {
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
  if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);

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
    if (currentUser) updateNotificationBell(true);
  }, 30000);
}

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
  else if (page === 'profile') root.innerHTML = profileHTML();
  else if (page === 'inquiries') root.innerHTML = inquiriesHTML();
  else if (page === 'reports') root.innerHTML = reportsHTML();
  else if (page === 'audit') root.innerHTML = auditLogHTML();
  else if (page === 'settings') root.innerHTML = settingsHTML();
  else if (page === 'cms') root.innerHTML = cmsHTML();
  else root.innerHTML = moduleHTML(page);

  wireCommon();
  wirePage();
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
  const r = currentUser.role;

  if (r === 'Treasurer') {
    return treasurerDashboardHTML();
  } else if (r === 'Team Manager') {
    return managerDashboardHTML();
  } else if (r === 'Secretary') {
    return secretaryDashboardHTML();
  } else if (r === 'Viewer') {
    return viewerDashboardHTML();
  } else {
    return superAdminDashboardHTML();
  }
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

// 1. Super Admin / CEO Dashboard (Full Oversight + Brand/SEO Identity + Live Alarms)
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
        <div class="kpi-label">Contributions Received</div>
        <div class="kpi-value" style="font-size:21px">${fmtMoney(received)}</div>
        <div class="kpi-note">${fmtMoney(allOutstanding())} outstanding pledges</div>
      </div>
      <div class="kpi gold">
        <div class="kpi-label">Net Club Balance</div>
        <div class="kpi-value" style="font-size:21px">${fmtMoney(balance())}</div>
        <div class="kpi-note">${pendingAcademy} pending academy trial(s)</div>
      </div>
    </div>

    <!-- Quick Actions -->
    <section class="panel">
      <div class="panel-head">
        <h3>Executive Actions</h3>
        <span class="muted" style="font-size:10px">Manage any club department</span>
      </div>
      <div class="quick-grid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">
        <button class="quick-btn" data-new="contributions"><span>＋</span>Record Contribution</button>
        <button class="quick-btn" onclick="goToCmsDonations()" style="border-color:#16a34a;background:#f0fdf4"><span>💳</span>Donation & Bank Accounts</button>
        <button class="quick-btn" data-new="expenses"><span>▤</span>Approve Expense</button>
        <button class="quick-btn" data-new="players"><span>♟</span>Register Player</button>
        <button class="quick-btn" data-new="matches"><span>⚽</span>Schedule Match</button>
        <button class="quick-btn" onclick="openCreateAlarmModal()" style="border-color:#d97706;background:#fffbeb"><span>⏰</span>Set Club Alarm</button>
        <button class="quick-btn" onclick="goToCmsMatchCenter()" style="border-color:#0284c7;background:#f0f9ff"><span>⚽</span>Match Center & Fixtures</button>
        <button class="quick-btn" onclick="goToCmsSocial()" style="border-color:#1877f2;background:#f0f7ff"><span>🌐</span>Social Media Channels</button>
        <button class="quick-btn" onclick="goToCmsBulletins()" style="border-color:#e21d2b;background:#fff5f5"><span>📣</span>Front-End Bulletins</button>
        <button class="quick-btn" id="adminQuickResetPass" style="border-color:#e21d2b;background:#fff9f9"><span>🔑</span>Reset User Password</button>
      </div>
    </section>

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
              <div class="seo-serp-url">${esc(window.location.origin === 'null' ? 'https://otuti.github.io/otuti-football-system/' : window.location.origin + '/')}</div>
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

  return `
    <div class="page-heading">
      <div>
        <h2>Welcome, ${esc(currentUser.fullName)}</h2>
        <p>💰 ${esc(currentUser.title)} · Financial Operations & Budget Department</p>
      </div>
      <div class="heading-actions">
        <span class="status-chip" style="background:#e8f7ef;color:#138b58;border-color:#b9e7cc">
          <span class="live-dot" style="background:#138b58"></span> Treasury Permissions Active
        </span>
      </div>
    </div>

    <!-- Treasury KPIs -->
    <div class="kpi-grid">
      <div class="kpi green">
        <div class="kpi-label">Contributions Received</div>
        <div class="kpi-value" style="font-size:21px">${fmtMoney(received)}</div>
        <div class="kpi-note">${fmtMoney(pledged)} total pledged</div>
      </div>
      <div class="kpi red">
        <div class="kpi-label">Outstanding Pledges</div>
        <div class="kpi-value" style="font-size:21px">${fmtMoney(allOutstanding())}</div>
        <div class="kpi-note">Pending collection</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Total Expenses</div>
        <div class="kpi-value" style="font-size:21px">${fmtMoney(totalExp)}</div>
        <div class="kpi-note">${db.expenses.length} expense vouchers</div>
      </div>
      <div class="kpi gold">
        <div class="kpi-label">Net Club Balance</div>
        <div class="kpi-value" style="font-size:21px">${fmtMoney(netBal)}</div>
        <div class="kpi-note">Cash & Bank recorded surplus</div>
      </div>
    </div>

    <!-- Treasury Quick Actions -->
    <section class="panel">
      <div class="panel-head"><h3>Financial Actions</h3></div>
      <div class="quick-grid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">
        <button class="quick-btn" data-new="contributions"><span>＋</span>Record Contribution</button>
        <button class="quick-btn" onclick="goToCmsDonations()" style="border-color:#16a34a;background:#f0fdf4"><span>💳</span>Donation & Bank Accounts</button>
        <button class="quick-btn" data-new="expenses"><span>▤</span>Record Expense Voucher</button>
        <button class="quick-btn" data-new="sponsors"><span>🤝</span>Add Sponsor Commitment</button>
        <button class="quick-btn" data-goto="reports"><span>▥</span>Generate Financial Report</button>
      </div>
    </section>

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
        <button class="quick-btn" data-new="staff"><span>♧</span>Add Technical Staff</button>
        <button class="quick-btn" data-new="activities"><span>▤</span>Plan Training / Camp</button>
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
  const total = key === 'contributions' ? db.contributions.reduce((a, r) => a + num(r.paid), 0) : key === 'expenses' ? totalExpenses() : null;
  const editable = canEdit(key);

  return `
    <div class="page-heading">
      <div>
        <h2>${s.icon} ${s.label}</h2>
        <p>Manage, search, edit and export your ${s.label.toLowerCase()} records.</p>
      </div>
      <div class="heading-actions">
        ${key === 'contributions' ? `
          <button class="btn green" onclick="goToCmsDonations()" style="background:#16a34a;color:#fff;border-color:#15803d;display:inline-flex;align-items:center;gap:6px"><span>💳</span> Public Bank & MoMo Accounts ↗</button>
        ` : ''}
        ${key === 'matches' ? `
          <button class="btn blue" onclick="goToCmsMatchCenter()">⚽ Public Match Center & Fixtures ↗</button>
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
        <div class="kpi"><div class="kpi-label">Total Pledged</div><div class="kpi-value" style="font-size:21px">${fmtMoney(db.contributions.reduce((a, r) => a + num(r.amount), 0))}</div></div>
        <div class="kpi green"><div class="kpi-label">Received</div><div class="kpi-value" style="font-size:21px">${fmtMoney(total)}</div></div>
        <div class="kpi red"><div class="kpi-label">Outstanding</div><div class="kpi-value" style="font-size:21px">${fmtMoney(allOutstanding())}</div></div>
        <div class="kpi gold"><div class="kpi-label">Contributions</div><div class="kpi-value">${db.contributions.length}</div></div>
      </div>` : ''}

    ${key === 'expenses' ? `
      <div class="kpi-grid">
        <div class="kpi red"><div class="kpi-label">Total Recorded Expenses</div><div class="kpi-value" style="font-size:21px">${fmtMoney(total)}</div></div>
        <div class="kpi"><div class="kpi-label">Expense Records</div><div class="kpi-value">${db.expenses.length}</div></div>
      </div>` : ''}

    ${key === 'users' ? `
      <div class="kpi-grid">
        <div class="kpi"><div class="kpi-label">Management & User Records</div><div class="kpi-value">${db.users.length}</div><div class="kpi-note">People registered for system access</div></div>
        <div class="kpi green"><div class="kpi-label">Active</div><div class="kpi-value">${db.users.filter(x => x.status === 'Active').length}</div></div>
        <div class="kpi gold"><div class="kpi-label">Pending</div><div class="kpi-value">${db.users.filter(x => x.status === 'Pending').length}</div></div>
        <div class="kpi red"><div class="kpi-label">Suspended</div><div class="kpi-value">${db.users.filter(x => x.status === 'Suspended').length}</div></div>
      </div>` : ''}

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
              ${key === 'contributions' ? `<button class="icon-btn" data-receipt="${r.id}">Receipt</button>` : ''}
              ${key === 'academy' && editable ? `<button class="icon-btn" style="color:#0369a1;font-weight:700" onclick="promoteToSenior('${r.id}')" title="Promote to Senior First Team Squad">⬆️ Promote</button>` : ''}
              ${key === 'users' && currentUser?.role === 'Admin' ? `<button class="icon-btn" data-reset-pass="${esc(r.username || '')}" title="Reset Password for this user">🔑 Reset Password</button>` : ''}
              ${editable ? `<button class="icon-btn delete" data-delete="${key}" data-id="${r.id}">Delete</button>` : `<span class="muted" style="font-size:10px">Read only</span>`}
            </td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

// System Audit Log View (Super Admin / CEO Only)
function auditLogHTML() {
  if (currentUser.role !== 'Admin') return accessDeniedHTML();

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
      <div class="kpi green"><div class="kpi-label">Contribution Income Received</div><div class="kpi-value" style="font-size:20px">${fmtMoney(paid)}</div></div>
      <div class="kpi"><div class="kpi-label">Sponsor Support Received</div><div class="kpi-value" style="font-size:20px">${fmtMoney(sponsorReceived)}</div></div>
      <div class="kpi red"><div class="kpi-label">Total Expenses</div><div class="kpi-value" style="font-size:20px">${fmtMoney(totalExpenses())}</div></div>
      <div class="kpi gold"><div class="kpi-label">Net Recorded Balance</div><div class="kpi-value" style="font-size:20px">${fmtMoney(balance())}</div></div>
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
  if (currentUser.role !== 'Admin') return accessDeniedHTML();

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
  if (changeMyPassBtn) changeMyPassBtn.addEventListener('click', openChangeMyPasswordModal);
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
}

// Super Admin Password Reset Authority
function openResetPasswordModal(targetUsername = '') {
  if (currentUser?.role !== 'Admin') {
    toast('Only Super Admin / CEO has authority to reset user passwords.', 'error');
    return;
  }

  const userOptions = Object.entries(AUTHORIZED_ACCOUNTS)
    .map(([u, d]) => `<option value="${esc(u)}" ${u === targetUsername ? 'selected' : ''}>${esc(d.fullName)} (@${esc(u)}) - ${esc(d.role)}</option>`)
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
            <b>Super Admin Authority:</b> Use this tool to change or reset passwords for club officials who forgot their login credentials.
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
    const u = document.getElementById('resetTargetUser').value;
    const newPass = document.getElementById('newPasswordInput').value.trim();

    if (!newPass || newPass.length < 8) {
      toast('Password must be at least 8 characters long.', 'error');
      return;
    }

    if (AUTHORIZED_ACCOUNTS[u]) {
      AUTHORIZED_ACCOUNTS[u].password = newPass;
      saveAccounts();

      logActivity('update', `Super Admin (${currentUser.fullName}) reset password for user @${u} (${AUTHORIZED_ACCOUNTS[u].fullName})`);
      close();
      toast(`Password for @${u} (${AUTHORIZED_ACCOUNTS[u].fullName}) has been reset to: ${newPass}`, 'success');
      render();
    }
  });
}

// Change Own Password (For Super Admin and logged-in officials)
function openChangeMyPasswordModal() {
  if (!currentUser) return;
  const username = currentUser.username;
  const acc = AUTHORIZED_ACCOUNTS[username];
  if (!acc) return;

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

  document.getElementById('changeMyPassForm').addEventListener('submit', e => {
    e.preventDefault();
    const curr = document.getElementById('currentPassInput').value;
    const newP = document.getElementById('newOwnPassInput').value;
    const confP = document.getElementById('confirmOwnPassInput').value;

    if (acc.password !== curr) {
      toast('Current password does not match. Please verify your current password.', 'error');
      return;
    }

    if (newP !== confP) {
      toast('New passwords do not match. Please re-enter carefully.', 'error');
      return;
    }

    if (newP.length < 6) {
      toast('Password must be at least 6 characters long.', 'error');
      return;
    }

    // Update and persist password
    acc.password = newP;
    AUTHORIZED_ACCOUNTS[username].password = newP;
    saveAccounts();

    logActivity('update', `User @${username} (${currentUser.fullName}) updated their own login password`);
    close();
    toast('Your password has been updated successfully! Remember it for your next sign-in.', 'success');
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

  const modal = document.getElementById('modalRoot');
  modal.innerHTML = `
    <div class="modal-backdrop" id="modalBackdrop">
      <section class="modal">
        <div class="modal-head">
          <h3>${recordId ? 'Edit' : 'Add'} ${esc(s.singular)}</h3>
          <button class="btn light" type="button" id="closeModal">✕ Close</button>
        </div>
        <form id="recordForm">
          <div class="form-grid">${fields}</div>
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

  document.getElementById('recordForm').addEventListener('submit', async e => {
    e.preventDefault();
    const obj = { ...(old || {}), id: old?.id || id() };
    for (const [k, v] of new FormData(e.target)) obj[k] = v;

    if (key === 'contributions') {
      obj.amount = num(obj.amount);
      obj.paid = num(obj.paid);
      obj.status = obj.paid >= obj.amount ? 'Paid' : obj.paid > 0 ? 'Partially paid' : obj.status || 'Pledged';
    }
    if (key === 'sponsors') {
      obj.pledged = num(obj.pledged);
      obj.received = num(obj.received);
    }
    if (key === 'matches') {
      if (obj.daystarGoals !== '' && obj.opponentGoals !== '' && obj.status === 'Scheduled') obj.status = 'Played';
    }
    if (key === 'expenses') obj.amount = num(obj.amount);

    const idx = db[key].findIndex(r => r.id === obj.id);
    if (idx >= 0) db[key][idx] = obj;
    else db[key].push(obj);

    saveDB();
    if (isConnectedToBackend && currentUser?.token && key !== 'users') {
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
    close();
    render();
    toast(`${s.singular} ${recordId ? 'updated' : 'saved'} successfully.`, 'success');
  });
}

async function deleteRecord(key, recordId) {
  if (!canEdit(key)) {
    toast(`Your role does not have permission to delete from ${key}.`, 'error');
    return;
  }
  const row = db[key].find(r => r.id === recordId);
  if (!row) return;
  if (confirm(`Delete this ${SCHEMAS[key].singular.toLowerCase()} record?`)) {
    db[key] = db[key].filter(r => r.id !== recordId);
    saveDB();
    if (isConnectedToBackend && currentUser?.token && /^\d+$/.test(String(recordId))) {
      apiRequest(`/${key}/${recordId}`, { method: 'DELETE' }).catch(() => {});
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
    { id: 'fix_1', date: 'Nov 14, 2026 · 4:00 PM', homeTeam: 'Daystar United', awayTeam: 'Arua Hill Youth', venue: 'Alua Primary Playground (Home)', comp: 'West Nile Regional League', status: 'Upcoming' },
    { id: 'fix_2', date: 'Nov 21, 2026 · 4:00 PM', homeTeam: 'Onduparaka Junior', awayTeam: 'Daystar United', venue: 'Greenlight Stadium Annex (Away)', comp: 'West Nile Regional League', status: 'Upcoming' },
    { id: 'fix_3', date: 'Nov 28, 2026 · 4:00 PM', homeTeam: 'Daystar United', awayTeam: 'Total FC', venue: 'Alua Primary Playground (Home)', comp: 'West Nile Regional League', status: 'Upcoming' },
    { id: 'fix_4', date: 'Dec 05, 2026 · 4:00 PM', homeTeam: 'Koboko Rising Stars', awayTeam: 'Daystar United', venue: 'Koboko Boma Ground (Away)', comp: 'West Nile Regional League', status: 'Upcoming' },
    { id: 'fix_5', date: 'Nov 10, 2026', homeTeam: 'Daystar United', awayTeam: 'Nebbi Central', score: '2 - 1', venue: 'Alua Primary Playground', comp: 'West Nile Regional League', status: 'Played', scorers: 'D. Aliga 74\', E. Drani 88\'' },
    { id: 'fix_6', date: 'Oct 28, 2026', homeTeam: 'Paidha Black Angels Dev', awayTeam: 'Daystar United', score: '0 - 1', venue: 'Zombo District Ground', comp: 'West Nile Regional League', status: 'Played', scorers: 'R. Otuti 52\'' },
    { id: 'fix_7', date: 'Oct 15, 2026', homeTeam: 'Daystar United', awayTeam: 'Moyo Town Council', score: '3 - 0', venue: 'Alua Primary Playground', comp: 'West Nile Regional League', status: 'Played', scorers: 'D. Aliga 14\', 68\', R. Otuti 81\'' }
  ],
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

function loadPublicContent() {
  try {
    const raw = localStorage.getItem(PUBLIC_CONTENT_KEY);
    if (!raw) {
      localStorage.setItem(PUBLIC_CONTENT_KEY, JSON.stringify(DEFAULT_PUBLIC_CONTENT_SEED));
      return { ...DEFAULT_PUBLIC_CONTENT_SEED };
    }
    const parsed = JSON.parse(raw);
    return {
      ...parsed,
      stories: parsed.stories && parsed.stories.length ? parsed.stories : DEFAULT_PUBLIC_CONTENT_SEED.stories,
      matchCenter: parsed.matchCenter || DEFAULT_PUBLIC_CONTENT_SEED.matchCenter,
      latestResult: parsed.latestResult || DEFAULT_PUBLIC_CONTENT_SEED.latestResult,
      fixtures: parsed.fixtures && parsed.fixtures.length ? parsed.fixtures : DEFAULT_PUBLIC_CONTENT_SEED.fixtures,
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
  } catch (e) {
    console.error('Failed to save public content', e);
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
            <div class="panel-sub">Stories are published instantly to the public website with interactive categories and reading modal.</div>
          </div>
          <button class="btn red" id="openCreateStoryInnerBtn">+ Publish New Story</button>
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
              <label>Home Team *</label>
              <input type="text" id="mcHome" value="${esc(mc.homeTeam)}" required>
            </div>
            <div class="field">
              <label>Away Opponent Team *</label>
              <input type="text" id="mcAway" value="${esc(mc.awayTeam)}" required placeholder="e.g. Arua Hill Youth">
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
            <div class="panel-sub">Manage the list of scheduled season fixtures displayed under "Upcoming Fixtures" on the public website.</div>
          </div>
          <button type="button" class="btn red" onclick="openFixtureModal()">＋ Add Upcoming Fixture</button>
        </div>
        <div style="margin-top:14px">
          ${(content.fixtures || []).filter(f => f.status === 'Upcoming').length ? `
            <div style="display:flex;flex-direction:column;gap:10px">
              ${(content.fixtures || []).filter(f => f.status === 'Upcoming').map(f => `
                <div class="cms-card" style="align-items:center;padding:12px 14px">
                  <div style="width:140px;flex-shrink:0">
                    <b style="font-size:12px;color:var(--navy);display:block">🗓️ ${esc(f.date)}</b>
                    <small style="font-size:10px;color:var(--muted)">${esc(f.comp)}</small>
                  </div>
                  <div style="flex:1;min-width:0;padding:0 10px">
                    <b style="font-size:14px;color:var(--navy)">${esc(f.homeTeam)} <span style="background:var(--red);color:#fff;font-size:10px;padding:2px 6px;border-radius:4px;margin:0 4px">VS</span> ${esc(f.awayTeam)}</b>
                    <div style="font-size:11px;color:var(--muted);margin-top:2px">📍 ${esc(f.venue)}</div>
                  </div>
                  <div style="display:flex;gap:6px;flex-shrink:0">
                    <button type="button" class="btn light small" onclick="openFixtureModal('${esc(f.id)}')">✏️ Edit</button>
                    <button type="button" class="btn blue light small" onclick="markFixtureAsPlayed('${esc(f.id)}')">✅ Enter Score</button>
                    <button type="button" class="btn red light small" onclick="deleteFixture('${esc(f.id)}')">🗑️</button>
                  </div>
                </div>
              `).join('')}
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
            <div class="panel-sub">Manage completed match scorecards, final goals, and goalscorers displayed on the public site.</div>
          </div>
          <button type="button" class="btn red" onclick="openResultModal()">＋ Add Match Result / Scorecard</button>
        </div>
        <div style="margin-top:14px">
          ${(content.fixtures || []).filter(f => f.status === 'Played').length ? `
            <div style="display:flex;flex-direction:column;gap:10px">
              ${(content.fixtures || []).filter(f => f.status === 'Played').map(f => `
                <div class="cms-card" style="align-items:center;padding:12px 14px">
                  <div style="width:110px;flex-shrink:0">
                    <b style="font-size:12px;color:var(--navy);display:block">📅 ${esc(f.date)}</b>
                    <span style="font-size:10px;background:#fef3c7;color:#b45309;padding:2px 6px;border-radius:3px;font-weight:700">FULL TIME</span>
                  </div>
                  <div style="flex:1;min-width:0;padding:0 10px">
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                      <b style="font-size:14px;color:var(--navy)">${esc(f.homeTeam)}</b>
                      <span style="background:var(--red);color:#fff;font-size:13px;font-weight:900;padding:2px 8px;border-radius:4px">${esc(f.score || '0 - 0')}</span>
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
                </div>
              `).join('')}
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
            <div class="panel-sub">Directly edit the league standings table shown to fans on the public website.</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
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
    mcForm.onsubmit = (e) => {
      e.preventDefault();
      saveMatchCenterForm();
    };
  }

  // Standings table actions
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
                  <input type="url" id="storyImageUrl" value="${esc(story?.image || 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=1200&auto=format&fit=crop')}" required placeholder="https://...">
                </div>
              </div>
              <div class="img-preview-box">
                <small style="display:block;margin-bottom:6px;font-weight:700;color:var(--muted)">Live Image Preview</small>
                <img id="storyImagePreview" src="${esc(story?.image || 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=1200&auto=format&fit=crop')}" style="max-height:140px;margin:0 auto;border-radius:6px;object-fit:cover;display:block">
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
            <button type="submit" class="btn red">${isEdit ? 'Save Story Changes' : 'Publish to Public Website'}</button>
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

  // Live image preview & file reader
  const imgUrlInput = document.getElementById('storyImageUrl');
  const imgFileInput = document.getElementById('storyImageFile');
  const imgPreview = document.getElementById('storyImagePreview');

  if (imgUrlInput && imgPreview) {
    imgUrlInput.oninput = () => {
      imgPreview.src = safeUrl(imgUrlInput.value, 'assets/daystar-crest.svg');
    };
  }

  if (imgFileInput && imgPreview && imgUrlInput) {
    imgFileInput.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          imgUrlInput.value = ev.target.result;
          imgPreview.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      }
    };
  }

  // Handle Form Submit
  const form = document.getElementById('storyModalForm');
  if (form) {
    form.onsubmit = (e) => {
      e.preventDefault();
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
          targetStory.image = safeUrl(image, 'assets/daystar-crest.svg');
          targetStory.excerpt = excerpt;
          targetStory.paragraphs = paragraphs;
        }
        logActivity('update', `Updated public story: "${title}"`);
        toast('Story updated successfully on the public website!', 'success');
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
          image: safeUrl(image, 'assets/daystar-crest.svg'),
          excerpt,
          paragraphs
        };
        contentData.stories.unshift(newStory);
        logActivity('create', `Published new public story: "${title}"`);
        toast('New story published to the public website!', 'success');
      }

      savePublicContent(contentData);
      closeModalFn();
      render();
      if (!isEdit && newStory) {
        openSocialBroadcastModal(newStory.id, true);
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

// Set a story as the Breaking Hero story
function setHeroStory(storyId) {
  const content = loadPublicContent();
  const target = content.stories.find(s => s.id === storyId);
  if (!target) return;

  content.stories.forEach(s => s.isHero = false);
  target.isHero = true;

  savePublicContent(content);
  logActivity('update', `Set "${target.title}" as Breaking Hero banner on public site`);
  toast(`"${target.title}" is now the Featured Breaking Story on the homepage!`, 'success');
  render();
}

// Delete a story with confirmation
function deleteStory(storyId) {
  const content = loadPublicContent();
  const target = content.stories.find(s => s.id === storyId);
  if (!target) return;

  if (confirm(`Are you sure you want to delete the story: "${target.title}" from the public website?`)) {
    content.stories = content.stories.filter(s => s.id !== storyId);
    if (target.isHero && content.stories.length > 0) {
      content.stories[0].isHero = true;
    }
    savePublicContent(content);
    logActivity('delete', `Deleted story from public website: "${target.title}"`);
    toast('Story removed from public website.', 'info');
    render();
  }
}

// Save Match Center Form
function saveMatchCenterForm() {
  const content = loadPublicContent();
  const badgeEl = document.getElementById('mcBadge');

  content.matchCenter = {
    badge: badgeEl ? badgeEl.value.trim() : 'MATCHDAY 15',
    competition: document.getElementById('mcComp').value.trim(),
    homeTeam: document.getElementById('mcHome').value.trim(),
    homeCrest: 'assets/daystar-logo.png',
    awayTeam: document.getElementById('mcAway').value.trim(),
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

// 1. Fixture Modal (Add or Edit upcoming fixture)
function openFixtureModal(fixtureId = null) {
  const content = loadPublicContent();
  const f = fixtureId ? (content.fixtures || []).find(x => x.id === fixtureId) : null;
  const isEdit = !!f;

  const modal = document.getElementById('modalRoot');
  modal.innerHTML = `
    <div class="modal-backdrop" id="modalBackdrop">
      <section class="modal" style="max-width:540px">
        <div class="modal-head">
          <h3>${isEdit ? '✏️ Edit Upcoming Fixture' : '📅 Schedule New Upcoming Fixture'}</h3>
          <button class="btn light" type="button" id="closeFixtureModal">✕ Close</button>
        </div>
        <form id="fixtureModalForm">
          <div class="notice" style="margin-bottom:14px">
            <b>Public Fixtures Schedule:</b> Fixtures saved here appear under "Upcoming Fixtures" on <a href="fixtures.html" target="_blank" style="color:var(--navy);font-weight:700">fixtures.html</a>.
          </div>
          <div class="form-grid" style="grid-template-columns:1fr 1fr;gap:12px">
            <div class="field full">
              <label>Match Date & Kickoff Time *</label>
              <input type="text" id="fixDate" value="${esc(f?.date || '')}" required placeholder="e.g. Nov 28, 2026 · 4:00 PM">
            </div>
            <div class="field full">
              <label>Competition Name *</label>
              <input type="text" id="fixComp" value="${esc(f?.comp || 'West Nile Regional League')}" required>
            </div>
            <div class="field">
              <label>Home Team *</label>
              <input type="text" id="fixHome" value="${esc(f?.homeTeam || 'Daystar United')}" required>
            </div>
            <div class="field">
              <label>Away Team *</label>
              <input type="text" id="fixAway" value="${esc(f?.awayTeam || '')}" required placeholder="e.g. Total FC">
            </div>
            <div class="field full">
              <label>Venue (e.g. Pitch name & Home/Away tag) *</label>
              <input type="text" id="fixVenue" value="${esc(f?.venue || 'Alua Primary Playground (Home)')}" required>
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

  document.getElementById('fixtureModalForm').onsubmit = (e) => {
    e.preventDefault();
    const contentData = loadPublicContent();
    if (!contentData.fixtures) contentData.fixtures = [];

    const fixObj = {
      id: f?.id || 'fix_' + Date.now(),
      date: document.getElementById('fixDate').value.trim(),
      comp: document.getElementById('fixComp').value.trim(),
      homeTeam: document.getElementById('fixHome').value.trim(),
      awayTeam: document.getElementById('fixAway').value.trim(),
      venue: document.getElementById('fixVenue').value.trim(),
      status: 'Upcoming'
    };

    if (isEdit) {
      const idx = contentData.fixtures.findIndex(x => x.id === f.id);
      if (idx !== -1) contentData.fixtures[idx] = fixObj;
      logActivity('update', `Updated fixture: ${fixObj.homeTeam} vs ${fixObj.awayTeam}`);
      toast('Fixture updated successfully on public site!', 'success');
    } else {
      contentData.fixtures.unshift(fixObj);
      logActivity('create', `Scheduled new upcoming fixture: ${fixObj.homeTeam} vs ${fixObj.awayTeam}`);
      toast('New fixture added to public schedule!', 'success');
    }

    savePublicContent(contentData);
    closeFn();
    render();
  };
}

// 2. Result Modal (Add or Edit match result scorecard)
function openResultModal(resultId = null) {
  const content = loadPublicContent();
  const f = resultId ? (content.fixtures || []).find(x => x.id === resultId) : null;
  const isEdit = !!f;

  const modal = document.getElementById('modalRoot');
  modal.innerHTML = `
    <div class="modal-backdrop" id="modalBackdrop">
      <section class="modal" style="max-width:560px">
        <div class="modal-head">
          <h3>${isEdit ? '✏️ Edit Match Result & Scorecard' : '🏁 Publish New Match Result & Scorecard'}</h3>
          <button class="btn light" type="button" id="closeResultModal">✕ Close</button>
        </div>
        <form id="resultModalForm">
          <div class="notice" style="margin-bottom:14px">
            <b>Public Results & Scorecards:</b> Results saved here appear under "Recent Match Results" on <a href="fixtures.html" target="_blank" style="color:var(--navy);font-weight:700">fixtures.html</a> and the homepage sidebar.
          </div>
          <div class="form-grid" style="grid-template-columns:1fr 1fr;gap:12px">
            <div class="field">
              <label>Match Date *</label>
              <input type="text" id="resDate" value="${esc(f?.date || '')}" required placeholder="e.g. Nov 10, 2026">
            </div>
            <div class="field">
              <label>Competition *</label>
              <input type="text" id="resComp" value="${esc(f?.comp || 'West Nile Regional League')}" required>
            </div>
            <div class="field">
              <label>Home Team *</label>
              <input type="text" id="resHome" value="${esc(f?.homeTeam || 'Daystar United')}" required>
            </div>
            <div class="field">
              <label>Away Team *</label>
              <input type="text" id="resAway" value="${esc(f?.awayTeam || '')}" required placeholder="e.g. Nebbi Central">
            </div>
            <div class="field">
              <label>Final Score (e.g. 2 - 1) *</label>
              <input type="text" id="resScore" value="${esc(f?.score || '2 - 1')}" required placeholder="e.g. 2 - 1">
            </div>
            <div class="field">
              <label>Match Venue *</label>
              <input type="text" id="resVenue" value="${esc(f?.venue || 'Alua Primary Playground')}" required>
            </div>
            <div class="field full">
              <label>Goalscorers Commentary *</label>
              <input type="text" id="resScorers" value="${esc(f?.scorers || '')}" placeholder="e.g. D. Aliga 74', E. Drani 88' (Daystar) | O. Patrick 31' (Nebbi)">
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

  document.getElementById('resultModalForm').onsubmit = (e) => {
    e.preventDefault();
    const contentData = loadPublicContent();
    if (!contentData.fixtures) contentData.fixtures = [];

    const resObj = {
      id: f?.id || 'res_' + Date.now(),
      date: document.getElementById('resDate').value.trim(),
      comp: document.getElementById('resComp').value.trim(),
      homeTeam: document.getElementById('resHome').value.trim(),
      awayTeam: document.getElementById('resAway').value.trim(),
      score: document.getElementById('resScore').value.trim(),
      venue: document.getElementById('resVenue').value.trim(),
      scorers: document.getElementById('resScorers').value.trim(),
      status: 'Played'
    };

    if (isEdit) {
      const idx = contentData.fixtures.findIndex(x => x.id === f.id);
      if (idx !== -1) contentData.fixtures[idx] = resObj;
      logActivity('update', `Updated match result: ${resObj.homeTeam} ${resObj.score} ${resObj.awayTeam}`);
      toast('Match result updated successfully!', 'success');
    } else {
      contentData.fixtures.unshift(resObj);
      logActivity('create', `Published match result: ${resObj.homeTeam} ${resObj.score} ${resObj.awayTeam}`);
      toast('Match scorecard published to public website!', 'success');
    }

    // Also update contentData.latestResult if this involves Daystar United
    if (resObj.homeTeam.includes('Daystar') || resObj.awayTeam.includes('Daystar')) {
      const scoreParts = resObj.score.split('-').map(s => s.trim());
      contentData.latestResult = {
        homeTeam: resObj.homeTeam,
        homeScore: scoreParts[0] || '0',
        awayTeam: resObj.awayTeam,
        awayScore: scoreParts[1] || '0',
        scorers: resObj.scorers
      };
    }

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
    content.fixtures = content.fixtures.filter(x => x.id !== fixtureId);
    savePublicContent(content);
    logActivity('delete', `Deleted match record: ${f.homeTeam} vs ${f.awayTeam}`);
    toast('Match record deleted from public fixtures.', 'info');
    render();
  }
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

// Start
initApp();
