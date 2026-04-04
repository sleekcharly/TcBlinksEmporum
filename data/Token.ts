import { db } from '@/lib/firebase';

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
 * @returns {Query<TokenProps>} A typed Firestore Query object.
 */
export const getVerificationTokenByEmailRef = (email: string) =>
  query(
    collection(db, 'verificationToken'),
    where('email', '==', email),
  ).withConverter(tokenConverter);

export const getVerificationTokenByIdRef = (id: string) =>
  query(
    collection(db, 'verificationToken'),
    where('id', '==', id),
  ).withConverter(tokenConverter);

export const getVerificationTokenByTokenRef = (token: string) =>
  query(
    collection(db, 'verificationToken'),
    where('token', '==', token),
  ).withConverter(tokenConverter);

/**
 * Generates a Firestore query configuration to fetch a password reset token by email.
 * 
 * @param {string} email - The user's email address.
 * @returns {Query<TokenProps>} A typed Firestore Query object.
 */
export const getPasswordResetTokenByEmailRef = (email: string) =>
  query(
    collection(db, 'passwordResetToken'),
    where('email', '==', email),
  ).withConverter(tokenConverter);

/**
 * Generates a Firestore query configuration to fetch a password reset token by token string.
 * 
 * @param {string} token - The unique reset token string.
 * @returns {Query<TokenProps>} A typed Firestore Query object.
 */
export const getPasswordResetTokenByTokenRef = (token: string) =>
  query(
    collection(db, 'passwordResetToken'),
    where('token', '==', token),
  ).withConverter(tokenConverter);
