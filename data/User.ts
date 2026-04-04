import { UserRole } from '@/lib';
import { db } from '@/lib/firebase';
import { adminDb } from '@/lib/firebase-admin';

import { ExtendedUser } from '@/next-auth';
import {
  DocumentData,
  FirestoreDataConverter,
  QueryDocumentSnapshot,
  SnapshotOptions,
  collection,
  doc,
  query,
  where,
} from 'firebase/firestore';

/**
 * Firestore data converter for User documents.
 * Handles typing User data automatically as it is read from or written to Firestore.
 */
const userConverter: FirestoreDataConverter<ExtendedUser> = {
  toFirestore: function (customer: ExtendedUser): DocumentData {
    return {
      email: customer.email,
      image: customer.image,
      name: customer.name,
      password: customer.password,
      role: customer.role as UserRole,
    };
  },

  fromFirestore: function (
    snapshot: QueryDocumentSnapshot,
    options: SnapshotOptions,
  ): ExtendedUser {
    const data = snapshot.data(options);

    return {
      id: snapshot.id,
      email: data.email,
      image: data.image,
      name: data.name,
      isOAuth: data.isOAuth,
      password: data.password,
      role: data.role,
    };
  },
};

/**
 * Generates a Firestore query configuration to fetch a user by their email address.
 *
 * @param {string} email - The email to search for.
 * @returns {Query<ExtendedUser>} A typed Firestore Query object for the user.
 */
export const getUserByEmailRef = async (email: string) =>
  await adminDb.collection('users').where('email', '==', email).get();
//   query(collection(db, 'users'), where('email', '==', email)).withConverter(
//     userConverter,
//   );

/**
 * Generates a Firestore document reference for fetching a user by their ID.
 *
 * @param {string} id - The unique user document ID.
 * @returns {DocumentReference<ExtendedUser>} A typed Firestore DocumentReference object.
 */
export const getUserByIdRef = async (id: string) =>
  await adminDb.collection('users').doc(id).get();
//   doc(db, 'users', id).withConverter(userConverter);
