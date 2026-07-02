import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  auth, 
  db,
  onAuthStateChanged, 
  createUserWithEmailAndPassword as fbCreateUser,
  signInWithEmailAndPassword as fbLogin,
  signOut as fbLogout,
  sendPasswordResetEmail as fbReset,
  doc,
  getDoc,
  setDoc
} from '../firebase/config';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phoneNumber?: string;
  photoURL: string; // Hex color for avatar
}

interface AuthContextType {
  currentUser: UserProfile | null;
  loading: boolean;
  signup: (email: string, psw: string) => Promise<any>;
  login: (email: string, psw: string) => Promise<any>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (uid: string, email: string, displayName?: string) => {
    try {
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        return {
          uid,
          email,
          displayName: data.displayName || displayName || email.split('@')[0],
          phoneNumber: data.phoneNumber || '',
          photoURL: data.photoURL || '#10b981'
        };
      } else {
        const defaultProfile: UserProfile = {
          uid,
          email,
          displayName: displayName || email.split('@')[0],
          photoURL: '#10b981', // Default emerald green avatar
          phoneNumber: ''
        };
        await setDoc(docRef, defaultProfile);
        return defaultProfile;
      }
    } catch (err) {
      console.error("Error retrieving user profile from Firestore:", err);
      // Fallback
      return {
        uid,
        email,
        displayName: displayName || email.split('@')[0],
        photoURL: '#10b981'
      };
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user: any) => {
      if (user) {
        const profile = await fetchProfile(user.uid, user.email, user.displayName);
        setCurrentUser(profile);
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signup = async (email: string, psw: string) => {
    return fbCreateUser(auth, email, psw);
  };

  const login = async (email: string, psw: string) => {
    return fbLogin(auth, email, psw);
  };

  const logout = async () => {
    return fbLogout(auth);
  };

  const resetPassword = async (email: string) => {
    return fbReset(auth, email);
  };

  const refreshUserProfile = async () => {
    if (currentUser) {
      const profile = await fetchProfile(currentUser.uid, currentUser.email, currentUser.displayName);
      setCurrentUser(profile);
    }
  };

  return (
    <AuthContext.Provider value={{ currentUser, loading, signup, login, logout, resetPassword, refreshUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
