import { chatGPTSignOutPath, requireChatGPTUser } from "../chatgpt-auth";
import AdminDashboard from "./AdminDashboard";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await requireChatGPTUser("/admin");
  if (user.email.toLowerCase() !== "arbaz.uddin@gmail.com") {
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
      user={{ name: user.displayName, email: user.email }}
      signOutUrl={chatGPTSignOutPath("/")}
    />
  );
}
