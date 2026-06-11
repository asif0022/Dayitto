# Security Specification: দায়িত্ব ফাউন্ডেশন (Dayitto Foundation) - Internal System

This document outlines the security architecture and validation constraints for the Firestore real-time database connected to the Dayitto Foundation internal system.

## 1. Data Invariants

1. **User Profiles (`/users/{userId}`)**:
   - Only admins can create/modify user roles (`ADMIN` or `MEMBER`).
   - Normal members can update their own personal info (e.g., avatar, village) but cannot change critical fields like `role` or `joinedAt`.
   - All custom IDs must map cleanly to standard patterns.

2. **Donation Records (`/donations/{donationId}`)**:
   - Members can submit a new donation. New donations default to `pending` status.
   - Normal members cannot approve or reject donations. Only admins can transition a donation's status from `pending` to `approved` or `rejected`.
   - Approved or rejected donations are locked (terminal state) and cannot be updated afterwards by normal members.

3. **Projects (`/projects/{projectId}`)**:
   - Read access is public to signed-in organization users.
   - Create, update, delete are strictly constrained to administrative accounts (`ADMIN`).

4. **Notices (`/notices/{noticeId}`)**:
   - Read access is public to signed-in organization users.
   - Create, update, delete are restricted to administrators.

5. **Campaigns (`/campaigns/{campaignId}`)**:
   - Read access is public to signed-in users.
   - Only admins can create/update campaigns, change campaign state or target details.

---

## 2. The "Dirty Dozen" (Malicious Attack Payloads)

We test the security rules against these 12 simulated hostile request payloads:

1. **Self-Elevated Privilege Attack**: A member attempts to change their role to `ADMIN`.
2. **Shadow Field Injection**: A user profile update payload containing an unapproved key like `isSuperAdmin: true`.
3. **Impersonated Author Creation**: A user attempts to create a donation record under another member's `memberId`.
4. **Illegal Transaction Approval**: A normal member attempts to approve their own pending donation.
5. **Modification of Locked Donation**: Attempting to update a donation query whose status is already in terminal state (`approved`).
6. **Project Fund Poisoning**: A normal member attempting to write or decrement the `spent` amount of a project.
7. **Notice Sabotage**: A member attempting to delete a critical system notice.
8. **Malicious ID Injection**: A document created with a 2MB binary string as its Document ID to perform a Denial of Wallet attack.
9. **Spam Notice Creation**: An unauthenticated user attempting to insert a new system notice.
10. **Arbitrary PII Retrieval**: A standard member attempting to fetch private profiles of other users.
11. **Negative Donation Amount**: A user submitting a donation transaction with a negative value (-$5000) to corrupt accounting.
12. **Temporal Timestamp Hijack**: A user sending a manual client timestamp as `createdAt` rather than utilizing the server timestamp.

---

## 3. Firestore Rules Structure Preview

All subsequent rules comply with standard Zero-Trust guidelines:
- Identity checks on every write.
- Mandatory type, format, and boundary checking.
- Action-based update tracking via `affectedKeys()`.
