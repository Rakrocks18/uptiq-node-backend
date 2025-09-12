import { PrismaClient } from "../generated/prisma/index.js";
// Use a global variable to store the PrismaClient instance.
// This is a best practice to prevent the creation of multiple instances
// during development, especially with hot-reloading.
let prisma;
// We check if we are in a production environment.
if (process.env.NODE_ENV === "production") {
    // In production, we create a single, shared instance.
    prisma = new PrismaClient();
}
else {
    // In development, we use a global object to ensure that the client is
    // not re-created on every hot-reload. The `global` object persists
    // across module reloads.
    if (!global.prisma) {
        global.prisma = new PrismaClient();
    }
    prisma = global.prisma;
}
// Export the singleton instance for use throughout the application.
export default prisma;
//# sourceMappingURL=prisma_client.js.map