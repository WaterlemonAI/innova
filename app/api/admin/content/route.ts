import { getChatGPTUser } from "../../../chatgpt-auth";
import {
  deleteEntry,
  listEntries,
  upsertEntry,
  type CmsEntry,
} from "../../../../db/cms";

export const dynamic = "force-dynamic";

const ADMIN_EMAILS = new Set(["arbaz.uddin@gmail.com"]);

async function authorized() {
  const user = await getChatGPTUser();
  return user && ADMIN_EMAILS.has(user.email.toLowerCase()) ? user : null;
}

export async function GET(request: Request) {
  if (!(await authorized())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const type = new URL(request.url).searchParams.get("type") || undefined;
  return Response.json({ entries: await listEntries({ type }) });
}

export async function POST(request: Request) {
  const user = await authorized();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json()) as Partial<CmsEntry>;
  if (!body.type || !body.title) {
    return Response.json(
      { error: "Type and title are required." },
      { status: 400 },
    );
  }
  const entry = await upsertEntry({
    ...body,
    type: body.type,
    title: body.title,
    data: { ...(body.data || {}), updatedBy: user.email },
  });
  return Response.json({ entry });
}

export async function DELETE(request: Request) {
  if (!(await authorized())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ error: "ID is required." }, { status: 400 });
  await deleteEntry(id);
  return Response.json({ deleted: true });
}
