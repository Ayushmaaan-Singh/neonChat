import { useEffect, useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase/auth';
import { useAuth } from '../contexts/AuthContext';

export const useFirestore = () => {
  const { currentUser } = useAuth();
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const initializeUserDocument = async () => {
      if (!currentUser || initialized) return;

      try {
        const userRef = doc(db, 'users', currentUser.uid);
        await setDoc(userRef, {
          displayName: currentUser.displayName,
          email: currentUser.email,
          photoURL: currentUser.photoURL,
          bio: '',
          createdAt: new Date()
        }, { merge: true });
        
        setInitialized(true);
      } catch (error) {
        console.error('Error initializing user document:', error);
      }
    };

    initializeUserDocument();
  }, [currentUser, initialized]);

  return { initialized };
};