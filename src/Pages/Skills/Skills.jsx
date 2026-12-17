import { useState } from "react";
import "./Skills.css";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaLayerGroup,
  FaReact,
  FaServer,
  FaDatabase,
  FaTools,
  FaNodeJs,
  FaGitAlt,
  FaPython,
  FaDocker,
  FaJs,
  FaCss3Alt,
  FaHtml5,
} from "react-icons/fa";
import {
  SiMongodb,
  SiExpress,
  SiTailwindcss,
  SiPostman,
  SiVercel,
  SiTypescript,
  SiPostgresql,
  SiTensorflow,
} from "react-icons/si";
import { TbBrandReactNative } from "react-icons/tb";
import { useLanguage } from "../../context/LanguageContext";
import useFetch from "../../hooks/useApi";
import { SkeletonList } from "../../Components/Skeleton";

// Map skill names → icons (case-insensitive substring match)
const SKILL_ICON_MAP = [
  { match: /react\.?js|react/i,         icon: <FaReact style={{color:'#61DAFB'}} /> },
  { match: /react native/i,             icon: <TbBrandReactNative style={{color:'#61DAFB'}} /> },
  { match: /javascript|js\b|es6/i,      icon: <FaJs style={{color:'#F7DF1E'}} /> },
  { match: /typescript|ts\b/i,          icon: <SiTypescript style={{color:'#3178C6'}} /> },
  { match: /html/i,                     icon: <FaHtml5 style={{color:'#E34F26'}} /> },
  { match: /css|tailwind/i,             icon: <SiTailwindcss style={{color:'#38BDF8'}} /> },
  { match: /node\.?js|node\b/i,         icon: <FaNodeJs style={{color:'#68A063'}} /> },
  { match: /express/i,                  icon: <SiExpress style={{color:'#94a3b8'}} /> },
  { match: /python/i,                   icon: <FaPython style={{color:'#3776AB'}} /> },
  { match: /mongodb|mongoose/i,         icon: <SiMongodb style={{color:'#47A248'}} /> },
  { match: /postgresql|postgres/i,      icon: <SiPostgresql style={{color:'#4169E1'}} /> },
  { match: /git\b/i,                    icon: <FaGitAlt style={{color:'#F05032'}} /> },
  { match: /postman/i,                  icon: <SiPostman style={{color:'#FF6C37'}} /> },
  { match: /vercel|render/i,            icon: <SiVercel style={{color:'#94a3b8'}} /> },
  { match: /docker/i,                   icon: <FaDocker style={{color:'#2496ED'}} /> },
  { match: /tensorflow|yolo/i,          icon: <SiTensorflow style={{color:'#FF6F00'}} /> },
  { match: /openai|gpt|ai\b/i,          icon: <FaServer style={{color:'#10a37f'}} /> },
];

function getSkillIcon(name) {
  const entry = SKILL_ICON_MAP.find(e => e.match.test(name));
  return entry ? entry.icon : <FaLayerGroup style={{color:'#C4B5FD'}} />;
}

function Skills() {
  const [activeCategory, setActiveCategory] = useState("all");
  const { t } = useLanguage();

  const { data: apiSkills, loading: skillsLoading, error: skillsError } = useFetch('/skills');

  const categories = [
    { id: "all", label: t.skills.categories.all, icon: <FaLayerGroup /> },
    { id: "frontend", label: t.skills.categories.frontend, icon: <FaReact /> },
    { id: "backend", label: t.skills.categories.backend, icon: <FaServer /> },
    { id: "database", label: t.skills.categories.database, icon: <FaDatabase /> },
    { id: "tools", label: t.skills.categories.tools, icon: <FaTools /> },
  ];

  // Use API skills if available, otherwise fall back to translations
  const skillsList = (apiSkills && !skillsError && Array.isArray(apiSkills))
    ? apiSkills.map((s) => ({
        name: s.name,
        category: s.category,
        percentage: s.level ?? s.percentage ?? 0,
        note: s.note || '',
      }))
    : t.skills.skillsList;

  const filteredSkills =
    activeCategory === "all"
      ? skillsList
      : skillsList.filter((s) => s.category === activeCategory);

  return (
    <section className="skills" id="skills">
      <div className="section-header">
        <div className="section-badge">
          <span className="dot"></span>
          <span>{t.skills.badge}</span>
        </div>
        <h2 className="section-title">
          {t.skills.title} <span>{t.skills.titleSpan}</span>
        </h2>
        <p className="section-desc">{t.skills.subtitle}</p>
      </div>

      {/* Category Tabs */}
      <div className="skills-tabs-container">
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`skill-tab-btn ${activeCategory === cat.id ? "active" : ""}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            <span className="tab-icon">{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Skills Grid with Animated Percentage Progress Bars */}
      <motion.div layout className="skills-progress-grid">
        {skillsLoading && !skillsError && <SkeletonList count={6} />}
        <AnimatePresence>
          {(!skillsLoading || skillsError) && filteredSkills.map((skill, index) => (
            <motion.div
              layout
              key={skill.name}
              className="skill-progress-card glass-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <div className="skill-card-head">
                <div className="skill-title-group">
                  <div className="skill-name-row">
                    <span className="skill-icon-wrap">{getSkillIcon(skill.name)}</span>
                    <h3 className="skill-title">{skill.name}</h3>
                  </div>
                  {skill.note && <span className="skill-note-text">{skill.note}</span>}
                </div>
                <div className="skill-percentage-pill">{skill.percentage}%</div>
              </div>

              {/* Animated Progress Bar */}
              <div className="skill-progress-track">
                <motion.div
                  className="skill-progress-fill"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${skill.percentage}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, delay: 0.1 + index * 0.04, ease: "easeOut" }}
                >
                  <span className="progress-glow"></span>
                </motion.div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

export default Skills;
