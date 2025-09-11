import { PrismaClient } from "../generated/prisma/index.js";

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}
