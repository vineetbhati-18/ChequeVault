// Interface mappings for Firebase compatibility
export interface User {
  uid: string;
  email: string;
  displayName?: string;
  phoneNumber?: string;
  photoURL?: string; // used for avatar background color
}

class MockAuth {
  private listeners: ((user: User | null) => void)[] = [];
  private currentUserObj: User | null = null;

  constructor() {
    const savedUser = localStorage.getItem('cms_current_user');
    if (savedUser) {
      try {
        this.currentUserObj = JSON.parse(savedUser);
      } catch (e) {
        this.currentUserObj = null;
      }
    }
  }

  get currentUser() {
    return this.currentUserObj;
  }

  setCurrentUser(user: User | null) {
    this.currentUserObj = user;
    if (user) {
      localStorage.setItem('cms_current_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('cms_current_user');
    }
    this.notifyListeners();
  }

  onAuthStateChanged(callback: (user: User | null) => void) {
    this.listeners.push(callback);
    callback(this.currentUser);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(l => l(this.currentUser));
  }
}

export const mockAuth = new MockAuth();

export const mockCreateUserWithEmailAndPassword = async (_auth: any, email: string, psw: string) => {
  await new Promise(r => setTimeout(r, 600));
  const users = JSON.parse(localStorage.getItem('cms_users') || '[]');
  if (users.find((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error('auth/email-already-in-use');
  }
  const newUser: User = {
    uid: 'u_' + Math.random().toString(36).substring(2, 11),
    email,
    displayName: email.split('@')[0],
    photoURL: '#10b981', // default avatar color: emerald
  };
  users.push({ ...newUser, password: psw });
  localStorage.setItem('cms_users', JSON.stringify(users));
  
  // Create user record in firestore as well
  const key = `cms_db_users_${newUser.uid}`;
  localStorage.setItem(key, JSON.stringify(newUser));

  mockAuth.setCurrentUser(newUser);
  return { user: newUser };
};

export const mockSignInWithEmailAndPassword = async (_auth: any, email: string, psw: string) => {
  await new Promise(r => setTimeout(r, 600));
  const users = JSON.parse(localStorage.getItem('cms_users') || '[]');
  const user = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === psw);
  if (!user) {
    throw new Error('auth/invalid-credential');
  }
  const cleanUser: User = { 
    uid: user.uid, 
    email: user.email, 
    displayName: user.displayName || user.email.split('@')[0], 
    phoneNumber: user.phoneNumber,
    photoURL: user.photoURL || '#10b981'
  };
  mockAuth.setCurrentUser(cleanUser);
  return { user: cleanUser };
};

export const mockSignOut = async (_auth: any) => {
  await new Promise(r => setTimeout(r, 300));
  mockAuth.setCurrentUser(null);
};

export const mockSendPasswordResetEmail = async (_auth: any, email: string) => {
  await new Promise(r => setTimeout(r, 500));
  const users = JSON.parse(localStorage.getItem('cms_users') || '[]');
  const user = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    throw new Error('auth/user-not-found');
  }
  return true;
};

// Firestore Mocks
export const mockDb = {};

export interface DocumentReference {
  collection: string;
  id: string;
}

export const mockDoc = (_db: any, collection: string, id: string): DocumentReference => {
  return { collection, id };
};

export const mockGetDoc = async (docRef: DocumentReference) => {
  await new Promise(r => setTimeout(r, 300));
  const key = `cms_db_${docRef.collection}_${docRef.id}`;
  const data = localStorage.getItem(key);
  return {
    exists: () => data !== null,
    data: () => (data ? JSON.parse(data) : null),
  };
};

export const mockSetDoc = async (docRef: DocumentReference, data: any) => {
  await new Promise(r => setTimeout(r, 300));
  const key = `cms_db_${docRef.collection}_${docRef.id}`;
  localStorage.setItem(key, JSON.stringify(data));
};

export const mockUpdateDoc = async (docRef: DocumentReference, data: any) => {
  await new Promise(r => setTimeout(r, 300));
  const key = `cms_db_${docRef.collection}_${docRef.id}`;
  const existing = localStorage.getItem(key);
  const current = existing ? JSON.parse(existing) : {};
  const updated = { ...current, ...data };
  localStorage.setItem(key, JSON.stringify(updated));
  
  // Sync changes to auth state if profile was updated
  if (docRef.collection === 'users' && mockAuth.currentUser?.uid === docRef.id) {
    const updatedUser = { ...mockAuth.currentUser, ...updated };
    mockAuth.setCurrentUser(updatedUser);
  }
};
