import { useState } from "react";
import "./Projects.css";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaGithub,
  FaExternalLinkAlt,
  FaShoppingCart,
  FaUserShield,
  FaCreditCard,
  FaCalendarAlt,
  FaTasks,
  FaKey,
  FaTimes,
  FaTelegramPlane,
  FaFutbol,
  FaPlay,
  FaCheckCircle,
} from "react-icons/fa";
import { useLanguage } from "../../context/LanguageContext";
import useFetch from "../../hooks/useApi";
import { SkeletonCard } from "../../Components/Skeleton";

const bedoAcademyBanner     = '/projects/bedo-academy.webp';
const techElectronicsBanner = '/projects/tech-electronics-ecommerce.webp';
const smartBotBanner        = '/projects/shelema-smart-bot.webp';
const portfolioBanner       = '/projects/portfolio.webp';
const shelemaAutoBanner     = '/projects/shelema-bot.webp';

function mapApiProject(p) {
  return {
    id: p._id || p.id,
    title: p.title,
    slug: p.slug,
    tagline: p.tagline || '',
    description: p.description || '',
    status: p.status || 'live',
    highlights: p.highlights || [],
    features: (p.features || []).map(f => ({ icon: null, text: typeof f === 'string' ? f : f.text || '' })),
    technologies: p.techStack || [],
    liveUrl: p.liveUrl || '',
    githubUrl: p.githubUrl || '',
    telegramUrl: p.telegramUrl || '',
    videoUrl: p.videoUrl || '',
    isTelegram: !!(p.telegramUrl),
    hasVideo: !!(p.videoUrl),
  };
}

function Projects({ hideHeader = false }) {
  const [activeModalProject, setActiveModalProject] = useState(null);

  const { t } = useLanguage();

  const { data: apiProjects, loading: projectsLoading, error: projectsError } = useFetch('/projects');

  const hardcodedProjects = [
    {
      id: "bedo-academy",
      title: t.projects.bedo?.title || "Bedo Academy",
      category: "fullstack",
      featured: true,
      image: bedoAcademyBanner,
      tagline: t.projects.bedo?.tagline || "Cross-Platform EdTech for Ethiopian Students — Web, Desktop & Mobile",
      description: t.projects.bedo?.description || "Full-scale EdTech platform delivering live interactive whiteboard classes to Ethiopian students across all grades (1–12) and university Computer Science. Built as a web app, Windows desktop app, and Android/iOS mobile app.",
      hasVideo: false,
      technologies: [
        "React",
        "Node.js",
        "Express.js",
        "MongoDB",
        "React Native",
        "Electron",
        "Tailwind CSS",
        "WebSockets",
        "JWT",
        "Vercel",
      ],
      features: [
        { icon: <FaPlay />, text: "Live interactive whiteboard classes with real-time teacher-student interaction" },
        { icon: <FaCheckCircle />, text: "Full Ethiopian Ministry of Education curriculum — Grades 1–12 + University CS" },
        { icon: <FaUserShield />, text: "Cross-platform: Web browser, Windows desktop app, and Android/iOS mobile app" },
        { icon: <FaTasks />, text: "Student dashboard with progress tracking, quiz scores, attendance, and exam readiness" },
        { icon: <FaKey />, text: "Low-data mode and offline downloads engineered for Ethiopian internet infrastructure" },
      ],
      githubUrl: "https://github.com/Shelema-bot",
      liveUrl: "https://bedo-academy-7unk.vercel.app/",
      liveBtnLabel: t.projects.viewLive,
      isTelegram: false,
    },
    {
      id: "oict-store",
      title: t.projects.project1.title,
      category: "fullstack",
      featured: true,
      image: techElectronicsBanner,
      label: t.projects.project1.badge,
      tagline: t.projects.project1.tagline,
      description: t.projects.project1.description,
      hasVideo: true,
      videoDuration: t.projects.project1.videoDuration,
      videoHighlights: t.projects.project1.videoHighlights,
      technologies: [
        "React",
        "Node.js",
        "Express.js",
        "MongoDB",
        "JWT Auth",
        "Chapa API",
        "Telebirr",
        "CBE Birr",
        "Multer",
      ],
      features: [
        { icon: <FaCreditCard />, text: t.projects.project1.features[0] },
        { icon: <FaCheckCircle />, text: t.projects.project1.features[1] },
        { icon: <FaUserShield />, text: t.projects.project1.features[2] },
        { icon: <FaShoppingCart />, text: t.projects.project1.features[3] },
        { icon: <FaKey />, text: t.projects.project1.features[4] },
      ],
      githubUrl: t.projects.project1.githubUrl,
      liveUrl: t.projects.project1.liveUrl,
      liveBtnLabel: t.projects.viewLive,
      isTelegram: false,
    },
    {
      id: "shelema-bot",
      title: t.projects.project2.title,
      category: "backend",
      featured: true,
      image: smartBotBanner,
      label: t.projects.project2.badge,
      tagline: t.projects.project2.tagline,
      description: t.projects.project2.description,
      hasVideo: true,
      videoDuration: t.projects.project2.videoDuration,
      videoHighlights: t.projects.project2.videoHighlights,
      technologies: [
        "Node.js",
        "Express.js",
        "MongoDB Atlas",
        "Telegram Bot API",
        "Render Webhooks",
        "RESTful APIs",
      ],
      features: [
        { icon: <FaTelegramPlane />, text: t.projects.project2.features[0] },
        { icon: <FaCalendarAlt />, text: t.projects.project2.features[1] },
        { icon: <FaUserShield />, text: t.projects.project2.features[2] },
        { icon: <FaFutbol />, text: t.projects.project2.features[3] },
        { icon: <FaKey />, text: t.projects.project2.features[4] },
      ],
      githubUrl: t.projects.project2.githubUrl,
      liveUrl: t.projects.project2.liveUrl,
      liveBtnLabel: t.projects.viewBot,
      isTelegram: true,
    },
    {
      id: "taskflow",
      title: t.projects.project3.title,
      category: "frontend",
      featured: false,
      image: portfolioBanner,
      label: t.projects.project3.badge,
      tagline: t.projects.project3.tagline,
      description: t.projects.project3.description,
      hasVideo: false,
      technologies: ["React", "Framer Motion", "JavaScript (ES6+)", "CSS3", "Local Storage"],
      features: [
        { icon: <FaTasks />, text: t.projects.project3.features[0] },
        { icon: <FaCheckCircle />, text: t.projects.project3.features[1] },
        { icon: <FaCheckCircle />, text: t.projects.project3.features[2] },
      ],
      githubUrl: t.projects.project3.githubUrl,
      liveUrl: t.projects.project3.liveUrl,
      liveBtnLabel: t.projects.viewCode,
      isTelegram: false,
    },
    {
      id: "payment-api",
      title: t.projects.project4.title,
      category: "backend",
      featured: false,
      image: shelemaAutoBanner,
      label: t.projects.project4.badge,
      tagline: t.projects.project4.tagline,
      description: t.projects.project4.description,
      hasVideo: false,
      technologies: ["Node.js", "Express.js", "MongoDB", "Postman", "JWT", "Chapa Webhooks"],
      features: [
        { icon: <FaCreditCard />, text: t.projects.project4.features[0] },
        { icon: <FaKey />, text: t.projects.project4.features[1] },
        { icon: <FaCheckCircle />, text: t.projects.project4.features[2] },
      ],
      githubUrl: t.projects.project4.githubUrl,
      liveUrl: t.projects.project4.liveUrl,
      liveBtnLabel: t.projects.viewCode,
      isTelegram: false,
    },
  ];

  // Merge API data into hardcoded projects when available (text fields only;
  // JSX icons and local asset images are kept from the hardcoded array).
  const projects = (apiProjects && !projectsError && Array.isArray(apiProjects))
    ? hardcodedProjects.map((local) => {
        const remote = apiProjects.find(
          (r) =>
            r.slug === local.id ||
            r._id === local.id ||
            r.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') ===
              local.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
        );
        if (!remote) return local;
        const mapped = mapApiProject(remote);
        return {
          ...local,
          ...mapped,
          image: local.image,
          features: local.features.map((f, i) => ({
            icon: f.icon,
            text: (remote.features && remote.features[i])
              ? (typeof remote.features[i] === 'string' ? remote.features[i] : remote.features[i].text || f.text)
              : f.text,
          })),
        };
      })
    : hardcodedProjects;

  return (
    <section className={`projects ${hideHeader ? "hub-subview" : ""}`} id={hideHeader ? undefined : "projects"}>
      {!hideHeader && (
        <div className="section-header">
          <div className="section-badge">
            <span className="dot"></span>
            <span>{t.projects.badge}</span>
          </div>
          <h2 className="section-title">
            {t.projects.title} <span>{t.projects.titleSpan}</span>
          </h2>
          <p className="section-desc">{t.projects.subtitle}</p>
        </div>
      )}

      <div className="projects-list">
        {projectsLoading && !projectsError && (
          <div className="projects-skeleton-row">
            <SkeletonCard /><SkeletonCard /><SkeletonCard />
          </div>
        )}

        {(!projectsLoading || projectsError) && projects.map((project, idx) => (
          <motion.article
            key={project.id}
            className="project-card-v2"
            initial={{opacity: 0, y: 32}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true, margin: '-60px'}}
            transition={{duration: 0.55, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1]}}
            whileHover={{y: -4}}
          >
            {/* Index number */}
            <span className="project-index">0{idx + 1}</span>

            {/* Banner image */}
            <div className="project-banner-wrap">
              <img
                src={project.image}
                alt={project.tagline ? `${project.title} — ${project.tagline}` : `${project.title} web application preview by Shelema Ageri`}
                className="project-banner-img"
                loading="lazy"
                decoding="async"
              />
              {/* Purple tint overlay */}
              <div className="project-banner-tint" aria-hidden="true" />
              {/* Bottom gradient */}
              <div className="project-banner-gradient" aria-hidden="true" />
              {/* Status badge on banner */}
              <span className={`project-status-badge project-status-${project.status || 'live'}`}>
                {project.status || 'live'}
              </span>
            </div>

            {/* Card body */}
            <div className="project-card-body">
              <div className="project-card-header">
                <h3 className="project-card-title">{project.title}</h3>
                {project.tagline && <p className="project-card-tagline">{project.tagline}</p>}
              </div>

              <p className="project-card-desc">{project.description}</p>

              {/* Highlights */}
              {project.highlights?.length > 0 && (
                <div className="project-highlights">
                  {project.highlights.map((h, i) => (
                    <span key={i} className="project-highlight-pill">{h}</span>
                  ))}
                </div>
              )}

              {/* Tech stack chips */}
              <div className="tech-badge-container">
                {project.technologies.map((tech, i) => (
                  <span key={i} className="tech-pill">{tech}</span>
                ))}
              </div>

              {/* Action buttons — text only, no icons */}
              <div className="project-card-actions">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-btn-live"
                  >
                    {project.isTelegram ? 'Open Bot' : 'Live Demo'}
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-btn-github"
                  >
                    GitHub
                  </a>
                )}
                <button
                  className="project-btn-details"
                  onClick={() => setActiveModalProject(project)}
                >
                  Details
                </button>
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      {/* Project Details Modal */}
      <AnimatePresence>
        {activeModalProject && (
          <div className="project-modal-backdrop" onClick={() => setActiveModalProject(null)}>
            <motion.div
              className="project-modal glass-card"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="modal-close-btn"
                onClick={() => setActiveModalProject(null)}
                aria-label="Close modal"
              >
                <FaTimes />
              </button>

              <div className="modal-header">
                <span className="modal-badge">{activeModalProject.label}</span>
                <h3>{activeModalProject.title}</h3>
                <span className={`project-status-badge project-status-${activeModalProject.status || 'live'}`}>
                  {activeModalProject.status || 'live'}
                </span>
                {activeModalProject.highlights?.length > 0 && (
                  <div className="project-highlights">
                    {activeModalProject.highlights.map((h, i) => (
                      <span key={i} className="project-highlight-pill">{h}</span>
                    ))}
                  </div>
                )}
              </div>

              <div className="modal-body">
                {activeModalProject.image && (
                  <div className="modal-preview-image-box">
                    <img
                      src={activeModalProject.image}
                      alt={`${activeModalProject.title} application screenshot by Shelema Ageri`}
                      loading="lazy"
                      decoding="async"
                      className="modal-preview-img"
                    />
                  </div>
                )}

                <p className="modal-description">{activeModalProject.description}</p>

                <div className="modal-info-block">
                  <h4>{t.projects.keyFeatures}</h4>
                  <ul className="modal-feature-list">
                    {activeModalProject.features.map((f, i) => (
                      <li key={i}>
                        <span className="modal-bullet-icon">{f.icon ?? <FaCheckCircle />}</span>
                        <span>{f.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="modal-tech-stack">
                  <h4>{t.projects.architecture}</h4>
                  <div className="tech-badge-container">
                    {activeModalProject.technologies.map((tech, i) => (
                      <span key={i} className="tech-pill">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {activeModalProject.videoUrl && (
                  <div className="modal-info-block">
                    <h4>Watch Demo</h4>
                    <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', borderRadius: 10 }}>
                      <iframe
                        src={(() => {
                          const url = activeModalProject.videoUrl;
                          // youtu.be/<id> short link
                          const shortMatch = url.match(/youtu\.be\/([A-Za-z0-9_-]+)/);
                          if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}`;
                          // watch?v=<id> standard link
                          const watchMatch = url.match(/[?&]v=([A-Za-z0-9_-]+)/);
                          if (watchMatch) return `https://www.youtube.com/embed/${watchMatch[1]}`;
                          // already an embed or other URL — pass through
                          return url;
                        })()}
                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 }}
                        allowFullScreen
                        title="Demo video"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <a
                  href={activeModalProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  {activeModalProject.isTelegram ? <FaTelegramPlane /> : <FaExternalLinkAlt />}
                  {activeModalProject.liveBtnLabel}
                </a>

                {activeModalProject.telegramUrl && (
                  <a
                    href={activeModalProject.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                  >
                    <FaTelegramPlane /> Open Bot
                  </a>
                )}

                <a
                  href={activeModalProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  <FaGithub /> {t.projects.viewCode}
                </a>

                <button
                  className="btn btn-secondary"
                  onClick={() => setActiveModalProject(null)}
                >
                  {t.projects.modalClose}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default Projects;
