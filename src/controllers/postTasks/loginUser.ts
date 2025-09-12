import type { Request, Response } from "express";
import { ZodError } from "zod";
import { UserAuth } from "../../types/zod_schemas.js";
import {
  getUserData,
  getToken,
  validateUserLogin,
} from "../postController.utils.js";

/**
 * Function to handle user login
 * @param req(email, password) - Express request object
 * @param res - Express response object
 * @returns res(email, first name, access token, refresh token) - Express response object
 * @description Handles user login by validating credentials, generating tokens, and returning user data.
 */
async function loginUser(req: Request, res: Response) {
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
