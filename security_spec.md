# Security Specification — Riyad Al-Khabra & Al-Khabra Encyclopedia

## 1. Data Invariants
- Public encyclopedia content (`landmarks`, `neighborhoods`, `events`, `historyEntries`, `photos`, `occasions`) is readable by anyone without exposing any PII.
- All writes (`create`, `update`, `delete`) across every collection strictly require `isAdmin()`.
- `isAdmin()` validates either `request.auth.token.email == 'irayan1ifc@gmail.com' && request.auth.token.email_verified == true` OR membership in `/admins/$(request.auth.uid)`.
- Every document ID path variable is validated by `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
- Every incoming string field has an explicit `.size()` bound matching `firebase-blueprint.json`, and every object uses strict `hasAll` / `hasOnly` allowlists to prevent shadow field injection.
- Date fields (`startDate`, `endDate`, `nextDateGregorian`) strictly match `^\d{4}-\d{2}-\d{2}$`.
- Server timestamps (`updatedAt`) are verified against `request.time` on write when present.

## 2. Dirty Dozen Adversarial Payloads (Must All Return `PERMISSION_DENIED`)
1. Anonymous `create` on `/landmarks/test-1`.
2. Non-admin authenticated user `update` on `/landmarks/khabra-village`.
3. Spoofed admin email with `email_verified: false` attempting `delete` on `/events/dates-festival`.
4. Authenticated non-admin attempting self-promotion `create` on `/admins/{uid}`.
5. Admin `create` on `/landmarks/bad id!@#` with invalid path ID characters.
6. Admin `create` on `/landmarks/shadow-test` including ghost field `isVerified: true`.
7. Admin `create` on `/landmarks/huge-text` with `nameAr` exceeding 160 chars.
8. Admin `create` on `/events/bad-date` with `startDate: "2026/08/01"` (fails ISO regex).
9. Admin `create` on `/events/bad-category` with `category: "arbitrary"`.
10. Admin `update` on `/neighborhoods/nufayd` changing `lat` to a string `"26.0"`.
11. Non-admin `list` on `/admins`.
12. Unauthenticated `read` on `/admins/someone`.
