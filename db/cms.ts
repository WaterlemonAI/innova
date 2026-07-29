import { env } from "cloudflare:workers";

export type CmsEntry = {
  id: string;
  type: string;
  title: string;
  slug: string;
  status: string;
  data: Record<string, unknown>;
  sortOrder: number;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
};

const seedEntries: Array<Omit<CmsEntry, "createdAt" | "updatedAt">> = [
  {
    id: "section-hero",
    type: "section",
    title: "Homepage Hero",
    slug: "homepage-hero",
    status: "published",
    sortOrder: 1,
    featured: true,
    data: {
      eyebrow: "Dental learning, orchestrated",
      headline: "Learn with the minds moving dentistry forward.",
      description:
        "A connected ecosystem of clinical education, hands-on mastery and global professional exchange—built for the way modern dentists grow.",
      primaryCta: "Explore SIFME 2026",
      secondaryCta: "Browse learning pathways",
    },
  },
  {
    id: "section-about",
    type: "section",
    title: "About Innova Smiles Edu",
    slug: "homepage-about",
    status: "published",
    sortOrder: 2,
    featured: false,
    data: {
      headline: "Education that moves from knowledge to practice.",
      description:
        "Innova Smiles Edu is an execution partner for premium dental learning experiences across the Middle East, Africa and Asia.",
    },
  },
  {
    id: "event-sifme-2026",
    type: "event",
    title: "Style Italiano Family Middle East Summit 2026",
    slug: "sifme-2026",
    status: "active",
    sortOrder: 1,
    featured: true,
    data: {
      startDate: "2026-10-24",
      endDate: "2026-10-25",
      venue: "Grand Plaza Mövenpick, Media City",
      city: "Dubai",
      description:
        "Two days of multidisciplinary clinical education, hands-on workshops and global professional exchange.",
      registrationUrl: "https://innovasmilesedu.com/#pricing",
      participantBrochure:
        "https://innovasmilesedu.com/wp-content/uploads/2026/07/SIFME-Registration-Bro-2026-copy.pdf",
    },
  },
  {
    id: "course-biomimetic",
    type: "course",
    title: "Bioactive & Biomimetic Dentistry",
    slug: "bioactive-biomimetic-dentistry",
    status: "published",
    sortOrder: 1,
    featured: true,
    data: {
      category: "Clinical dentistry",
      description:
        "Move from material selection to predictable, tooth-preserving restorative workflows.",
      meta: "2 lessons · Self-paced",
      accent: "mint",
      fee: "Contact us",
    },
  },
  {
    id: "course-endodontics",
    type: "course",
    title: "Conservative Dentistry — Endodontics",
    slug: "conservative-dentistry-endodontics",
    status: "published",
    sortOrder: 2,
    featured: true,
    data: {
      category: "Clinical dentistry",
      description:
        "Evidence-led diagnosis, access, shaping and restoration for better clinical outcomes.",
      meta: "Expert-led · Certificate",
      accent: "blue",
      fee: "Contact us",
    },
  },
  {
    id: "fee-professional",
    type: "fee",
    title: "Professional",
    slug: "professional-pass",
    status: "published",
    sortOrder: 1,
    featured: true,
    data: {
      amount: "1750",
      currency: "AED",
      note: "Early bird until 30 July 2026",
      eventSlug: "sifme-2026",
    },
  },
  {
    id: "fee-student",
    type: "fee",
    title: "Student",
    slug: "student-pass",
    status: "published",
    sortOrder: 2,
    featured: false,
    data: {
      amount: "1200",
      currency: "AED",
      note: "Valid student ID required",
      eventSlug: "sifme-2026",
    },
  },
  {
    id: "sponsor-tramonte",
    type: "sponsor",
    title: "Società di Scienza Tramonte",
    slug: "societa-scienza-tramonte",
    status: "published",
    sortOrder: 1,
    featured: true,
    data: { tier: "Platinum", logo: "/sponsors/societa-scienza-tramonte.webp", website: "" },
  },
  {
    id: "sponsor-enp",
    type: "sponsor",
    title: "ENP",
    slug: "enp",
    status: "published",
    sortOrder: 2,
    featured: true,
    data: { tier: "Platinum", logo: "/sponsors/enp.png", website: "" },
  },
  {
    id: "sponsor-denjoy",
    type: "sponsor",
    title: "Denjoy",
    slug: "denjoy",
    status: "published",
    sortOrder: 3,
    featured: true,
    data: { tier: "Platinum", logo: "/sponsors/denjoy.png", website: "" },
  },
];

function db() {
  if (!env.DB) throw new Error("D1 binding DB is unavailable.");
  return env.DB;
}

export async function ensureCmsSchema() {
  const d1 = db();
  await d1.batch([
    d1.prepare(`CREATE TABLE IF NOT EXISTS cms_entries (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      slug TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      data TEXT NOT NULL DEFAULT '{}',
      sort_order INTEGER NOT NULL DEFAULT 0,
      featured INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`),
    d1.prepare(
      "CREATE INDEX IF NOT EXISTS cms_entries_type_status_idx ON cms_entries(type, status)",
    ),
    d1.prepare(
      "CREATE UNIQUE INDEX IF NOT EXISTS cms_entries_type_slug_idx ON cms_entries(type, slug)",
    ),
  ]);

  const count = await d1
    .prepare("SELECT COUNT(*) AS count FROM cms_entries")
    .first<{ count: number }>();
  if (Number(count?.count ?? 0) === 0) {
    const now = new Date().toISOString();
    await d1.batch(
      seedEntries.map((entry) =>
        d1
          .prepare(
            `INSERT INTO cms_entries
             (id, type, title, slug, status, data, sort_order, featured, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .bind(
            entry.id,
            entry.type,
            entry.title,
            entry.slug,
            entry.status,
            JSON.stringify(entry.data),
            entry.sortOrder,
            entry.featured ? 1 : 0,
            now,
            now,
          ),
      ),
    );
  }
}

function mapRow(row: Record<string, unknown>): CmsEntry {
  return {
    id: String(row.id),
    type: String(row.type),
    title: String(row.title),
    slug: String(row.slug),
    status: String(row.status),
    data: JSON.parse(String(row.data || "{}")),
    sortOrder: Number(row.sort_order || 0),
    featured: Boolean(row.featured),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function listEntries(options?: {
  type?: string;
  publicOnly?: boolean;
}) {
  await ensureCmsSchema();
  const conditions: string[] = [];
  const values: unknown[] = [];
  if (options?.type) {
    conditions.push("type = ?");
    values.push(options.type);
  }
  if (options?.publicOnly) {
    conditions.push(
      "(status = 'published' OR (type = 'event' AND status IN ('active', 'planned', 'closed')))",
    );
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await db()
    .prepare(
      `SELECT * FROM cms_entries ${where} ORDER BY type, sort_order, updated_at DESC`,
    )
    .bind(...values)
    .all<Record<string, unknown>>();
  return result.results.map(mapRow);
}

export async function upsertEntry(
  input: Partial<CmsEntry> & Pick<CmsEntry, "type" | "title">,
) {
  await ensureCmsSchema();
  const now = new Date().toISOString();
  const id = input.id || crypto.randomUUID();
  const slug =
    input.slug ||
    input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  await db()
    .prepare(
      `INSERT INTO cms_entries
       (id, type, title, slug, status, data, sort_order, featured, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         type = excluded.type,
         title = excluded.title,
         slug = excluded.slug,
         status = excluded.status,
         data = excluded.data,
         sort_order = excluded.sort_order,
         featured = excluded.featured,
         updated_at = excluded.updated_at`,
    )
    .bind(
      id,
      input.type,
      input.title,
      slug,
      input.status || "draft",
      JSON.stringify(input.data || {}),
      input.sortOrder || 0,
      input.featured ? 1 : 0,
      input.createdAt || now,
      now,
    )
    .run();
  const saved = await db()
    .prepare("SELECT * FROM cms_entries WHERE id = ?")
    .bind(id)
    .first<Record<string, unknown>>();
  return saved ? mapRow(saved) : null;
}

export async function deleteEntry(id: string) {
  await ensureCmsSchema();
  await db().prepare("DELETE FROM cms_entries WHERE id = ?").bind(id).run();
}
