"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Blog = {
  id: string;
  title: string;
  slug: string;
  data: Record<string, string>;
};

export default function BlogPage() {
  const [posts, setPosts] = useState<Blog[]>([]);

  useEffect(() => {
    fetch("/api/content")
      .then((response) => response.json())
      .then((result) => setPosts(result.content?.blog || []))
      .catch(() => undefined);
  }, []);

  return (
    <main className="journal-page">
      <header className="journal-nav">
        <Link href="/" className="journal-brand">INNOVA <small>SMILES EDU</small></Link>
        <Link href="/">Back to website ↗</Link>
      </header>
      <section className="journal-hero">
        <p>INNOVA JOURNAL</p>
        <h1>Ideas that move clinical practice forward.</h1>
        <span>Perspectives, event news and practical education from the Innova Smiles community.</span>
      </section>
      <section className="journal-grid">
        {posts.length ? posts.map((post, index) => (
          <article key={post.id}>
            {post.data.coverImage ? <img src={post.data.coverImage} alt="" /> : <div className="journal-art">{String(index + 1).padStart(2, "0")}</div>}
            <p>{post.data.publishDate || "LATEST"} · {post.data.author || "INNOVA SMILES EDU"}</p>
            <h2>{post.title}</h2>
            <span>{post.data.excerpt}</span>
            <details>
              <summary>Read article ↗</summary>
              <div>{post.data.content}</div>
            </details>
          </article>
        )) : (
          <div className="journal-empty">
            <span>THE JOURNAL IS OPENING SOON</span>
            <h2>Our first clinical stories are being prepared.</h2>
            <Link href="/">Explore courses and events</Link>
          </div>
        )}
      </section>
    </main>
  );
}
