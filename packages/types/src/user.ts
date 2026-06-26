import type { z } from "zod";
import type { UserSchema, CreateUserSchema } from "@my-app/schemas";

export type User = z.infer<typeof UserSchema>;
export type CreateUserInput = z.infer<typeof CreateUserSchema>;
