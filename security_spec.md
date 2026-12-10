# Security Specification — SI RUKEM RW 02 Singowignyo

## Phase 0: Data Invariants & Access Matrix

1. **Identity & Authentication Invariant**:
   - Every operation requires an authenticated Firebase user with `request.auth.token.email_verified == true`.
   - Self-registration of privileged roles is forbidden: a user cannot create or elevate their own `/users/{uid}` role unless they match the bootstrapped admin email (`haisah.rudi@gmail.com`) or possess a verified, active `/user_invites/{inviteId}` document matching their `request.auth.token.email` and target `role`.
2. **Role-Based Access Control (RBAC)**:
   - `admin`: Full access to all modules + `/users` and `/user_invites` management.
   - `ketua`: Read/write access to all 9 operational modules (`anggota`, `pengurus`, `iuran`, `kas`, `kotak_keliling`, `dana_17`, `inventaris`, `jadwal_pengajian`, `pengumuman`); cannot modify `/users` or `/user_invites`.
   - `bendahara`: Read/write access to financial modules (`iuran`, `kas`, `kotak_keliling`, `dana_17`); read-only on other operational modules for reporting & dashboard.
   - `sekretaris`: Read/write access to secretarial modules (`anggota`, `pengurus`, `inventaris`, `jadwal_pengajian`, `pengumuman`); read-only on financial modules for reporting & dashboard.
3. **PII Isolation Invariant**:
   - `/users/{userId}` and `/user_invites/{inviteId}` contain email PII. `list` on `/users` is restricted strictly to `isAdmin()`. Regular users can only `get` their own `/users/{uid}` document or `list` their own matching invite (`resource.data.email == request.auth.token.email`).
4. **Data Integrity & Temporal Invariant**:
   - All document IDs on single-doc operations must match `^[a-zA-Z0-9_-]+$` and length `<= 128`.
   - All strings have explicit `.size()` upper bounds; all numbers (`nominal`, `jumlah`) are validated as `int` or `float` (`number`) and non-negative (`>= 0`).
   - `createdAt == request.time` on create; `createdAt` and `createdBy` are immutable on update; `updatedAt == request.time` on create and update.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Unauthenticated Read**: Read `/anggota` without `request.auth` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Authenticated user with `email_verified: false` attempts to write `/kas` -> `PERMISSION_DENIED`.
3. **Self-Role Escalation on Create**: Non-admin user creates `/users/{uid}` with `role: 'admin'` without invite -> `PERMISSION_DENIED`.
4. **Self-Role Escalation on Update**: `sekretaris` updates own `/users/{uid}` changing `role` to `'admin'` -> `PERMISSION_DENIED`.
5. **Cross-Role Financial Write**: `sekretaris` attempts to create/update `/kas` or `/iuran` -> `PERMISSION_DENIED`.
6. **Cross-Role Secretarial Write**: `bendahara` attempts to delete `/anggota` or `/pengurus` -> `PERMISSION_DENIED`.
7. **Shadow / Ghost Field Injection**: Admin creates `/anggota` with extra field `isSuperAdmin: true` -> `PERMISSION_DENIED` (`hasOnly` rejection).
8. **Negative Financial Amount**: `bendahara` creates `/iuran` with `nominal: -50000` -> `PERMISSION_DENIED`.
9. **Spoofed `createdBy`**: `ketua` creates `/pengumuman` with `createdBy: "other_uid"` -> `PERMISSION_DENIED`.
10. **Forged Timestamp**: `bendahara` creates `/kas` with client-backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
11. **Oversized String / Denial of Wallet**: User writes `/pengumuman` with 10,000-char `isi` (`> 2000`) or invalid document ID `../evil` -> `PERMISSION_DENIED`.
12. **PII Blanket Scraping**: Non-admin authenticated user attempts `list` on `/users` -> `PERMISSION_DENIED`.
