import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  // Use Passport session authentication
  // Passport attaches the user to req.user if authenticated
  const user = (opts.req as any).user as User | undefined;

  return {
    req: opts.req,
    res: opts.res,
    user: user || null,
  };
}
