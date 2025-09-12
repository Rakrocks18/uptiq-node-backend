import * as jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();
const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;
const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET;
if (!accessTokenSecret || !refreshTokenSecret) {
    throw new Error("JWT secrets not defined in the config file");
}
export const generateAccessToken = async (userId) => {
    return jwt.sign({ userId }, accessTokenSecret, { expiresIn: "30m" });
};
export const generateRefreshToken = async (userId) => {
    return jwt.sign({ userId }, refreshTokenSecret, { expiresIn: "30m" });
};
//# sourceMappingURL=token.js.map