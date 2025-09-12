declare function createUser(user: {
    firstName: string;
    middleName?: string | undefined;
    lastName: string;
    email: string;
}): Promise<{
    email: string;
    id: string;
    first_name: string;
    middle_name: string | null;
    last_name: string;
}>;
declare function createAuth(userId: string, userAuth: {
    email: string;
    password: string;
}): Promise<void>;
declare function createToken(userId: string, accessToken: string, refreshToken: string): Promise<void>;
declare function validateUserLogin(email: string, password: string): Promise<[boolean, string]>;
declare function getToken(userId: string): Promise<{
    accessToken: string;
    refreshToken: string;
} | null>;
declare function getUserData(userId: string): Promise<{
    email: string;
    first_name: string;
} | null>;
declare function getUserID(email: string): Promise<string | undefined>;
export { createUser, createAuth, createToken, validateUserLogin, getToken, getUserData, getUserID, };
//# sourceMappingURL=postController.utils.d.ts.map