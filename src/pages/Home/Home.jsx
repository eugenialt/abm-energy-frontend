import styles from "./Home.module.css";
import { Link } from "react-router-dom";
import { useState } from "react";
import catImage from '../../assets/cat.png';

// Данные команды взяты из проектного плана (AP-Leitung & Rollen)
const TEAM = [
  {
    name: "Jakob Kammerer",
    role: "Project Lead",
    bio: "Responsible for scheduling, team coordination, progress tracking, and overall project documentation.",
    img: null,
  },
  {
    name: "Rauan Dauletbek",
    role: "Tech Lead Backend",
    bio: "In charge of server-side architecture, data processing, and API development.",
    img: null,
  },
  {
    name: "Yauheniya Litvintsava",
    role: "Lead Frontend & UI/UX",
    bio: "Focuses on frontend concepts, interactive testing, quality assurance, and documentation.",
    img: null,
  },
  {
    name: "Uliana Kozlytska",
    role: "Visualization",
    bio: "Responsible for the user perspective, interface design concepts, and network visualization.",
    img: null,
  },
  {
    name: "Innokentii Mikhalevskii",
    role: "Integration ",
    bio: "Handles API structure, server logic, data flow, and technical integration of components.",
    img: null,
  },
];

export default function Home() {
  // Добавляем состояние для пасхалки
  const [showCat, setShowCat] = useState(false);

  // Функция для запуска котика
  const handleSecretClick = () => {
    setShowCat(true);
    // Котик пропадет через 4 секунды, чтобы можно было запустить его снова
    setTimeout(() => setShowCat(false), 4000);
  };

  return (
    <div className={styles.page}>
      {showCat && (
        <div className={styles.runningCat}>
          <img
            src={catImage}// Путь к файлу в папке public (или вставь url, если тестируешь онлайн)
            className={styles.catImg}
          />
        </div>
      )}
      {/* ── HERO ────────────────────────────────────────────────────────── */}
      <section className={styles.hero}>
        <div className={styles.heroBg} />
        <div className={styles.heroOverlay} />

        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>
            <span className={styles.heroBadgeDot} />
            ABM4Energy Transition · Social Network
          </div>

          <h1 className={styles.heroTitle}>
            <span
              onClick={handleSecretClick}
              style={{
                cursor: "pointer",
                padding: "10px 5px 10px 0", // Увеличиваем область для удобного тапа на мобильных
                margin: "-10px -5px -10px 0",
                display: "inline-block",
                WebkitTapHighlightColor: "transparent", // Убираем синее выделение при тапе
              }}
            >
              V
            </span>
            isualizing the transition.
            <br />
            <em>One connection at a time.</em>
          </h1>

          <p className={styles.heroSub}>
            Discover how social dynamics, politics, and individual choices drive
            renewable energy adoption.
            <br className={styles.brDesktop} />
            An interactive tool translating complex datasets into understandable
            social networks.
          </p>

          <div className={styles.heroCtas}>
            <Link to="/map" className={styles.ctaPrimary}>
              Open Simulation →
            </Link>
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

      {/* ── ABOUT ───────────────────────────────────────────────────────── */}
      <section className={styles.about} id="about">
        <div className={styles.aboutInner}>
          <div className={styles.aboutText}>
            <p className={styles.sectionTag}>About the Project</p>
            <h2 className={styles.sectionTitle}>
              Simulating relationships
              <br />
              in the Energy Transition
            </h2>
            <p className={styles.aboutBody}>
              The energy transition is a complex field involving many actors:
              politics, companies, research institutions, and citizens. The
              interactions between them are often hidden in traditional data
              representations.
            </p>
            <p className={styles.aboutBody}>
              Our prototype automatically converts unstructured datasets into
              interactive network graphs. By defining nodes and edges, we make
              hidden dynamics, influences, and social relationships visible and
              explorable for everyone.
            </p>
          </div>
          <div className={styles.aboutVisual}>
            <div className={styles.aboutCard}>
              <div
                className={styles.aboutCardDot}
                style={{ background: "#00E5A0" }}
              />
              <span>ADOPTED</span>
              <p>
                The actor has actively implemented or supported renewable energy
                technologies.
              </p>
            </div>
            <div className={styles.aboutCard}>
              <div
                className={styles.aboutCardDot}
                style={{ background: "#FFB930" }}
              />
              <span>AWARE</span>
              <p>
                The actor is informed about the transition but hasn't adopted
                yet.
              </p>
            </div>
            <div className={styles.aboutCard}>
              <div
                className={styles.aboutCardDot}
                style={{ background: "#FF4D6D" }}
              />
              <span>UNAWARE</span>
              <p>
                The actor has not yet been reached by information or network
                influence.
              </p>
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
      {/* ── FOOTER CTA ──────────────────────────────────────────────────── */}
      <section className={styles.footerCta}>
        <h2 className={styles.footerCtaTitle}>Ready to explore?</h2>
        <p className={styles.footerCtaSub}>
          Launch the prototype and see the energy transition network in action.
        </p>
        <Link to="/map" className={styles.ctaPrimary}>
          Launch the Map →
        </Link>
      </section>
    </div>
  );
}
