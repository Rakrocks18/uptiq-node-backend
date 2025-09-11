import type { Request, Response } from "express";
import { ZodError } from "zod";
import { User, UserAuth } from "../../types/zod_schemas.js";
import { hashPassword } from "../../utils/passwordHandler.js";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../../utils/token.js";
import {
  createUser,
  createAuth,
  createToken,
} from "../postController.utils.js";

async function registerUser(req: Request, res: Response) {
  const firstName = req.get("firstName");
  const middleName = req.get("middleName");
  const lastName = req.get("lastName");
  const email = req.get("email");
  const password = req.get("password");

  let p_user: {
    id: string;
    first_name: string;
    middle_name: string | null;
    last_name: string;
    email: string;
  };

  let user: {
    firstName: string;
    middleName?: string | undefined;
    lastName: string;
    email: string;
  };

  let userAuth: { email: string; password: string };

  try {
    user = User.parse({
      firstName,
      middleName,
      lastName,
      email,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      console.error(error);
      return res.status(400).json({ success: false, error: error });
    } else {
      console.error(error);
      return res.status(500).json({ success: false, error: error });
    }
  }

  try {
    userAuth = UserAuth.parse({
      email,
      password,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      console.error(error);
      return res.status(400).json({ success: false, error: error });
    } else {
      console.error(error);
      return res.status(500).json({ success: false, error: error });
    }
  }

  try {
    const hashedPassword = await hashPassword(userAuth.password);
    userAuth.password = hashedPassword;
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: error });
  }

  try {
    p_user = await createUser(user);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: error });
  }

  try {
    await createAuth(p_user.id, userAuth);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: error });
  }

  try {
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
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: error });
  }
}

export { registerUser };
