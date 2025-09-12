import * as bcrypt from "bcryptjs";
// The number of salt rounds to use for hashing.
// A higher number increases security but also computation time.
const saltRounds = 10;
/**
 * Hashes a given password using bcrypt.
 * @param password The plain-text password to hash.
 * @returns The hashed password string.
 */
export async function hashPassword(password) {
    try {
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        return hashedPassword;
    }
    catch (error) {
        console.error("Error hashing password:", error);
        throw new Error("Failed to hash password.");
    }
}
/**
 * Compares a plain-text password with a hashed password.
 * @param password The plain-text password to compare.
 * @param hash The hashed password to compare against.
 * @returns A boolean indicating if the passwords match.
 */
export async function comparePassword(password, hash) {
    try {
        const isMatch = await bcrypt.compare(password, hash);
        return isMatch;
    }
    catch (error) {
        console.error("Error comparing password:", error);
        return false;
    }
}
//# sourceMappingURL=passwordHandler.js.map