# CM with MN Learning Platform

This is an educational platform for Combined Maths with Madushan Neranjan. The platform includes:

- User authentication with email/password and Google login
- Student dashboard with access to assigned lessons and embedded YouTube videos
- Admin dashboard for managing student access to lessons

## Setup Instructions

1. Replace the Firebase configuration in `app.js` with your actual Firebase project details:
   ```javascript
   const firebaseConfig = {
       apiKey: "YOUR_API_KEY",
       authDomain: "YOUR_AUTH_DOMAIN",
       projectId: "YOUR_PROJECT_ID",
       storageBucket: "YOUR_STORAGE_BUCKET",
       messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
       appId: "YOUR_APP_ID"
   };
   ```

2. Create a Firebase project with:
   - Authentication (Email/Password and Google sign-in methods)
   - Firestore database

3. Deploy the application to a web server or run it locally.

## Usage

### Student Access
1. Students can log in with their email and password or Google account
2. After login, they can view lessons that have been assigned to them
3. Each lesson includes a description and an embedded YouTube video

### Admin Access
1. Admin can log in using any email with the password: `PHY123`
2. The admin dashboard allows adding lesson access for students by email
3. Admin can view and manage all current lesson assignments

## File Structure
- `index.html` - Main HTML structure
- `styles.css` - CSS styling
- `app.js` - JavaScript functionality and Firebase integration
- `images/` - Contains images used in the application

## Contact
For support, contact: 0741591204