import { createRemoteJWKSet, jwtVerify } from 'jose';
import { CF_ACCESS_AUD, CF_ACCESS_TEAM_DOMAIN } from 'astro:env/server';

export const CF_ACCESS_HEADER = 'cf-access-jwt-assertion';

const ACCESS_PROTECTED_PREFIXES = ['/admin', '/_actions'];

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;

function teamIssuer(): string {
  const host = CF_ACCESS_TEAM_DOMAIN.replace(/^https?:\/\//, '').replace(/\/+$/, '');
  return `https://${host}`;
}

export function isCfAccessEnabled(): boolean {
  return CF_ACCESS_TEAM_DOMAIN !== '' && CF_ACCESS_AUD !== '';
}

export function isAccessProtectedPath(pathname: string): boolean {
  return ACCESS_PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function isCfAccessTokenValid(token: string | null): Promise<boolean> {
  if (!token) return false;

  const issuer = teamIssuer();
  jwks ??= createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));

  try {
    await jwtVerify(token, jwks, { issuer, audience: CF_ACCESS_AUD });
    return true;
  } catch {
    return false;
  }
}
