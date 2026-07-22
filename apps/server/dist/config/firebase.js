import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
let firebaseApp;
try {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
    if (!projectId || !clientEmail || !privateKey) {
        throw new Error('Missing Firebase Admin credentials. Check FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY in .env');
    }
    firebaseApp = initializeApp({
        credential: cert({ projectId, clientEmail, privateKey }),
    });
    console.log('✓ Firebase Admin initialized');
}
catch (error) {
    if (error.code === 'app/duplicate-app') {
        firebaseApp = error.app;
        console.log('✓ Firebase Admin (already initialized)');
    }
    else {
        console.error('✗ Firebase Admin initialization failed:', error);
        throw error;
    }
}
export const adminAuth = getAuth(firebaseApp);
export default firebaseApp;
//# sourceMappingURL=firebase.js.map