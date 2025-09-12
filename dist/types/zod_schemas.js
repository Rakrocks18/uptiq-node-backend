import { z } from "zod";
const User = z.object({
    firstName: z.string().min(1).max(100),
    middleName: z.string().min(1).max(100).optional(),
    lastName: z.string().min(1).max(100),
    email: z.email(),
});
const UserAuth = z.object({
    email: z.email(),
    password: z.string().min(8).max(32),
});
const DocUrl = z.url();
const UserEmail = z.email();
export { User, UserAuth, DocUrl, UserEmail };
//# sourceMappingURL=zod_schemas.js.map