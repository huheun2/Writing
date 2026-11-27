# Security Specification (`Writing Essence`)

## 1. Data Invariants
1. Every `WritingRecord` in `/writingRecords/{recordId}` belongs to an authenticated, email-verified user (`studentUid == request.auth.uid` and `studentEmail == request.auth.token.email`).
2. Students can read (`get`, `list`) ONLY records where `resource.data.studentUid == request.auth.uid`.
3. Only the designated teacher account (`request.auth.token.email == 'huheun2@gmail.com'` AND `request.auth.token.email_verified == true`) can read all students' records in `/writingRecords`.
4. Teacher View is strictly read-only (`update` and `delete` are denied for everyone).
5. `createdAt` must equal `request.time`, and all strings/arrays have strict type and size bounds.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Unauthenticated read/create**: `auth = null` -> `PERMISSION_DENIED`.
2. **Unverified email create**: `auth.token.email_verified = false` -> `PERMISSION_DENIED`.
3. **UID spoofing**: `studentUid = 'other-student-uid'` -> `PERMISSION_DENIED`.
4. **Email spoofing**: `studentEmail = 'teacher@example.com'` when `auth.token.email` differs -> `PERMISSION_DENIED`.
5. **Teacher email with unverified token**: `email = 'huheun2@gmail.com', email_verified = false` -> `PERMISSION_DENIED`.
6. **Student querying all records**: `getDocs(collection(db, 'writingRecords'))` without `where('studentUid', '==', uid)` -> `PERMISSION_DENIED`.
7. **Student reading another student's record by ID**: `getDoc(doc(db, 'writingRecords', otherRecordId))` -> `PERMISSION_DENIED`.
8. **Shadow/ghost field injection**: extra key `isAdmin: true` or `teacherComment: 'A+'` -> `PERMISSION_DENIED`.
9. **ID poisoning**: `recordId` with invalid chars or length > 128 -> `PERMISSION_DENIED`.
10. **Client timestamp forgery**: `createdAt` != `request.time` -> `PERMISSION_DENIED`.
11. **Oversized string DoS**: `firstDraft` > 3000 chars or `studentNote` > 500 chars -> `PERMISSION_DENIED`.
12. **Teacher or student trying to edit/delete a saved record**: `updateDoc` or `deleteDoc` -> `PERMISSION_DENIED`.
