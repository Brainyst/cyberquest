import { createContext, useState, useEffect, useContext } from 'react';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile
} from 'firebase/auth';
import { auth, db } from '../services/firebase';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';

const AuthContext = createContext();

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);

    // 🔹 Register new user
    async function register(email, password, displayName) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);

        await updateProfile(userCredential.user, { displayName });

        const userRef = doc(db, 'users', userCredential.user.uid);
        
        const assignedRole = email.toLowerCase().includes('admin') ? 'admin' : 'user';

        await setDoc(userRef, {
            uid: userCredential.user.uid,
            email,
            displayName,
            role: assignedRole,
            totalScore: 0,
            quizzesAttempted: 0,
            highestScore: 0,
            createdAt: new Date()
        });

        return userCredential;
    }

    // 🔹 Login
    function login(email, password) {
        return signInWithEmailAndPassword(auth, email, password);
    }

    // 🔹 Logout
    function logout() {
        return signOut(auth);
    }

    // 🔹 Listen for auth state changes
    useEffect(() => {
        let unsubscribeSnapshot = null;

        const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
            setCurrentUser(user);

            // ✅ Allow app to render immediately
            setLoading(false);

            if (user) {
                const docRef = doc(db, 'users', user.uid);
                unsubscribeSnapshot = onSnapshot(docRef, (docSnap) => {
                    if (docSnap.exists()) {
                        setUserData(docSnap.data());
                    } else {
                        setUserData(null);
                    }
                }, (error) => {
                    console.error("Error fetching user data in realtime:", error);
                });
            } else {
                setUserData(null);
                if (unsubscribeSnapshot) unsubscribeSnapshot();
            }
        });

        return () => {
            unsubscribeAuth();
            if (unsubscribeSnapshot) unsubscribeSnapshot();
        };
    }, []);

    const value = {
        currentUser,
        userData,
        register,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {loading ? (
                <div style={{ color: "white", textAlign: "center", marginTop: "50px" }}>
                    Initializing...
                </div>
            ) : (
                children
            )}
        </AuthContext.Provider>
    );
}