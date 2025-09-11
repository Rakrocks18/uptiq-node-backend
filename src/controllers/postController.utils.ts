import prisma from "../utils/prisma_client.js";
import { comparePassword, hashPassword } from "../utils/passwordHandler.js";

async function createUser(user: {
  firstName: string;
  middleName?: string | undefined;
  lastName: string;
  email: string;
}) {
  return await prisma.user.create({
    data: {
      first_name: user.firstName,
      middle_name: user.middleName || "",
      last_name: user.lastName,
      email: user.email,
      documents: {},
      auth: {},
      tokens: {},
    },
  });
}

async function createAuth(
  userId: string,
  userAuth: { email: string; password: string },
) {
  await prisma.userAuth.create({
    data: {
      userId: userId,
      email: userAuth.email,
      passwordHash: userAuth.password,
    },
  });
}

async function createToken(
  userId: string,
  accessToken: string,
  refreshToken: string,
) {
  await prisma.tokens.upsert({
    where: { userId: userId },
    create: {
      userId: userId,
      accessToken: accessToken,
      refreshToken: refreshToken,
    },
    update: {
      accessToken: accessToken,
      refreshToken: refreshToken,
    },
  });
}

async function validateUserLogin(
  email: string,
  password: string,
): Promise<[boolean, string]> {
  const hashedpassword = await prisma.userAuth.findUnique({
    where: { email: email },
    select: { passwordHash: true, userId: true },
  });

  if (!hashedpassword) {
    return Promise.resolve([false, "User not found"]);
  }

  if (!hashedpassword.passwordHash) {
    return Promise.resolve([false, "Password not set"]);
  }

  const isValid = await comparePassword(password, hashedpassword.passwordHash);

  if (!isValid) {
    return Promise.resolve([true, hashedpassword.userId]);
  } else {
    return Promise.resolve([false, "Invalid password"]);
  }
}

async function getToken(userId: string) {
  const token = await prisma.tokens.findUnique({
    where: { userId: userId },
    select: { accessToken: true, refreshToken: true },
  });

  return token;
}

async function getUserData(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, first_name: true },
  });

  return user;
}

async function getUserID(email: string) {
  const user = await prisma.userAuth.findUnique({
    where: { email: email },
    select: { userId: true },
  });

  return user?.userId;
}

export {
  createUser,
  createAuth,
  createToken,
  validateUserLogin,
  getToken,
  getUserData,
  getUserID,
};
