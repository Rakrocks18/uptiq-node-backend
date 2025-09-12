/**
 * Hashes a given password using bcrypt.
 * @param password The plain-text password to hash.
 * @returns The hashed password string.
 */
export declare function hashPassword(password: string): Promise<string>;
/**
 * Compares a plain-text password with a hashed password.
 * @param password The plain-text password to compare.
 * @param hash The hashed password to compare against.
 * @returns A boolean indicating if the passwords match.
 */
export declare function comparePassword(password: string, hash: string): Promise<boolean>;
//# sourceMappingURL=passwordHandler.d.ts.map