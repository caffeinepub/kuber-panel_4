import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface BankAccount {
    id: string;
    verified: boolean;
    ifscCode: string;
    name: string;
    bankName: string;
    accountNumber: string;
}
export type Time = bigint;
export type WithdrawalId = string;
export interface UserRecord {
    principal: Principal;
    name: string;
    email: string;
    activationStatus: ActivationStatus;
    activationCode?: string;
    registeredAt: Time;
}
export interface RSVP {
    name: string;
    inviteCode: string;
    timestamp: Time;
    attending: boolean;
}
export interface InviteCode {
    created: Time;
    code: string;
    used: boolean;
}
export type UserId = string;
export interface UserApprovalInfo {
    status: ApprovalStatus;
    principal: Principal;
}
export interface InvestmentRecord {
    id: string;
    verified: boolean;
    bankAccountId: string;
    fund: FundType;
    commissionRate: number;
}
export interface WithdrawalRequest {
    id: WithdrawalId;
    status: WithdrawalStatus;
    method: WithdrawalMethod;
    processedAt?: Time;
    amount: number;
    requestedAt: Time;
}
export interface SupportContact {
    id: string;
    contactType: ContactType;
    name: string;
    contactValue: string;
    isActive: boolean;
}
export interface UserProfile {
    preferredLanguage?: string;
    name: string;
    email: string;
    rewardTier?: RewardTier;
    membership: MembershipType;
}
export enum ActivationStatus {
    pending = "pending",
    confirmed = "confirmed"
}
export enum ApprovalStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum ContactType {
    whatsapp = "whatsapp",
    website = "website",
    telegram = "telegram"
}
export enum FundType {
    stockFund = "stockFund",
    gamingFund = "gamingFund"
}
export enum MembershipType {
    vip = "vip",
    premium = "premium",
    basic = "basic"
}
export enum RewardTier {
    gold = "gold",
    diamond = "diamond",
    platinum = "platinum",
    silver = "silver"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum WithdrawalMethod {
    UPI = "UPI",
    bankAccount = "bankAccount",
    USDT = "USDT"
}
export enum WithdrawalStatus {
    cancelled = "cancelled",
    pending = "pending",
    completed = "completed",
    approved = "approved",
    rejected = "rejected"
}
export interface backendInterface {
    addSupportContact(supportContact: SupportContact): Promise<string>;
    approveWithdrawalRequest(id: WithdrawalId): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    confirmUserActivation(userId: Principal, code: string): Promise<void>;
    generateActivationCode(userId: Principal): Promise<string>;
    generateInviteCode(): Promise<string>;
    getAllRSVPs(): Promise<Array<RSVP>>;
    getBankAccounts(): Promise<Array<BankAccount>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getFilteredAndMappedWithdrawals(userId: UserId, withdrawals: Array<WithdrawalRequest>): Promise<Array<WithdrawalRequest>>;
    getInvestmentRecords(): Promise<Array<InvestmentRecord>>;
    getInviteCodes(): Promise<Array<InviteCode>>;
    getMyUserRecord(): Promise<UserRecord | null>;
    getPendingActivations(): Promise<Array<UserRecord>>;
    getSupportContacts(): Promise<Array<SupportContact>>;
    getUserList(): Promise<Array<UserRecord>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isCallerApproved(): Promise<boolean>;
    listApprovals(): Promise<Array<UserApprovalInfo>>;
    registerUser(name: string, email: string): Promise<void>;
    requestApproval(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setApproval(user: Principal, status: ApprovalStatus): Promise<void>;
    submitRSVP(name: string, attending: boolean, inviteCode: string): Promise<void>;
}
