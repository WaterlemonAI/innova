import { listEntries } from "../../../db/cms";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const entries = await listEntries({ publicOnly: true });
    const grouped = entries.reduce<Record<string, typeof entries>>(
      (result, entry) => {
        (result[entry.type] ||= []).push(entry);
        return result;
      },
      {},
    );
    return Response.json({ entries, grouped, content: grouped });
  } catch {
    return Response.json({ entries: [], grouped: {}, fallback: true });
  }
}
