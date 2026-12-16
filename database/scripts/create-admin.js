/**
 * Creates a pilot administrator account (there is no public sign-up).
 *   npm run db:create-admin -- --name "Full Name" --email someone@example.com
 * The password is typed at the prompt (not passed as an argument, so it is not stored in shell history).
 *
 * Owner: T-1.4 (Gebremariam Godad).
 * TODO(T-1.4):
 *  - read --name and --email (node:util parseArgs);
 *  - prompt for the password twice (node:readline), minimum ADMIN_PASSWORD_MIN_LENGTH (10) characters;
 *  - hash with bcryptjs (cost 12) and INSERT into admin_account;
 *  - print "Administrator <email> created" - never print the password or the hash.
 */
console.error('Not implemented yet: create-admin (T-1.4).');
process.exit(1);
