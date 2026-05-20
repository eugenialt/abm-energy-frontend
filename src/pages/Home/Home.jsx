import styles from "./Home.module.css";

const TEAM = [
  {
    name: "Your Name",
    role: "Lead Researcher",
    bio: "Short bio about your research focus and background.",
    img: null, // замени на: import photo from './assets/photo1.jpg' и передай сюда
  },
  {
    name: "Your Name",
    role: "Data Scientist",
    bio: "Short bio about your research focus and background.",
    img: null,
  },
  {
    name: "Your Name",
    role: "Urban Analyst",
    bio: "Short bio about your research focus and background.",
    img: null,
  },
  {
    name: "Your Name",
    role: "Simulation Engineer",
    bio: "Short bio about your research focus and background.",
    img: null,
  },
];

const STATS = [
  { value: "255", label: "Municipalities" },
  { value: "10k+", label: "Simulated Agents" },
  { value: "3", label: "Adoption States" },
  { value: "2025", label: "Research Year" },
];

export default function Dock() {
  return (
    <div className={styles.page}>
      {/* ── HERO ────────────────────────────────────────────────────────── */}
      <section className={styles.hero}>
        {/* Фоновое фото + оверлей */}
        <div className={styles.heroBg} />
        <div className={styles.heroOverlay} />

        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>
            <span className={styles.heroBadgeDot} />
            ABM4 · Energy Transition Research
          </div>

          <h1 className={styles.heroTitle}>
            Powering the transition.
            <br />
            <em>One agent at a time.</em>
          </h1>

          <p className={styles.heroSub}>
            Discover how social dynamics and individual choices drive renewable
            energy adoption.
            <br className={styles.brDesktop} />
            An interactive agent-based model of our future.
          </p>

          <div className={styles.heroCtas}>
            <a href="/map" className={styles.ctaPrimary}>
              Open Simulation →
            </a>
            <a href="#about" className={styles.ctaGhost}>
              Learn more
            </a>
          </div>
        </div>

        {/* Scroll hint */}
        <div className={styles.scrollHint}>
          <span>SCROLL</span>
          <span className={styles.scrollArrow}>↓</span>
        </div>
      </section>

      {/* ── STATS STRIP ─────────────────────────────────────────────────── */}
      <section className={styles.statsStrip}>
        {STATS.map((s) => (
          <div key={s.label} className={styles.statItem}>
            <span className={styles.statValue}>{s.value}</span>
            <span className={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </section>

      {/* ── ABOUT ───────────────────────────────────────────────────────── */}
      <section className={styles.about} id="about">
        <div className={styles.aboutInner}>
          <div className={styles.aboutText}>
            <p className={styles.sectionTag}>About the Project</p>
            <h2 className={styles.sectionTitle}>
              Simulating the path
              <br />
              to a greener Styria
            </h2>
            <p className={styles.aboutBody}>
              The energy transition isn't just a technical challenge — it's a
              social one. Our agent-based simulation maps how awareness spreads,
              decisions are made, and adoption cascades through real
              communities.
            </p>
            <p className={styles.aboutBody}>
              Select any of the 255 Styrian municipalities, configure simulation
              parameters, and watch the diffusion unfold across the social
              network — household by household.
            </p>
          </div>
          <div className={styles.aboutVisual}>
            <div className={styles.aboutCard}>
              <div
                className={styles.aboutCardDot}
                style={{ background: "#00E5A0" }}
              />
              <span>ADOPTED</span>
              <p>Household has installed renewable energy technology.</p>
            </div>
            <div className={styles.aboutCard}>
              <div
                className={styles.aboutCardDot}
                style={{ background: "#FFB930" }}
              />
              <span>AWARE</span>
              <p>Household is informed but hasn't adopted yet.</p>
            </div>
            <div className={styles.aboutCard}>
              <div
                className={styles.aboutCardDot}
                style={{ background: "#FF4D6D" }}
              />
              <span>UNAWARE</span>
              <p>Household has not yet been reached by information.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── TEAM ────────────────────────────────────────────────────────── */}
      <section className={styles.team} id="team">
        <div className={styles.teamInner}>
          <p className={styles.sectionTag}>The Team</p>
          <h2 className={styles.sectionTitle}>People behind the model</h2>

          <div className={styles.teamGrid}>
            {TEAM.map((member, i) => (
              <div key={i} className={styles.memberCard}>
                <div className={styles.memberPhoto}>
                  {member.img ? (
                    <img src={member.img} alt={member.name} />
                  ) : (
                    <div className={styles.memberPhotoPlaceholder}>
                      {member.name.charAt(0)}
                    </div>
                  )}
                </div>
                <div className={styles.memberInfo}>
                  <span className={styles.memberName}>{member.name}</span>
                  <span className={styles.memberRole}>{member.role}</span>
                  <p className={styles.memberBio}>{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER CTA ──────────────────────────────────────────────────── */}
      <section className={styles.footerCta}>
        <h2 className={styles.footerCtaTitle}>Ready to explore?</h2>
        <p className={styles.footerCtaSub}>
          Open the simulation and run your first scenario.
        </p>
        <a href="/map" className={styles.ctaPrimary}>
          Launch the Map →
        </a>
      </section>
    </div>
  );
}
