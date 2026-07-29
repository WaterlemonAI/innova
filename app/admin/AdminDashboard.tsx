"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Entry = {
  id: string;
  type: string;
  title: string;
  slug: string;
  status: string;
  data: Record<string, unknown>;
  sortOrder: number;
  featured: boolean;
  updatedAt: string;
};

type Props = {
  user: { name: string; email: string };
  signOutUrl: string;
};

const modules = [
  { type: "section", label: "Website Sections", icon: "◫" },
  { type: "event", label: "Events", icon: "◇" },
  { type: "course", label: "Courses", icon: "◉" },
  { type: "blog", label: "Blogs", icon: "✎" },
  { type: "announcement", label: "Announcements", icon: "⌁" },
  { type: "fee", label: "Fees & Passes", icon: "¤" },
  { type: "sponsor", label: "Sponsors", icon: "✦" },
];

const fieldMap: Record<
  string,
  Array<{ key: string; label: string; kind?: "textarea" | "date" | "number" }>
> = {
  section: [
    { key: "eyebrow", label: "Eyebrow text" },
    { key: "headline", label: "Headline" },
    { key: "description", label: "Description", kind: "textarea" },
    { key: "primaryCta", label: "Primary CTA" },
    { key: "secondaryCta", label: "Secondary CTA" },
  ],
  event: [
    { key: "startDate", label: "Start date", kind: "date" },
    { key: "endDate", label: "End date", kind: "date" },
    { key: "venue", label: "Venue" },
    { key: "city", label: "City" },
    { key: "description", label: "Description", kind: "textarea" },
    { key: "registrationUrl", label: "Registration URL" },
    { key: "participantBrochure", label: "Participant brochure URL" },
  ],
  course: [
    { key: "category", label: "Category" },
    { key: "description", label: "Description", kind: "textarea" },
    { key: "meta", label: "Format / duration" },
    { key: "fee", label: "Fee" },
    { key: "accent", label: "Card accent" },
  ],
  blog: [
    { key: "excerpt", label: "Excerpt", kind: "textarea" },
    { key: "author", label: "Author" },
    { key: "publishDate", label: "Publish date", kind: "date" },
    { key: "coverImage", label: "Cover image URL" },
    { key: "content", label: "Article content", kind: "textarea" },
  ],
  announcement: [
    { key: "message", label: "Announcement", kind: "textarea" },
    { key: "linkLabel", label: "Link label" },
    { key: "linkUrl", label: "Link URL" },
    { key: "expiresAt", label: "Expiry date", kind: "date" },
  ],
  fee: [
    { key: "amount", label: "Amount", kind: "number" },
    { key: "currency", label: "Currency" },
    { key: "note", label: "Pricing note" },
    { key: "eventSlug", label: "Event slug" },
  ],
  sponsor: [
    { key: "tier", label: "Sponsorship tier" },
    { key: "logo", label: "Logo URL or asset path" },
    { key: "website", label: "Website URL" },
  ],
};

const emptyEntry = (type: string): Entry => ({
  id: "",
  type,
  title: "",
  slug: "",
  status: type === "event" ? "planned" : "draft",
  data: {},
  sortOrder: 0,
  featured: false,
  updatedAt: "",
});

function readableDate(value: string) {
  if (!value) return "Not saved";
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export default function AdminDashboard({ user, signOutUrl }: Props) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [activeType, setActiveType] = useState("section");
  const [editing, setEditing] = useState<Entry | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [mobileNav, setMobileNav] = useState(false);

  async function loadEntries() {
    setLoading(true);
    const response = await fetch("/api/admin/content", { cache: "no-store" });
    const payload = await response.json();
    setEntries(payload.entries || []);
    setLoading(false);
  }

  useEffect(() => {
    fetch("/api/admin/content", { cache: "no-store" })
      .then((response) => response.json())
      .then((payload) => {
        setEntries(payload.entries || []);
        setLoading(false);
      });
  }, []);

  const visible = useMemo(
    () =>
      entries.filter(
        (entry) =>
          entry.type === activeType &&
          entry.title.toLowerCase().includes(search.toLowerCase()),
      ),
    [entries, activeType, search],
  );

  const counts = useMemo(
    () =>
      modules.reduce<Record<string, number>>((result, module) => {
        result[module.type] = entries.filter(
          (entry) => entry.type === module.type,
        ).length;
        return result;
      }, {}),
    [entries],
  );

  const activeModule = modules.find((item) => item.type === activeType)!;

  async function saveEntry() {
    if (!editing?.title.trim()) {
      setNotice("Add a title before saving.");
      return;
    }
    setSaving(true);
    const response = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(editing),
    });
    const payload = await response.json();
    setSaving(false);
    if (!response.ok) {
      setNotice(payload.error || "Could not save this item.");
      return;
    }
    setNotice("Saved. The website content has been updated.");
    setEditing(null);
    await loadEntries();
  }

  async function removeEntry(entry: Entry) {
    if (!window.confirm(`Delete “${entry.title}”? This cannot be undone.`)) return;
    const response = await fetch(
      `/api/admin/content?id=${encodeURIComponent(entry.id)}`,
      { method: "DELETE" },
    );
    if (response.ok) {
      setNotice("Item deleted.");
      await loadEntries();
    }
  }

  function setData(key: string, value: string) {
    if (!editing) return;
    setEditing({ ...editing, data: { ...editing.data, [key]: value } });
  }

  return (
    <main className="admin-shell">
      <aside className={mobileNav ? "admin-sidebar open" : "admin-sidebar"}>
        <Link className="admin-logo" href="/">
          <span><i /><i /><i /></span>
          <b>INNOVA <small>SMILES EDU</small></b>
        </Link>
        <nav>
          <p>CONTENT MANAGEMENT</p>
          {modules.map((item) => (
            <button
              key={item.type}
              className={activeType === item.type ? "active" : ""}
              onClick={() => {
                setActiveType(item.type);
                setEditing(null);
                setMobileNav(false);
              }}
            >
              <i>{item.icon}</i><span>{item.label}</span><small>{counts[item.type] || 0}</small>
            </button>
          ))}
        </nav>
        <div className="admin-user">
          <span>{user.name.slice(0, 1).toUpperCase()}</span>
          <div><b>{user.name}</b><small>{user.email}</small></div>
          <a href={signOutUrl} aria-label="Sign out">↗</a>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <button className="admin-menu" onClick={() => setMobileNav(!mobileNav)}>☰</button>
          <div>
            <span>WEBSITE ADMINISTRATION</span>
            <strong>Content command centre</strong>
          </div>
          <div className="admin-top-actions">
            <a href="/" target="_blank">View website ↗</a>
            <button onClick={() => setEditing(emptyEntry(activeType))}>+ Add new</button>
          </div>
        </header>

        <div className="admin-content">
          <section className="admin-overview">
            <div>
              <p className="admin-kicker">{activeModule.icon} {activeModule.label}</p>
              <h1>Manage {activeModule.label.toLowerCase()}</h1>
              <p>Create, edit, order and publish content shown across the Innova Smiles website.</p>
            </div>
            <div className="admin-metrics">
              <span><small>TOTAL</small><strong>{counts[activeType] || 0}</strong></span>
              <span><small>LIVE</small><strong>{visible.filter((item) => ["published", "active"].includes(item.status)).length}</strong></span>
              <span><small>DRAFT</small><strong>{visible.filter((item) => ["draft", "planned"].includes(item.status)).length}</strong></span>
            </div>
          </section>

          {notice && (
            <div className="admin-notice">
              <span>{notice}</span>
              <button onClick={() => setNotice("")}>×</button>
            </div>
          )}

          <section className="admin-table-card">
            <div className="admin-table-tools">
              <label>
                <span>⌕</span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={`Search ${activeModule.label.toLowerCase()}…`}
                />
              </label>
              <button onClick={() => loadEntries()}>Refresh</button>
            </div>
            {loading ? (
              <div className="admin-empty">Loading content…</div>
            ) : visible.length === 0 ? (
              <div className="admin-empty">
                <span>{activeModule.icon}</span>
                <h3>No {activeModule.label.toLowerCase()} yet</h3>
                <p>Create the first item to make this area useful.</p>
                <button onClick={() => setEditing(emptyEntry(activeType))}>Add new</button>
              </div>
            ) : (
              <div className="admin-table">
                <div className="admin-table-head">
                  <span>CONTENT</span><span>STATUS</span><span>ORDER</span><span>UPDATED</span><span />
                </div>
                {visible.map((entry) => (
                  <article key={entry.id}>
                    <div>
                      {entry.type === "sponsor" && entry.data.logo ? (
                        <img src={String(entry.data.logo)} alt="" />
                      ) : (
                        <span className="entry-icon">{activeModule.icon}</span>
                      )}
                      <div><b>{entry.title}</b><small>/{entry.slug}</small></div>
                    </div>
                    <span className={`status-badge ${entry.status}`}>{entry.status}</span>
                    <span>{entry.sortOrder}</span>
                    <span>{readableDate(entry.updatedAt)}</span>
                    <div className="row-actions">
                      <button onClick={() => setEditing(entry)}>Edit</button>
                      <button onClick={() => removeEntry(entry)}>•••</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </section>

      {editing && (
        <div className="editor-backdrop" onMouseDown={() => setEditing(null)}>
          <aside className="editor-panel" onMouseDown={(event) => event.stopPropagation()}>
            <header>
              <div><span>{editing.id ? "EDIT CONTENT" : "CREATE CONTENT"}</span><h2>{editing.id ? editing.title : `New ${activeType}`}</h2></div>
              <button onClick={() => setEditing(null)}>×</button>
            </header>
            <div className="editor-body">
              <label className="field-full">
                <span>Title *</span>
                <input
                  value={editing.title}
                  onChange={(event) => setEditing({ ...editing, title: event.target.value })}
                  placeholder="Enter a clear title"
                />
              </label>
              <label>
                <span>Slug</span>
                <input
                  value={editing.slug}
                  onChange={(event) => setEditing({ ...editing, slug: event.target.value })}
                  placeholder="generated-from-title"
                />
              </label>
              <label>
                <span>Status</span>
                <select
                  value={editing.status}
                  onChange={(event) => setEditing({ ...editing, status: event.target.value })}
                >
                  {(editing.type === "event"
                    ? ["planned", "active", "closed"]
                    : ["draft", "published"]
                  ).map((status) => <option key={status}>{status}</option>)}
                </select>
              </label>
              {fieldMap[editing.type].map((field) => (
                <label className={field.kind === "textarea" ? "field-full" : ""} key={field.key}>
                  <span>{field.label}</span>
                  {field.kind === "textarea" ? (
                    <textarea
                      value={String(editing.data[field.key] || "")}
                      onChange={(event) => setData(field.key, event.target.value)}
                      rows={field.key === "content" ? 10 : 4}
                    />
                  ) : (
                    <input
                      type={field.kind || "text"}
                      value={String(editing.data[field.key] || "")}
                      onChange={(event) => setData(field.key, event.target.value)}
                    />
                  )}
                </label>
              ))}
              <label>
                <span>Display order</span>
                <input
                  type="number"
                  value={editing.sortOrder}
                  onChange={(event) => setEditing({ ...editing, sortOrder: Number(event.target.value) })}
                />
              </label>
              <label className="toggle-field">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(event) => setEditing({ ...editing, featured: event.target.checked })}
                />
                <span>Feature this item prominently</span>
              </label>
            </div>
            <footer>
              <button onClick={() => setEditing(null)}>Cancel</button>
              <button className="save-button" disabled={saving} onClick={saveEntry}>
                {saving ? "Saving…" : "Save changes"}
              </button>
            </footer>
          </aside>
        </div>
      )}
    </main>
  );
}
