"use client";

import { useEffect, useMemo, useState } from "react";

const defaultCourses = [
  {
    category: "Clinical dentistry",
    title: "Bioactive & Biomimetic Dentistry",
    description:
      "Move from material selection to predictable, tooth-preserving restorative workflows.",
    meta: "2 lessons · Self-paced",
    accent: "mint",
  },
  {
    category: "Clinical dentistry",
    title: "Conservative Dentistry — Endodontics",
    description:
      "Evidence-led diagnosis, access, shaping and restoration for better clinical outcomes.",
    meta: "Expert-led · Certificate",
    accent: "blue",
  },
  {
    category: "Clinical dentistry",
    title: "Digital Dentistry",
    description:
      "A practical route from scanning and planning to efficient chairside delivery.",
    meta: "Applied learning · Certificate",
    accent: "violet",
  },
  {
    category: "Practice growth",
    title: "Business Development & Strategic Planning",
    description:
      "Build a resilient practice with sharper positioning, planning and budgeting.",
    meta: "On-demand · Toolkit",
    accent: "coral",
  },
  {
    category: "Practice growth",
    title: "Financial Management",
    description:
      "Understand the numbers that improve practice performance and decision-making.",
    meta: "On-demand · Toolkit",
    accent: "amber",
  },
  {
    category: "Leadership",
    title: "Communication, Conflict & Negotiation",
    description:
      "Create stronger patient conversations and lead high-performing clinical teams.",
    meta: "Interactive · Certificate",
    accent: "rose",
  },
];

const faculty = [
  { name: "Dr. Walter Devoto", role: "Founder, Style Italiano" },
  { name: "Prof. Angelo Putignano", role: "Founder, Style Italiano" },
  {
    name: "Prof. Fabio Gorni",
    role: "Founder, Style Italiano Endodontics",
  },
  {
    name: "Prof. Dr. Ajay Bajaj",
    role: "Organising Secretary, SIFME 2026",
    image: "/faculty/dr-ajay-bajaj.png",
  },
  { name: "Dr. Marc Habib", role: "Style Italiano Committee" },
  { name: "Dr. Marc Kaloustian", role: "Style Italiano Committee" },
];

const faqs = [
  [
    "Who is SIFME 2026 designed for?",
    "Practising dentists, specialists, students and ambitious clinicians who want clinically relevant learning across restorative dentistry, endodontics, aesthetics, periodontics, prosthodontics, implantology, orthodontics and digital dentistry.",
  ],
  [
    "What is included in registration?",
    "Two-day access to the scientific lecture programme, the trade exhibition and networking areas, plus one complimentary hands-on workshop. Workshop seats are limited and allocated on a first-come basis.",
  ],
  [
    "What makes this summit different?",
    "SIFME brings the globally recognised Style Italiano Family together with a multidisciplinary programme, more than 30 practical workshops and direct access to respected clinicians, educators and dental brands.",
  ],
  [
    "Can international delegates attend?",
    "Yes. The Dubai summit is designed for clinicians from the Middle East and across the world. The team can also guide delegates towards nearby hotel options.",
  ],
  [
    "How can brands participate?",
    "Exhibition booths, product demonstrations, venue branding and high-visibility sponsorship packages are available. Use the Partner enquiry link to speak with the sponsorship team.",
  ],
];

const registrationUrl = "https://innovasmilesedu.com/#pricing";
const participantBrochureUrl =
  "https://innovasmilesedu.com/wp-content/uploads/2026/07/SIFME-Registration-Bro-2026-copy.pdf";
const sponsorBrochureUrl =
  "https://innovasmilesedu.com/wp-content/uploads/2025/12/SIFME-Summit-2026-Dubai.pdf";
const whatsappUrl =
  "https://wa.me/971568684235?text=Hello%2C%20I%20am%20interested%20in%20SIFME%202026.%20Please%20provide%20more%20information.";

type CmsEntry = {
  id: string;
  type: string;
  title: string;
  slug: string;
  status: string;
  data: Record<string, string | number | boolean>;
  sortOrder: number;
  featured: boolean;
};

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

function displayAmount(value: string | number | boolean | undefined, fallback: number) {
  const normalized = String(value ?? "").replace(/,/g, "").trim();
  if (!normalized) return fallback.toLocaleString();
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed.toLocaleString() : fallback.toLocaleString();
}

export default function Home() {
  const [filter, setFilter] = useState("All");
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [cms, setCms] = useState<Record<string, CmsEntry[]>>({});

  const liveCourses = cms.course?.length
    ? cms.course.map((entry, index) => ({
        title: entry.title,
        category: String(entry.data.category || "Clinical dentistry"),
        description: String(entry.data.description || ""),
        meta: String(entry.data.meta || entry.data.fee || "Learn more"),
        accent: String(entry.data.accent || ["mint", "blue", "violet", "coral", "amber", "rose"][index % 6]),
      }))
    : defaultCourses;
  const activeEvent = cms.event?.find((entry) => entry.status === "active") || cms.event?.[0];
  const fees = cms.fee || [];
  const professionalFee = fees.find((entry) => entry.slug.includes("professional"));
  const studentFee = fees.find((entry) => entry.slug.includes("student"));
  const sponsors = cms.sponsor || [];
  const announcement = cms.announcement?.[0];
  const heroSection = cms.section?.find((entry) => entry.slug === "homepage-hero");
  const aboutSection = cms.section?.find((entry) => entry.slug === "homepage-about");

  const filteredCourses = useMemo(
    () =>
      filter === "All"
        ? liveCourses
        : liveCourses.filter((course) => course.category === filter),
    [filter, liveCourses],
  );

  useEffect(() => {
    fetch("/api/content")
      .then((response) => response.json())
      .then((result) => setCms(result.content || {}))
      .catch(() => undefined);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setModalOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <main>
      {announcement && (
        <div className="announcement-bar">
          <span>{String(announcement.data.message || announcement.title)}</span>
          {announcement.data.linkUrl && (
            <a href={String(announcement.data.linkUrl)}>
              {String(announcement.data.linkLabel || "Learn more")} <Arrow />
            </a>
          )}
        </div>
      )}
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Innova Smiles Edu home">
          <span className="brand-mark" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>
            <b>INNOVA</b>
            <small>SMILES EDU</small>
          </span>
        </a>

        <nav className={menuOpen ? "nav open" : "nav"} aria-label="Main navigation">
          <a href="#learn" onClick={() => setMenuOpen(false)}>Learn</a>
          <a href="#summit" onClick={() => setMenuOpen(false)}>SIFME 2026</a>
          <a href="#faculty" onClick={() => setMenuOpen(false)}>Faculty</a>
          <a href="#partners" onClick={() => setMenuOpen(false)}>Partners</a>
          <a href="/blog" onClick={() => setMenuOpen(false)}>Journal</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
        </nav>

        <div className="header-actions">
          <button className="text-button" onClick={() => setModalOpen(true)}>
            Delegate access
          </button>
          <button className="primary compact" onClick={() => setModalOpen(true)}>
            Register <Arrow />
          </button>
          <button
            className="menu-button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation"
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="pulse" /> {String(heroSection?.data.eyebrow || "Dental learning, orchestrated")}
          </p>
          <h1>
            {String(heroSection?.data.headline || "Learn with the minds moving dentistry forward.")}
          </h1>
          <p className="hero-lead">
            {String(heroSection?.data.description || "A connected ecosystem of clinical education, hands-on mastery and global professional exchange—built for the way modern dentists grow.")}
          </p>
          <div className="hero-actions">
            <button className="primary" onClick={() => setModalOpen(true)}>
              Explore SIFME 2026 <Arrow />
            </button>
            <a className="secondary" href="#learn">
              Browse learning pathways
            </a>
          </div>
          <div className="trust-row">
            <div className="avatar-stack" aria-hidden="true">
              <span>WD</span><span>AP</span><span>FG</span><span>AB</span>
            </div>
            <p>
              <strong>Global faculty.</strong> Practical, evidence-led learning.
            </p>
          </div>
        </div>

        <div className="swarm-stage" aria-label="Connected dental learning ecosystem">
          <div className="orbital orbital-one" />
          <div className="orbital orbital-two" />
          <div className="orbital orbital-three" />
          <div className="core-card">
            <span className="core-kicker">Your next clinical leap</span>
            <strong>SIFME</strong>
            <small>{String(activeEvent?.data.city || "Dubai")} · {String(activeEvent?.data.startDate || "24 OCT 2026")}</small>
            <button onClick={() => setModalOpen(true)}>View summit <Arrow /></button>
          </div>
          <article className="swarm-card card-a">
            <span>01</span><b>Learn</b><small>Lectures</small>
          </article>
          <article className="swarm-card card-b">
            <span>02</span><b>Practise</b><small>30+ workshops</small>
          </article>
          <article className="swarm-card card-c">
            <span>03</span><b>Connect</b><small>Global faculty</small>
          </article>
          <article className="swarm-card card-d">
            <span>04</span><b>Advance</b><small>Daily practice</small>
          </article>
          <span className="signal signal-a" />
          <span className="signal signal-b" />
          <span className="signal signal-c" />
        </div>
      </section>

      <section className="marquee" aria-label="Clinical disciplines">
        <div>
          <span>RESTORATIVE DENTISTRY</span><i>✦</i>
          <span>ENDODONTICS</span><i>✦</i>
          <span>DIGITAL DENTISTRY</span><i>✦</i>
          <span>ESTHETICS</span><i>✦</i>
          <span>IMPLANTOLOGY</span><i>✦</i>
          <span>RESTORATIVE DENTISTRY</span><i>✦</i>
          <span>ENDODONTICS</span><i>✦</i>
        </div>
      </section>

      <section className="section learning" id="learn">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Learning pathways</p>
            <h2>One profession. Many ways to advance.</h2>
          </div>
          <p>
            Deepen clinical expertise, strengthen your practice and develop the
            leadership skills modern dentistry demands.
          </p>
        </div>

        <div className="filters" role="group" aria-label="Filter courses">
          {["All", "Clinical dentistry", "Practice growth", "Leadership"].map(
            (item) => (
              <button
                key={item}
                className={filter === item ? "active" : ""}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ),
          )}
        </div>

        <div className="course-grid">
          {filteredCourses.map((course, index) => (
            <article className={`course-card ${course.accent}`} key={course.title}>
              <div className="course-top">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <small>{course.category}</small>
              </div>
              <div className="course-orbit" aria-hidden="true">
                <i /><i /><i />
              </div>
              <h3>{course.title}</h3>
              <p>{course.description}</p>
              <div className="course-bottom">
                <small>{course.meta}</small>
                <a href={whatsappUrl} target="_blank" rel="noreferrer" aria-label={`Enquire about ${course.title}`}>
                  <Arrow />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="summit section" id="summit">
        <div className="summit-visual">
          <img
            src="https://cdn-ildompb.nitrocdn.com/ogjqAmDwvdPtvkGXuNYqFlsKsTSZJxiB/assets/images/optimized/rev-fa2f61f/innovasmilesedu.com/wp-content/uploads/2026/07/Web-Banner-1920x800-1-scaled.jpg"
            alt="SIFME 2026 Middle East Summit in Dubai"
          />
          <div className="visual-tag">FLAGSHIP EXPERIENCE · 2026</div>
        </div>
        <div className="summit-copy">
          <p className="eyebrow light">{String(activeEvent?.data.startDate || "24–25 October")} · {String(activeEvent?.data.city || "Dubai")}</p>
          <h2>{activeEvent?.title || "Two days that reshape what comes next."}</h2>
          <p>
            {String(activeEvent?.data.description || "The first Style Italiano Family Middle East Summit brings together respected clinicians, educators, innovators and brands for a multidisciplinary programme designed to improve everyday practice.")}
          </p>
          <div className="summit-stats">
            <div><strong>30+</strong><span>Hands-on workshops</span></div>
            <div><strong>28</strong><span>Clinical lectures</span></div>
            <div><strong>300+</strong><span>Delegates expected</span></div>
            <div><strong>1</strong><span>Workshop included</span></div>
          </div>
          <div className="hero-actions">
            <button className="primary inverse" onClick={() => setModalOpen(true)}>
              Choose your pass <Arrow />
            </button>
            <a className="secondary dark" href={String(activeEvent?.data.participantBrochure || participantBrochureUrl)} target="_blank" rel="noreferrer">
              Participant brochure
            </a>
          </div>
        </div>
      </section>

      <section className="section faculty-section" id="faculty">
        <div className="section-heading">
          <div>
            <p className="eyebrow">World-class faculty</p>
            <h2>Learn directly from people who set the standard.</h2>
          </div>
          <p>
            International clinicians and educators translating evidence,
            technique and experience into knowledge you can use.
          </p>
        </div>
        <div className="faculty-grid">
          {faculty.map(({ name, role, image }, index) => (
            <article key={name}>
              <div className={`faculty-portrait${image ? " has-photo" : ""}`}>
                {image ? (
                  <img src={image} alt={name} />
                ) : (
                  <>
                    <span aria-hidden="true">{name.split(" ").filter((word) => !word.includes(".")).slice(0, 2).map((word) => word[0]).join("")}</span>
                    <i aria-hidden="true" style={{ transform: `rotate(${index * 24}deg)` }} />
                  </>
                )}
              </div>
              <h3>{name}</h3>
              <p>{role}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="pricing section" id="passes">
        <div className="pricing-intro">
          <p className="eyebrow">Registration</p>
          <h2>Choose your place in the room.</h2>
          <p>
            Every pass includes the full scientific programme, exhibition and
            networking access, plus one complimentary hands-on workshop.
          </p>
        </div>
        <div className="price-grid">
          <article className="price-card featured">
            <div className="price-label"><span>Recommended</span> Professional</div>
            <p>{String(professionalFee?.data.note || "Early bird until 30 July 2026")}</p>
            <div className="price"><small>{String(professionalFee?.data.currency || "AED")}</small> {displayAmount(professionalFee?.data.amount, 1750)}</div>
            <ul>
              <li>All lectures across both days</li>
              <li>One hands-on workshop</li>
              <li>Trade exhibition access</li>
              <li>Global networking programme</li>
            </ul>
            <button className="primary full" onClick={() => setModalOpen(true)}>
              Register as professional <Arrow />
            </button>
          </article>
          <article className="price-card">
            <div className="price-label">Student</div>
            <p>{String(studentFee?.data.note || "Valid student ID required")}</p>
            <div className="price"><small>{String(studentFee?.data.currency || "AED")}</small> {displayAmount(studentFee?.data.amount, 1200)}</div>
            <ul>
              <li>All lectures across both days</li>
              <li>One hands-on workshop</li>
              <li>Trade exhibition access</li>
              <li>Student learning network</li>
            </ul>
            <button className="secondary full" onClick={() => setModalOpen(true)}>
              Register as student
            </button>
          </article>
        </div>
      </section>

      <section className="sponsors-section section" aria-labelledby="platinum-sponsors-title">
        <div className="sponsors-heading">
          <div>
            <p className="eyebrow">Supporting clinical progress</p>
            <h2 id="platinum-sponsors-title">Platinum Sponsors</h2>
          </div>
          <p>
            SIFME 2026 is made possible with the support of organisations
            committed to advancing dental science, technology and clinical
            practice.
          </p>
        </div>
        <div className="platinum-grid">
          {sponsors.length > 0 ? sponsors.map((sponsor, index) => (
            <article key={sponsor.id}>
              <span>{String(sponsor.data.tier || "SPONSOR").toUpperCase()} · {String(index + 1).padStart(2, "0")}</span>
              <div className="sponsor-logo">
                <img src={String(sponsor.data.logo || "")} alt={sponsor.title} />
              </div>
              <h3>{sponsor.title}</h3>
            </article>
          )) : <>
          <article>
            <span>PLATINUM · 01</span>
            <div className="sponsor-logo sponsor-logo-seal">
              <img
                src="/sponsors/societa-scienza-tramonte.webp"
                alt="Società di Scienza Tramonte"
              />
            </div>
            <h3>Società di Scienza Tramonte</h3>
          </article>
          <article>
            <span>PLATINUM · 02</span>
            <div className="sponsor-logo">
              <img src="/sponsors/enp.png" alt="ENP" />
            </div>
            <h3>ENP</h3>
          </article>
          <article>
            <span>PLATINUM · 03</span>
            <div className="sponsor-logo">
              <img src="/sponsors/denjoy.png" alt="Denjoy" />
            </div>
            <h3>Denjoy</h3>
          </article>
          </>}
        </div>
      </section>

      <section className="partner-section section" id="partners">
        <div className="partner-copy">
          <p className="eyebrow">For dental brands</p>
          <h2>Put your innovation in the hands that matter.</h2>
          <p>
            Meet clinicians, specialists and decision-makers through premium
            exhibition space, live demonstrations and high-visibility brand
            placements.
          </p>
          <div className="partner-actions">
            <a className="primary" href={whatsappUrl} target="_blank" rel="noreferrer">
              Explore partnership options <Arrow />
            </a>
            <a className="secondary" href={sponsorBrochureUrl} target="_blank" rel="noreferrer">
              Download sponsor brochure
            </a>
          </div>
        </div>
        <div className="partner-map" aria-label="Sponsorship touchpoints">
          <div className="map-core">YOUR<br />BRAND</div>
          <span className="map-node node-1">Booth</span>
          <span className="map-node node-2">Demos</span>
          <span className="map-node node-3">Delegate kit</span>
          <span className="map-node node-4">Digital</span>
          <span className="map-node node-5">Venue</span>
        </div>
      </section>

      <section className="about-section section" id="about">
        <div>
          <p className="eyebrow">About Innova Smiles Edu</p>
          <h2>{String(aboutSection?.data.headline || "Education that moves from knowledge to practice.")}</h2>
        </div>
        <div className="about-body">
          <p>{String(aboutSection?.data.description || "Innova Smiles Edu is an execution partner for premium dental learning experiences across the Middle East, Africa and Asia.")}</p>
          <p>
            We connect clinicians with relevant education, global faculty,
            practical experiences and trusted industry partners—creating
            opportunities that continue long after a course or event ends.
          </p>
          <div className="principles">
            <span><i>01</i> Evidence-led</span>
            <span><i>02</i> Clinically practical</span>
            <span><i>03</i> Globally connected</span>
          </div>
        </div>
      </section>

      <section className="faq-section section">
        <div className="faq-title">
          <p className="eyebrow">Questions, answered</p>
          <h2>Everything you need before you join us.</h2>
          <a href={whatsappUrl} target="_blank" rel="noreferrer">
            Still have a question? Talk to us <Arrow />
          </a>
        </div>
        <div className="faq-list">
          {faqs.map(([question, answer], index) => (
            <article className={openFaq === index ? "open" : ""} key={question}>
              <button
                onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                aria-expanded={openFaq === index}
              >
                <span>{question}</span><i>{openFaq === index ? "−" : "+"}</i>
              </button>
              <div><p>{answer}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="final-cta">
        <div className="cta-swarm" aria-hidden="true">
          {Array.from({ length: 14 }).map((_, index) => <i key={index} />)}
        </div>
        <p className="eyebrow light">Inspired minds. Infinite opportunities.</p>
        <h2>Your next breakthrough may start in this room.</h2>
        <button className="primary inverse" onClick={() => setModalOpen(true)}>
          Join SIFME 2026 <Arrow />
        </button>
      </section>

      <footer>
        <div className="footer-top">
          <a className="brand footer-brand" href="#top">
            <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
            <span><b>INNOVA</b><small>SMILES EDU</small></span>
          </a>
          <p>Premium dental learning experiences across the Middle East, Africa and Asia.</p>
          <div className="footer-contact">
            <a href="mailto:info@innovasmilesedu.com">info@innovasmilesedu.com</a>
            <a href="tel:+971568684235">+971 56 868 4235</a>
            <span>Dubai, UAE</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Innova Smiles Edu</span>
          <div><a href="#learn">Courses</a><a href="#summit">Events</a><a href="/blog">Journal</a><a href="#partners">Partner</a><a href="#about">About</a></div>
          <span>Clinical education, connected.</span>
        </div>
      </footer>

      {modalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setModalOpen(false)}>
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="registration-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button className="modal-close" onClick={() => setModalOpen(false)} aria-label="Close registration panel">×</button>
            <p className="eyebrow">SIFME 2026 · Dubai</p>
            <h2 id="registration-title">Choose how you want to join.</h2>
            <p>
              Continue to Innova Smiles Edu’s secure registration page or speak
              directly with the team for group, student and international
              delegate support.
            </p>
            <div className="modal-details">
              <span><small>DATES</small>24–25 October 2026</span>
              <span><small>VENUE</small>Grand Plaza Mövenpick, Media City</span>
            </div>
            <a className="primary full" href={registrationUrl} target="_blank" rel="noreferrer">
              Continue to registration <Arrow />
            </a>
            <a className="secondary full" href={whatsappUrl} target="_blank" rel="noreferrer">
              Get help on WhatsApp
            </a>
          </section>
        </div>
      )}
    </main>
  );
}
