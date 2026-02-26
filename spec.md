# Specification

## Summary
**Goal:** Fix three bugs in the Kuber Panel app: inconsistent logo usage across screens, missing user email display in the Admin panel, and broken activation code flow.

**Planned changes:**
- Ensure all screens (SplashScreen, LoginPage, UserDashboard, AdminDashboard) reference the same single Kuber Panel logo asset with no variation or placeholder logos.
- Fix the AdminDashboard Users tab to correctly read and display each registered user's email address in the users list table.
- Fix the activation code validation logic so that when an admin generates a code and a user submits it on the ActivationPage, the account is correctly marked as activated and persisted in localStorage.

**User-visible outcome:** Every screen shows the same Kuber Panel logo; admins can see user email addresses in the Users tab; users can successfully activate their accounts using admin-generated activation codes.
