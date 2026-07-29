import { getAccessUser } from "../access-auth";
import AdminDashboard from "./AdminDashboard";
import Link from "next/link";

export const dynamic = "force-dynamic";

const ACCESS_SIGN_OUT_PATH = "/cdn-cgi/access/logout";

export default async function AdminPage() {
  const user = await getAccessUser();
  if (!user || user.email.toLowerCase() !== "arbaz.uddin@gmail.com") {
    return (
      <main className="admin-denied">
        <div>
          <span>INNOVA SMILES EDU</span>
          <h1>Administrator access required.</h1>
          <p>This account is not authorised to manage website content.</p>
          <Link href="/">Return to website</Link>
        </div>
      </main>
    );
  }

  return (
    <AdminDashboard
      user={{ name: user.email, email: user.email }}
      signOutUrl={ACCESS_SIGN_OUT_PATH}
    />
  );
}
