# NeonChat - Modern Chat Community Application

A beautiful, real-time chat community application built with React, Firebase, and Tailwind CSS featuring a stunning neon-themed dark design.

## Features

- **Real-time Wall Feed**: Post updates, ask questions, and engage with the community
- **User Profiles**: Customize your bio and view your post history
- **Direct Messaging**: Private conversations with real-time messaging
- **Google Authentication**: Secure sign-in with Google OAuth
- **Responsive Design**: Optimized for desktop and mobile devices
- **Neon Theme**: Beautiful dark interface with electric neon accents

## Setup Instructions

### 1. Firebase Configuration

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable Authentication and select Google as a sign-in provider
4. Create a Firestore database in production mode
5. Go to Project Settings > General and copy your config object
6. Replace the placeholder values in `src/firebase/config.ts` with your actual Firebase config

### 2. Firestore Database Rules

Set up the following Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /posts/{postId} {
      allow read, write: if request.auth != null;
    }
    
    match /comments/{commentId} {
      allow read, write: if request.auth != null;
    }
    
    match /dms/{messageId} {
      allow read, write: if request.auth != null && 
        (request.auth.uid == resource.data.senderId || 
         request.auth.uid == resource.data.receiverId);
    }
  }
}
```

### 3. Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open your browser and navigate to the provided localhost URL

## Project Structure

```
src/
├── components/
│   ├── CommentCard.tsx
│   ├── DirectMessages.tsx
│   ├── LoadingSpinner.tsx
│   ├── LoginPage.tsx
│   ├── MessageBubble.tsx
│   ├── Navigation.tsx
│   ├── PostCard.tsx
│   ├── PostForm.tsx
│   ├── Profile.tsx
│   ├── ProtectedRoute.tsx
│   └── WallFeed.tsx
├── contexts/
│   └── AuthContext.tsx
├── firebase/
│   ├── auth.ts
│   └── config.ts
├── hooks/
│   └── useFirestore.ts
├── App.tsx
├── index.css
└── main.tsx
```

## Technologies Used

- **Frontend**: React.js with TypeScript, Tailwind CSS
- **Backend**: Firebase Authentication, Firestore Database
- **Real-time**: Firestore real-time listeners
- **Icons**: Lucide React
- **Build Tool**: Vite

## Key Features Implemented

- Google OAuth authentication
- Real-time post feed with likes and comments
- User profile management with editable bio
- Direct messaging with conversation management
- Responsive design with mobile optimization
- Error handling and loading states
- Clean component architecture with proper separation of concerns

## Production Deployment

To deploy this application:

1. Build the project: `npm run build`
2. Deploy the `dist` folder to your hosting provider
3. Ensure your Firebase project is configured for production use
4. Update Firebase security rules for production environment

## Security Notes

- All sensitive Firebase configuration should be handled through environment variables in production
- Firestore security rules are essential for protecting user data
- User authentication is required for all database operations
- Private messages are secured by sender/receiver validation

## Future Enhancements

- Push notifications for new messages
- File sharing and image uploads
- User roles and moderation features
- Advanced search and filtering
- Message reactions and emoji support