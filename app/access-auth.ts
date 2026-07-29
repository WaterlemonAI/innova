import { headers } from "next/headers";

const USER_EMAIL_HEADER = "cf-access-authenticated-user-email";

export type AccessUser = {
  email: string;
};

/**
 * Cloudflare Access strips any client-supplied `Cf-Access-*` header and
 * replaces it with its own before forwarding the request to this Worker, so
 * the header is only present (and trustworthy) once an Access policy
 * protects the route. Configure that policy in the Cloudflare Zero Trust
 * dashboard for `/admin*` and `/api/admin/*`.
 */
export async function getAccessUser(): Promise<AccessUser | null> {
  const requestHeaders = await headers();
  const email = requestHeaders.get(USER_EMAIL_HEADER);
  return email ? { email } : null;
}
