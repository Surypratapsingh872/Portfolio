import type { Request, Response, NextFunction } from 'express';
import { env, supabaseAdmin, supabasePublic } from '../config/env.ts';

export interface AuthenticatedAdminRequest extends Request {
  adminUser?: {
    id: string;
    email: string;
  };
}

/**
 * Strictly enforces server-side owner-only authentication & authorization.
 * - Verifies Supabase JWT token from Authorization header.
 * - Checks email matches ADMIN_EMAIL (case-insensitive).
 * - If ADMIN_ALLOWED_USER_ID is configured, also checks exact user ID match.
 * - Returns 401 when unauthenticated, 403 when authenticated but not the owner.
 */
export async function requireAdmin(
  req: AuthenticatedAdminRequest,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'Authentication required. Please sign in to the owner dashboard.',
    });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Missing bearer access token.' });
    return;
  }

  const client = supabaseAdmin || supabasePublic;
  if (!client) {
    res.status(503).json({
      error:
        'Supabase server authentication is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in server environment variables.',
    });
    return;
  }

  try {
    const { data, error } = await client.auth.getUser(token);
    if (error || !data?.user) {
      res.status(401).json({ error: 'Invalid or expired session token.' });
      return;
    }

    const userEmail = (data.user.email || '').toLowerCase();
    const isAllowedEmail = userEmail === env.adminEmail;
    const isAllowedId = env.adminAllowedUserId
      ? data.user.id === env.adminAllowedUserId
      : true;

    if (!isAllowedEmail || !isAllowedId) {
      res.status(403).json({
        error: 'Forbidden. This account is not authorized to access the private admin dashboard.',
      });
      return;
    }

    req.adminUser = {
      id: data.user.id,
      email: userEmail,
    };

    next();
  } catch {
    res.status(401).json({ error: 'Unable to verify authentication session.' });
  }
}
