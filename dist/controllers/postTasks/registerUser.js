import { ZodError } from "zod";
import { User, UserAuth } from "../../types/zod_schemas.js";
import { hashPassword } from "../../utils/passwordHandler.js";
import { generateAccessToken, generateRefreshToken, } from "../../utils/token.js";
import { createUser, createAuth, createToken, } from "../postController.utils.js";
async function registerUser(req, res) {
    try {
        const { firstName, middleName, lastName, email, password } = req.body;
        const user = User.parse({
            firstName,
            middleName,
            lastName,
            email,
        });
        const userAuth = UserAuth.parse({
            email,
            password,
        });
        const hashedPassword = await hashPassword(userAuth.password);
        userAuth.password = hashedPassword;
        const p_user = await createUser(user);
        await createAuth(p_user.id, userAuth);
        const accessToken = await generateAccessToken(p_user.id);
        const refreshToken = await generateRefreshToken(p_user.id);
        await createToken(p_user.id, accessToken, refreshToken);
        return res.status(201).json({
            success: true,
            data: {
                user: p_user,
                accessToken: accessToken,
                refreshToken: refreshToken,
            },
        });
    }
    catch (error) {
        if (error instanceof ZodError) {
            console.error(error);
            return res.status(400).json({ success: false, error: error });
        }
        else {
            console.error(error);
            return res.status(500).json({ success: false, error: error });
        }
    }
}
export { registerUser };
//# sourceMappingURL=registerUser.js.map