# Student-Teacher Booking Appointment

Web-based appointment booking system for students and teachers using Firebase.

## Tech stack
- HTML, CSS, JavaScript (ES6 modules)
- Firebase Authentication (Email/Password)
- Firebase Firestore for data
- Firebase Hosting (recommended)

## Features
- Register & Login (student/teacher)
- Admin: add/update/delete teachers, approve student registrations
- Student: search teachers, book appointment
- Teacher: view incoming appointments, approve/cancel
- Messaging (Firestore messages collection)
- Action logging to Firestore (logs collection)

## Structure
See file tree in repository.

## Setup
1. Create Firebase project and enable Email/Password auth and Firestore.
2. Replace `firebaseConfig` in `scripts/firebase-init.js`.
3. Deploy with Firebase Hosting (optional).

## Security & Rules
Provided example Firestore rules in the repo — review and tighten before production.

## Logging
All actions are logged to the `logs` collection for auditing.

## Maintaining the code
- Keep code modular: separate concerns (`auth.js`, `db.js`, `logger.js`, page scripts).
- Follow coding standards: meaningful function names, try/catch around async code.
- Tests: manual test steps described in the repo. Add automated tests with your preferred framework.

## License
MIT
