import { describe, expect, it } from "vitest";
import { signInSchema, signUpSchema } from "./auth-schemas";

describe("auth schemas", () => {
  it("accepts a valid sign-in payload", () => {
    const result = signInSchema.safeParse({
      email: "vendor@example.com",
      password: "password123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid email", () => {
    const result = signInSchema.safeParse({
      email: "not-an-email",
      password: "password123",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a short password", () => {
    const result = signInSchema.safeParse({
      email: "vendor@example.com",
      password: "short",
    });
    expect(result.success).toBe(false);
  });

  it("accepts a valid sign-up payload", () => {
    const result = signUpSchema.safeParse({
      name: "Jane Vendor",
      email: "vendor@example.com",
      password: "password123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a sign-up payload without a name", () => {
    const result = signUpSchema.safeParse({
      name: "",
      email: "vendor@example.com",
      password: "password123",
    });
    expect(result.success).toBe(false);
  });
});
