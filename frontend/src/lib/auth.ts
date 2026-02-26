// Local authentication layer for Kuber Panel
// Uses localStorage to persist sessions

export const ADMIN_EMAIL = 'teamofindia97@gmail.com';
export const ADMIN_PASSWORD = 'Admin@123';

export interface AuthSession {
  email: string;
  name: string;
  isAdmin: boolean;
  isActivated: boolean;
  loginTime: number;
}

export interface RegisteredUser {
  email: string;
  password: string;
  name: string;
  isActivated: boolean;
  activationStatus: 'inactive' | 'pending_confirmation' | 'confirmed';
  registeredAt: number;
  pendingCode?: string;
}

const SESSION_KEY = 'kuber_session';
const USERS_KEY = 'kuber_users';
const BANK_ACCOUNTS_KEY = 'kuber_bank_accounts';
const INVESTMENTS_KEY = 'kuber_investments';
const WITHDRAWALS_KEY = 'kuber_withdrawals';
const ACTIVATION_CODES_KEY = 'kuber_activation_codes';
const SUPPORT_CONTACTS_KEY = 'kuber_support_contacts';

// Session management
export function getAuthSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export function setAuthSession(session: AuthSession): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearAuthSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function isAdminSession(session: AuthSession): boolean {
  return session.isAdmin;
}

// User management
export function getRegisteredUsers(): RegisteredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const users = JSON.parse(raw) as RegisteredUser[];
    // Migrate old users that don't have activationStatus
    return users.map(u => ({
      ...u,
      activationStatus: u.activationStatus ?? (u.isActivated ? 'confirmed' : 'inactive'),
    }));
  } catch {
    return [];
  }
}

export function saveRegisteredUsers(users: RegisteredUser[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function registerUser(email: string, password: string, name: string): { success: boolean; error?: string } {
  const users = getRegisteredUsers();
  const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return { success: false, error: 'Email already registered. Please login.' };
  }
  const newUser: RegisteredUser = {
    email: email.toLowerCase(),
    password,
    name,
    isActivated: false,
    activationStatus: 'inactive',
    registeredAt: Date.now(),
  };
  users.push(newUser);
  saveRegisteredUsers(users);
  return { success: true };
}

export function loginUser(email: string, password: string): { success: boolean; session?: AuthSession; error?: string } {
  // Check admin credentials
  if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase() && password === ADMIN_PASSWORD) {
    const session: AuthSession = {
      email: ADMIN_EMAIL,
      name: 'Admin',
      isAdmin: true,
      isActivated: true,
      loginTime: Date.now(),
    };
    setAuthSession(session);
    return { success: true, session };
  }

  const users = getRegisteredUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!user) {
    return { success: false, error: 'Invalid email or password.' };
  }

  const session: AuthSession = {
    email: user.email,
    name: user.name,
    isAdmin: false,
    isActivated: user.isActivated,
    loginTime: Date.now(),
  };
  setAuthSession(session);
  return { success: true, session };
}

export function updateUserActivation(email: string, activated: boolean): void {
  const users = getRegisteredUsers();
  const idx = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
  if (idx !== -1) {
    users[idx].isActivated = activated;
    users[idx].activationStatus = activated ? 'confirmed' : 'inactive';
    saveRegisteredUsers(users);
  }
  // Update session if current user
  const session = getAuthSession();
  if (session && session.email.toLowerCase() === email.toLowerCase()) {
    session.isActivated = activated;
    setAuthSession(session);
  }
}

// Submit activation code — marks as pending_confirmation (NOT immediately activated)
export function submitActivationCode(code: string, userEmail: string): { success: boolean; error?: string } {
  const codes = getActivationCodes();
  const codeEntry = codes.find(c => c.code.toUpperCase() === code.toUpperCase());
  if (!codeEntry) return { success: false, error: 'Invalid activation code. Please check and try again.' };
  if (codeEntry.used) return { success: false, error: 'This code has already been used.' };

  // Mark user as pending_confirmation with the submitted code
  const users = getRegisteredUsers();
  const idx = users.findIndex(u => u.email.toLowerCase() === userEmail.toLowerCase());
  if (idx === -1) return { success: false, error: 'User not found.' };

  users[idx].activationStatus = 'pending_confirmation';
  users[idx].pendingCode = code.toUpperCase();
  saveRegisteredUsers(users);
  return { success: true };
}

// Admin confirms activation — marks code as used and user as confirmed/activated
export function confirmUserActivation(email: string): { success: boolean; error?: string } {
  const users = getRegisteredUsers();
  const idx = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
  if (idx === -1) return { success: false, error: 'User not found.' };

  const user = users[idx];
  if (user.activationStatus !== 'pending_confirmation') {
    return { success: false, error: 'User does not have a pending activation.' };
  }

  const pendingCode = user.pendingCode;
  if (pendingCode) {
    // Mark the code as used
    const codes = getActivationCodes();
    const codeIdx = codes.findIndex(c => c.code.toUpperCase() === pendingCode.toUpperCase());
    if (codeIdx !== -1) {
      codes[codeIdx].used = true;
      codes[codeIdx].usedBy = email;
      codes[codeIdx].usedAt = Date.now();
      localStorage.setItem(ACTIVATION_CODES_KEY, JSON.stringify(codes));
    }
  }

  users[idx].isActivated = true;
  users[idx].activationStatus = 'confirmed';
  users[idx].pendingCode = undefined;
  saveRegisteredUsers(users);

  // Update session if current user is logged in
  const session = getAuthSession();
  if (session && session.email.toLowerCase() === email.toLowerCase()) {
    session.isActivated = true;
    setAuthSession(session);
  }

  return { success: true };
}

// Get user's current activation status
export function getUserActivationStatus(email: string): RegisteredUser['activationStatus'] | null {
  const users = getRegisteredUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  return user?.activationStatus ?? null;
}

// Get pending activation requests
export function getPendingActivations(): RegisteredUser[] {
  return getRegisteredUsers().filter(u => u.activationStatus === 'pending_confirmation');
}

// Bank accounts
export interface LocalBankAccount {
  id: string;
  userEmail: string;
  holderName: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  internetBankingId: string;
  verified: boolean;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: number;
}

export function getBankAccounts(userEmail?: string): LocalBankAccount[] {
  try {
    const raw = localStorage.getItem(BANK_ACCOUNTS_KEY);
    const all: LocalBankAccount[] = raw ? JSON.parse(raw) : [];
    if (userEmail) return all.filter(b => b.userEmail.toLowerCase() === userEmail.toLowerCase());
    return all;
  } catch {
    return [];
  }
}

export function saveBankAccount(account: LocalBankAccount): void {
  const all = getBankAccounts();
  const idx = all.findIndex(b => b.id === account.id);
  if (idx !== -1) {
    all[idx] = account;
  } else {
    all.push(account);
  }
  localStorage.setItem(BANK_ACCOUNTS_KEY, JSON.stringify(all));
}

export function updateBankAccountStatus(id: string, status: 'approved' | 'rejected'): void {
  const all = getBankAccounts();
  const idx = all.findIndex(b => b.id === id);
  if (idx !== -1) {
    all[idx].status = status;
    all[idx].verified = status === 'approved';
    localStorage.setItem(BANK_ACCOUNTS_KEY, JSON.stringify(all));
  }
}

// Investments
export interface LocalInvestment {
  id: string;
  userEmail: string;
  fundType: string;
  commissionRate: number;
  bankAccountId: string;
  amount: number;
  status: 'active' | 'pending';
  createdAt: number;
}

export function getInvestments(userEmail?: string): LocalInvestment[] {
  try {
    const raw = localStorage.getItem(INVESTMENTS_KEY);
    const all: LocalInvestment[] = raw ? JSON.parse(raw) : [];
    if (userEmail) return all.filter(i => i.userEmail.toLowerCase() === userEmail.toLowerCase());
    return all;
  } catch {
    return [];
  }
}

export function saveInvestment(investment: LocalInvestment): void {
  const all = getInvestments();
  all.push(investment);
  localStorage.setItem(INVESTMENTS_KEY, JSON.stringify(all));
}

// Withdrawals
export interface LocalWithdrawal {
  id: string;
  userEmail: string;
  amount: number;
  method: 'USDT' | 'UPI' | 'Bank';
  methodDetails: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: number;
  processedAt?: number;
}

export function getWithdrawals(userEmail?: string): LocalWithdrawal[] {
  try {
    const raw = localStorage.getItem(WITHDRAWALS_KEY);
    const all: LocalWithdrawal[] = raw ? JSON.parse(raw) : [];
    if (userEmail) return all.filter(w => w.userEmail.toLowerCase() === userEmail.toLowerCase());
    return all;
  } catch {
    return [];
  }
}

export function saveWithdrawal(withdrawal: LocalWithdrawal): void {
  const all = getWithdrawals();
  all.push(withdrawal);
  localStorage.setItem(WITHDRAWALS_KEY, JSON.stringify(all));
}

export function updateWithdrawalStatus(id: string, status: 'approved' | 'rejected'): void {
  const all = getWithdrawals();
  const idx = all.findIndex(w => w.id === id);
  if (idx !== -1) {
    all[idx].status = status;
    all[idx].processedAt = Date.now();
    localStorage.setItem(WITHDRAWALS_KEY, JSON.stringify(all));
  }
}

// Activation codes
export interface ActivationCode {
  code: string;
  used: boolean;
  usedBy?: string;
  createdAt: number;
  usedAt?: number;
  assignedTo?: string; // email of user this code was generated for
}

export function getActivationCodes(): ActivationCode[] {
  try {
    const raw = localStorage.getItem(ACTIVATION_CODES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function generateActivationCode(assignedToEmail?: string): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = 'KP-';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const codes = getActivationCodes();
  const newCode: ActivationCode = {
    code,
    used: false,
    createdAt: Date.now(),
    assignedTo: assignedToEmail,
  };
  codes.push(newCode);
  localStorage.setItem(ACTIVATION_CODES_KEY, JSON.stringify(codes));
  return code;
}

// Legacy: kept for backward compatibility
export function redeemActivationCode(code: string, userEmail: string): { success: boolean; error?: string } {
  return submitActivationCode(code, userEmail);
}

// Support contacts
export interface SupportContactLocal {
  type: 'telegram' | 'whatsapp';
  value: string;
  label: string;
}

export function getSupportContacts(): SupportContactLocal[] {
  try {
    const raw = localStorage.getItem(SUPPORT_CONTACTS_KEY);
    if (!raw) {
      return [
        { type: 'telegram', value: 'https://t.me/kuberpanelgroup', label: 'Kuber Panel Telegram Group' },
        { type: 'whatsapp', value: '', label: 'WhatsApp Support' },
      ];
    }
    return JSON.parse(raw);
  } catch {
    return [
      { type: 'telegram', value: 'https://t.me/kuberpanelgroup', label: 'Kuber Panel Telegram Group' },
      { type: 'whatsapp', value: '', label: 'WhatsApp Support' },
    ];
  }
}

export function saveSupportContacts(contacts: SupportContactLocal[]): void {
  localStorage.setItem(SUPPORT_CONTACTS_KEY, JSON.stringify(contacts));
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
