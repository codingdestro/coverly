import crypto from "crypto";

export const generateSalt = (): string => {
  return crypto.randomBytes(32).toString("hex").normalize();
};

export const hashPassword = (password: string, salt: string): string => {
  return crypto
    .pbkdf2Sync(password, salt, 10000, 64, "sha512")
    .toString("hex")
    .normalize();
};

export const comparePassword = (
  password: string,
  salt: string,
  hash: string,
): boolean => {
  return (
    crypto
      .pbkdf2Sync(password, salt, 10000, 64, "sha512")
      .toString("hex")
      .normalize() === hash
  );
};

export const generateUUID = (): string => {
  return crypto.randomUUID();
};
