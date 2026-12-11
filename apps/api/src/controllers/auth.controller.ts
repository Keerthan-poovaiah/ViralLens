
import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../config/database.js";
import {
  registerSchema,
  loginSchema,
} from "../schemas/auth.schema.js";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not configured");
}

const COOKIE_NAME = "virallens_token";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

function createToken(user: { id: string; email: string }) {
  return jwt.sign(
    { email: user.email },
    JWT_SECRET!,
    {
      subject: user.id,
      expiresIn: "1d",
    }
  );
}

export async function register(req: Request, res: Response) {
  const result = registerSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid registration data",
      errors: result.error.flatten().fieldErrors,
    });
  }

  const email = result.data.email.toLowerCase();
  const { password } = result.data;

  try {
    const passwordHash = await bcrypt.hash(password, 12);

    const query = await pool.query(
      `INSERT INTO users (email, password_hash)
       VALUES ($1, $2)
       ON CONFLICT (LOWER(email)) DO NOTHING
       RETURNING id, email`,
      [email, passwordHash]
    );

    if (query.rowCount === 0) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const user = query.rows[0];
    const token = createToken(user);

    res.cookie(COOKIE_NAME, token, {
      ...cookieOptions,
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user,
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create account",
    });
  }
}

export async function login(req: Request, res: Response) {
  const result = loginSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid login data",
      errors: result.error.flatten().fieldErrors,
    });
  }

  const email = result.data.email.toLowerCase();
  const { password } = result.data;

  try {
    const query = await pool.query(
      `SELECT id, email, password_hash
       FROM users
       WHERE LOWER(email) = $1`,
      [email]
    );

    if (query.rowCount === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const user = query.rows[0];

    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = createToken(user);

    res.cookie(COOKIE_NAME, token, {
      ...cookieOptions,
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user.id,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to log in",
    });
  }
}

export function logout(_req: Request, res: Response) {
  res.clearCookie(COOKIE_NAME, cookieOptions);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
}

export function getCurrentUser(req: Request, res: Response) {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
}
