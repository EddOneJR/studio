
import { NextRequest, NextResponse } from 'next/server';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, doc, setDoc } from 'firebase-admin/firestore';
import { adminApp } from '@/lib/firebase-admin'; // Import the initialized instance

// This function handles POST requests to /api/create-user
export async function POST(req: NextRequest) {
  try {
    // Ensure the admin app is initialized and get auth and firestore services
    const adminAuth = getAuth(adminApp);
    const adminDb = getFirestore(adminApp);

    // Parse the request body
    const body = await req.json();
    const { email, password, name, role } = body;

    // Validate required fields
    if (!email || !password || !name || !role) {
      return NextResponse.json({ success: false, message: 'Missing required fields.' }, { status: 400 });
    }

    // Special logic for the admin user to reset access
    if (email.toLowerCase() === 'jjuniorfla2@gmail.com') {
      let userRecord;
      try {
        // Try to get the user by email
        userRecord = await adminAuth.getUserByEmail(email);
        // If found, force update the password and display name
        await adminAuth.updateUser(userRecord.uid, {
          password: '123456',
          displayName: name,
        });
      } catch (error: any) {
        // If not found, create the user from scratch with the default password
        if (error.code === 'auth/user-not-found') {
          userRecord = await adminAuth.createUser({
            email: email,
            password: '123456',
            displayName: name,
          });
        } else {
          // If it's another error, re-throw to be caught by the outer catch
          throw error;
        }
      }

      // Ensure the Firestore profile is correct and active
      await setDoc(doc(adminDb, 'users', userRecord.uid), {
        name,
        email,
        role: 'Admin',
        status: 'Ativo',
      }, { merge: true });

      return NextResponse.json({ success: true, message: 'Admin account configured. Please log in.' }, { status: 200 });
    }

    // Logic for regular users
    const userRecord = await adminAuth.createUser({
      email,
      password,
      displayName: name,
    });

    await setDoc(doc(adminDb, 'users', userRecord.uid), {
      name,
      email,
      role,
      status: 'Ativo',
    });

    return NextResponse.json({ success: true, message: 'User created successfully.' }, { status: 201 });

  } catch (error: any) {
    // Log the detailed error on the server
    console.error('Error in /api/create-user:', error);

    // Return a generic but informative error message as a valid JSON response
    let message = error.message || 'An unknown error occurred.';
     if (error.code === 'auth/email-already-exists') {
      message = 'This email is already in use by another account.';
    } else if (error.code === 'auth/configuration-not-found') {
      message = 'Server configuration error: Firebase credentials not found for API route.';
    }
    
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
