/**
 * Password hashing (NFR-10.3: salted hashes from a recognised algorithm, bcrypt).
 * Cost 12 in real use; a low cost in tests only, to keep them fast.
 */
import bcrypt from 'bcryptjs';
import { config } from '../config/env.js';

const ROUNDS = config.isTest ? 4 : 12;

/** A valid hash of a random value, compared against when the email is unknown so timing does not leak it. */
const DUMMY_HASH = bcrypt.hashSync('terminallink-dummy-password', ROUNDS);

export const hashPassword = (password) => bcrypt.hash(password, ROUNDS);

/** Compares in constant-ish time; a null hash still costs one bcrypt comparison. */
export const verifyPassword = (password, hash) => bcrypt.compare(password, hash ?? DUMMY_HASH);
