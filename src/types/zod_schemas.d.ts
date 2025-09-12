import { z } from "zod";
declare const User: z.ZodObject<{
    firstName: z.ZodString;
    middleName: z.ZodOptional<z.ZodString>;
    lastName: z.ZodString;
    email: z.ZodEmail;
}, z.core.$strip>;
declare const UserAuth: z.ZodObject<{
    email: z.ZodEmail;
    password: z.ZodString;
}, z.core.$strip>;
declare const DocUrl: z.ZodURL;
declare const UserEmail: z.ZodEmail;
export { User, UserAuth, DocUrl, UserEmail };
//# sourceMappingURL=zod_schemas.d.ts.map