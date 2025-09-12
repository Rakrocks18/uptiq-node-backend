import { ZodError } from "zod";
import { UserAuth } from "../../types/zod_schemas.js";
import { getUserData, getToken, validateUserLogin, } from "../postController.utils.js";
async function loginUser(req, res) {
    const user_auth = UserAuth.parse(req.body);
    const isValid = await validateUserLogin(user_auth.email, user_auth.password);
    if (!isValid[0]) {
        return res.status(400).json({ error: isValid[1] });
    }
    const tokens = await getToken(isValid[1]);
    const userdata = await getUserData(isValid[1]);
    return res.status(200).json({
        success: true,
        data: {
            tokens: {
                accessToken: tokens?.accessToken,
                refreshToken: tokens?.refreshToken,
            },
            user: {
                email: userdata?.email,
                first_name: userdata?.first_name,
            },
        },
    });
}
export { loginUser };
//# sourceMappingURL=loginUser.js.map