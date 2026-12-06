# CSC GlobalPath — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: Any unmatched path or collection is strictly denied (`allow read, write: if false`).
2. **Verified Identity**: Standard writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **Bootstrapped Admin Integrity**: `isAdmin()` is true ONLY if `request.auth != null && request.auth.token.email_verified == true` AND either `request.auth.token.email == 'oli4u.ai@gmail.com'` OR `exists(/databases/$(database)/documents/admins/$(request.auth.uid))`. Unverified emails can NEVER pass `isAdmin()`.
4. **PII Isolation (Split Collection)**:
   - `/users/{userId}` stores ONLY non-PII fields (`uid`, `displayName`, `role`, `createdAt`, `updatedAt`).
   - `/users/{userId}/private/{docId}` stores PII (`email`, `mobile`, `preferredCountry`, `shortlistedIds`) and is strictly restricted to `isOwner(userId)` or `isAdmin()`, verified against parent `/users/{userId}` existence (`Master Gate`).
   - `/leads/{leadId}` and `/appointments/{appointmentId}` contain PII (`email`, `mobile`) and are strictly readable/listable ONLY by `isAdmin()` or the owner (`resource.data.ownerId == request.auth.uid`).
5. **No Self-Assigned Privileges**: Creating `/users/{userId}` by a non-admin MUST strictly enforce `role == 'student'`. Non-admins can NEVER modify `role` on update and can NEVER write to `/admins/{adminUid}`.
6. **Immutable Ownership & Server Timestamps**: `ownerId` and `createdAt` are immutable after create. `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
7. **Terminal State Locking**:
   - Leads in terminal status (`'Enrolled'` or `'Closed'`) cannot be modified by non-admins.
   - Applications in terminal stage (`'Admission Confirmation'`) cannot be modified by non-admins.
   - Appointments in terminal status (`'Cancelled'` or `'Completed'`) cannot be modified by non-admins.
8. **Path ID & Volumetric Bounds**: All single-document path IDs must pass `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars). Every string has an explicit `.size()` cap and every array (`shortlistedIds`) has a strict `.size() <= 25` cap with element type checking.

## 2. The "Dirty Dozen" Adversarial Payloads (All MUST Return PERMISSION_DENIED)
1. **Shadow Field Injection on Lead Create**: `leads/lead-1` containing valid fields plus ghost field `isVerified: true`.
2. **Self-Assigned Admin Role Escalation**: Non-admin creating `users/{uid}` with `role: "admin"`.
3. **Unverified Email Admin Spoof**: Authenticated token with `email: "oli4u.ai@gmail.com"` and `email_verified: false` attempting `list` on `/leads`.
4. **Cross-Tenant PII Read**: Authenticated student B attempting `get` on `users/{studentA}/private/info` or `leads/{studentALead}`.
5. **Blanket List Query Scraping**: Non-admin issuing an unfiltered `list` query on `/leads` or `/appointments` containing another user's document.
6. **Owner Spoofing on Create**: Student A creating `leads/lead-spoof` with `ownerId: "student-B-uid"`.
7. **Immutable Field Tampering**: Student A updating their own lead to change `ownerId` or `createdAt`.
8. **Client-Forged Timestamp**: Creating a lead or application with a client timestamp `createdAt != request.time`.
9. **Terminal State Bypass**: Student A updating a lead whose existing `status` is `'Closed'` or an application at `'Admission Confirmation'`.
10. **ID Poisoning Attack**: Creating a document at `leads/../../evil$id!` or a 200-character document ID.
11. **Value Poisoning / Volumetric Overflow**: Updating `leads/{id}.notes` with a 10,000-character string or `shortlistedIds` with 50 items or non-string element `[123]`.
12. **Orphaned Subcollection Write**: Creating `users/{uid}/private/info` when parent `users/{uid}` does not exist (violating Master Gate).
