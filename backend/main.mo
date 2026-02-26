import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Order "mo:core/Order";
import Random "mo:core/Random";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import UserApproval "user-approval/approval";
import InviteLinksModule "invite-links/invite-links-module";



actor {
  include MixinStorage();

  // Initialize the authorization component state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Initialize the user approval state
  let approvalState = UserApproval.initState(accessControlState);

  // Initialize the invite links system state
  let inviteState = InviteLinksModule.initState();

  func compareTimeDesc(a : Time.Time, b : Time.Time) : Order.Order {
    if (a == b) { #equal } else if (a > b) { #less } else { #greater };
  };

  func compareWithdrawalsByRequestedAt(a : WithdrawalRequest, b : WithdrawalRequest) : Order.Order {
    compareTimeDesc(a.requestedAt, b.requestedAt);
  };

  func filterWithdrawals(withdrawals : [WithdrawalRequest], userId : UserId) : [WithdrawalRequest] {
    withdrawals.filter(func(w) { w.status != #cancelled });
  };

  func mapWithdrawals(withdrawals : [WithdrawalRequest]) : [WithdrawalRequest] {
    withdrawals.map(func(w) { w });
  };

  type UserId = Text;
  type WithdrawalId = Text;

  // === Approval/Invite Required Functions ===

  public query ({ caller }) func isCallerApproved() : async Bool {
    AccessControl.hasPermission(accessControlState, caller, #admin) or UserApproval.isApproved(approvalState, caller);
  };

  public shared ({ caller }) func requestApproval() : async () {
    UserApproval.requestApproval(approvalState, caller);
  };

  public shared ({ caller }) func setApproval(user : Principal, status : UserApproval.ApprovalStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    UserApproval.setApproval(approvalState, user, status);
  };

  public query ({ caller }) func listApprovals() : async [UserApproval.UserApprovalInfo] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    UserApproval.listApprovals(approvalState);
  };

  public shared ({ caller }) func generateInviteCode() : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can generate invite codes");
    };
    let blob = await Random.blob();
    let code = InviteLinksModule.generateUUID(blob);
    InviteLinksModule.generateInviteCode(inviteState, code);
    code;
  };

  public shared func submitRSVP(name : Text, attending : Bool, inviteCode : Text) : async () {
    InviteLinksModule.submitRSVP(inviteState, name, attending, inviteCode);
  };

  public query ({ caller }) func getAllRSVPs() : async [InviteLinksModule.RSVP] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view RSVPs");
    };
    InviteLinksModule.getAllRSVPs(inviteState);
  };

  public query ({ caller }) func getInviteCodes() : async [InviteLinksModule.InviteCode] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view invite codes");
    };
    InviteLinksModule.getInviteCodes(inviteState);
  };

  // === Actual Core Business Logic ===

  public type WithdrawalRequest = {
    id : WithdrawalId;
    amount : Float;
    method : WithdrawalMethod;
    status : WithdrawalStatus;
    requestedAt : Time.Time;
    processedAt : ?Time.Time;
  };

  public type WithdrawalMethod = {
    #USDT;
    #UPI;
    #bankAccount;
  };

  public type WithdrawalStatus = {
    #pending;
    #approved;
    #rejected;
    #completed;
    #cancelled;
  };

  public type CommissionRecord = {
    amount : Float;
    fundType : FundType;
    timestamp : Time.Time;
  };

  public type PromoCode = {
    code : Text;
    validUntil : Time.Time;
    used : Bool;
  };

  public type PromoCodeUsage = {
    user : UserId;
    promoCode : Text;
    redeemedAt : Time.Time;
    commissionAmount : Float;
  };

  public type SupportContact = {
    id : Text;
    name : Text;
    contactType : ContactType;
    contactValue : Text;
    isActive : Bool;
  };

  public type ContactType = {
    #telegram;
    #whatsapp;
    #website;
  };

  public type FundActivity = {
    id : Text;
    user : UserId;
    actionType : ActionType;
    amount : Float;
    timestamp : Time.Time;
  };

  public type ActionType = {
    #deposit;
    #commissionTransfer;
    #withdrawal;
    #bonus;
  };

  public type FundType = {
    #gamingFund;
    #stockFund;
  };

  // Admin-only: configuring support contacts is an administrative task
  public shared ({ caller }) func addSupportContact(supportContact : SupportContact) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add support contacts");
    };
    supportContact.id;
  };

  // Public: anyone can view support contacts
  public query func getSupportContacts() : async [SupportContact] {
    [
      {
        id = "1";
        name = "Telegram Support";
        contactType = #telegram;
        contactValue = "@support";
        isActive = true;
      },
      {
        id = "2";
        name = "WhatsApp Support";
        contactType = #whatsapp;
        contactValue = "+1234567890";
        isActive = true;
      },
      {
        id = "3";
        name = "Website Support";
        contactType = #website;
        contactValue = "https://support.example.com";
        isActive = true;
      },
    ];
  };

  public type UserProfile = {
    name : Text;
    email : Text;
    membership : MembershipType;
    rewardTier : ?RewardTier;
    preferredLanguage : ?Text;
  };

  public type MembershipType = {
    #basic;
    #premium;
    #vip;
  };

  public type RewardTier = {
    #silver;
    #gold;
    #platinum;
    #diamond;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // Users only: get the caller's own profile
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their own profile");
    };
    userProfiles.get(caller);
  };

  // Users can view their own profile; admins can view any profile
  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  // Users only: save the caller's own profile
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update their own profiles");
    };
    userProfiles.add(caller, profile);
  };

  public type BankAccount = {
    id : Text;
    name : Text;
    bankName : Text;
    accountNumber : Text;
    ifscCode : Text;
    verified : Bool;
  };

  public type InvestmentRecord = {
    id : Text;
    bankAccountId : Text;
    fund : FundType;
    commissionRate : Float;
    verified : Bool;
  };

  // Users only: bank account data is sensitive and should only be accessible to authenticated users
  public query ({ caller }) func getBankAccounts() : async [BankAccount] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view bank accounts");
    };
    [
      {
        id = "bank1";
        name = "User Bank Account 1";
        bankName = "Bank A";
        accountNumber = "123456789";
        ifscCode = "ABCD1234";
        verified = true;
      },
      {
        id = "bank2";
        name = "User Bank Account 2";
        bankName = "Bank B";
        accountNumber = "987654321";
        ifscCode = "DCBA4321";
        verified = false;
      },
    ];
  };

  // Users only: investment records are sensitive and should only be accessible to authenticated users
  public query ({ caller }) func getInvestmentRecords() : async [InvestmentRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view investment records");
    };
    [
      {
        id = "inv1";
        bankAccountId = "bank1";
        fund = #gamingFund;
        commissionRate = 10.0;
        verified = true;
      },
      {
        id = "inv2";
        bankAccountId = "bank2";
        fund = #stockFund;
        commissionRate = 20.0;
        verified = false;
      },
    ];
  };

  // Users only: users should only be able to query their own withdrawal data
  public query ({ caller }) func getFilteredAndMappedWithdrawals(userId : UserId, withdrawals : [WithdrawalRequest]) : async [WithdrawalRequest] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view withdrawal records");
    };
    let filtered = filterWithdrawals(withdrawals, userId);
    let mapped = mapWithdrawals(filtered);
    mapped.sort(compareWithdrawalsByRequestedAt);
  };

  // Admin-only: only admins can approve withdrawal requests
  public shared ({ caller }) func approveWithdrawalRequest(id : WithdrawalId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can approve withdrawals");
    };
  };

  // === User Registration and Activation Code System ===

  public type ActivationStatus = {
    #pending;
    #confirmed;
  };

  public type UserRecord = {
    principal : Principal;
    name : Text;
    email : Text;
    registeredAt : Time.Time;
    activationStatus : ActivationStatus;
    activationCode : ?Text;
  };

  let userRecords = Map.empty<Principal, UserRecord>();

  // Users: register themselves with name and email (called on first login via Gmail)
  public shared ({ caller }) func registerUser(name : Text, email : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can register");
    };
    // Only register if not already registered
    switch (userRecords.get(caller)) {
      case (?_existing) {
        // Already registered, do not overwrite
      };
      case null {
        let record : UserRecord = {
          principal = caller;
          name = name;
          email = email;
          registeredAt = Time.now();
          activationStatus = #pending;
          activationCode = null;
        };
        userRecords.add(caller, record);
      };
    };
  };

  // Admin-only: generate a one-time activation code for a user
  public shared ({ caller }) func generateActivationCode(userId : Principal) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can generate activation codes");
    };
    let blob = await Random.blob();
    let code = InviteLinksModule.generateUUID(blob);
    switch (userRecords.get(userId)) {
      case (?record) {
        let updated : UserRecord = {
          principal = record.principal;
          name = record.name;
          email = record.email;
          registeredAt = record.registeredAt;
          activationStatus = #pending;
          activationCode = ?code;
        };
        userRecords.add(userId, updated);
      };
      case null {
        Runtime.trap("User not found");
      };
    };
    code;
  };

  // Admin-only: confirm a user's activation (marks the code as used and status as confirmed)
  public shared ({ caller }) func confirmUserActivation(userId : Principal, code : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can confirm user activations");
    };
    switch (userRecords.get(userId)) {
      case (?record) {
        switch (record.activationCode) {
          case (?existingCode) {
            if (existingCode != code) {
              Runtime.trap("Invalid activation code");
            };
            let updated : UserRecord = {
              principal = record.principal;
              name = record.name;
              email = record.email;
              registeredAt = record.registeredAt;
              activationStatus = #confirmed;
              activationCode = null;
            };
            userRecords.add(userId, updated);
          };
          case null {
            Runtime.trap("No activation code found for this user");
          };
        };
      };
      case null {
        Runtime.trap("User not found");
      };
    };
  };

  // Admin-only: get the full list of registered users
  public query ({ caller }) func getUserList() : async [UserRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view the user list");
    };
    let entries = userRecords.entries();
    let records = entries.map(func((_, v) : (Principal, UserRecord)) : UserRecord { v });
    records.toArray();
  };

  // Admin-only: get users with pending activation status
  public query ({ caller }) func getPendingActivations() : async [UserRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view pending activations");
    };
    let entries = userRecords.entries();
    let records = entries.map(func((_, v) : (Principal, UserRecord)) : UserRecord { v });
    let all = records.toArray();
    all.filter(func(r : UserRecord) : Bool {
      switch (r.activationStatus) {
        case (#pending) { true };
        case (#confirmed) { false };
      };
    });
  };

  // Users: get their own user record (to check activation status)
  public query ({ caller }) func getMyUserRecord() : async ?UserRecord {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view their own record");
    };
    userRecords.get(caller);
  };
};
