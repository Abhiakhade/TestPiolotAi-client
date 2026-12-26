import admin from "firebase-admin";

let firebaseAdmin = null;

try {
  if (!admin.apps.length) {
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;

    if (!serviceAccountJson) {
      throw new Error("FIREBASE_SERVICE_ACCOUNT is missing");
    }

    const serviceAccount = JSON.parse(serviceAccountJson);

    firebaseAdmin = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
  } else {
    firebaseAdmin = admin.app();
  }
} catch (error) {
  console.error("Firebase Admin initialization failed:", error.message);
}

export default firebaseAdmin;
