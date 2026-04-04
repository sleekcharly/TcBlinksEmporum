import { db } from '@/lib/firebase';
import { adminDb } from '@/lib/firebase-admin';

import {
  DocumentData,
  FirestoreDataConverter,
  QueryDocumentSnapshot,
  SnapshotOptions,
  collection,
  query,
  where,
} from 'firebase/firestore';

/**
 * Interface representing the structure of a Token document in Firestore.
 */
interface TokenProps {
  id: string;
  email: string;
  token: string;
  expires: Date;
}

/**
 * Firestore data converter for Token documents.
 * Handles the mapping between the TokenProps TypeScript interface and the Firestore DocumentData.
 */
export const tokenConverter: FirestoreDataConverter<TokenProps> = {
  toFirestore: function (token: TokenProps): DocumentData {
    return {
      id: token.id,
      email: token.email,
      token: token.token,
      expires: token.expires,
    };
  },

  fromFirestore: function (
    snapshot: QueryDocumentSnapshot,
    options: SnapshotOptions,
  ): TokenProps {
    const data = snapshot.data(options);

    return {
      id: snapshot.id,
      email: data.email,
      token: data.token,
      expires: data.expires,
    };
  },
};

/**
 * Generates a Firestore query configuration to fetch a verification token for a specific email.
 * 
 * @param {string} email - The email address to query the token for.
 * @returns {Promise<FirebaseFirestore.QuerySnapshot>} Snapshot containing the verification token if found.
 */
export const getVerificationTokenByEmailRef = async (email: string) =>
  await adminDb.collection('verificationToken').where('email', '==', email).get();

export const getVerificationTokenByIdRef = async (id: string) =>
  await adminDb.collection('verificationToken').where('id', '==', id).get();

export const getVerificationTokenByTokenRef = async (token: string) =>
  await adminDb.collection('verificationToken').where('token', '==', token).get();

/**
 * Generates a Firestore query configuration to fetch a password reset token by email.
 * 
 * @param {string} email - The user's email address.
 * @returns {Promise<FirebaseFirestore.QuerySnapshot>} Snapshot containing the password reset token.
 */
export const getPasswordResetTokenByEmailRef = async (email: string) =>
  await adminDb.collection('passwordResetToken').where('email', '==', email).get();

/**
 * Generates a Firestore query configuration to fetch a password reset token by token string.
 * 
 * @param {string} token - The unique reset token string.
 * @returns {Promise<FirebaseFirestore.QuerySnapshot>} Snapshot containing the password reset token.
 */
export const getPasswordResetTokenByTokenRef = async (token: string) =>
  await adminDb.collection('passwordResetToken').where('token', '==', token).get();
