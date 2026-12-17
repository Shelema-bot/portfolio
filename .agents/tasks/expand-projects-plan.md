# Implementation Plan — Expand Projects Feature

## Overview

Expand the Projects feature across the full stack: Mongoose model → seed data → Zod schema → admin routes → AdminProjects UI → public Projects UI → CSS. Each item below is ordered by dependency and must leave the codebase in a buildable state when complete.

---

- [ ] 1. Add new fields to the Mongoose Project model.
      Append six optional fields to the schema in `server/models/Project.js`: `tagline` (String), `highlights` ([String]), `features` ([String]), `videoUrl` (String), `status` ({ type: String, enum: ['live','wip','archived'], default: 'live' }), and `telegramUrl` (String). These sit after the existing `category` field and before `createdAt`.
      Files: `server/models/Project.js`
      Verify: `cd server && node -e "require('./models/Project')"` — no errors printed.

- [ ] 2. Update the seed script with the new fields for all five projects.
      In `server/scripts/seed.js`, add `tagline`, `highlights`, `features`, `status`, and (for Smart Telegram Bot) `telegramUrl` to each of the five project objects exactly as specified in the design. The existing slug-based duplicate check (`findOne({ slug })`) means these new fields will only appear in a fresh seed or if the documents are dropped first; the script itself must not break on re-run.
      Files: `server/scripts/seed.js`
      Verify: `cd server && node -e "require('./scripts/seed')"` — exits with `No real MONGODB_URI set — dry run only` (the dry-run guard fires before any DB call, confirming the file parses without error).

- [ ] 3. Extend the Zod schemas to accept all new fields.
      In `server/schemas/index.js`, add these optional fields to `projectSchema`: `tagline` (z.string().optional()), `highlights` (z.array(z.string()).optional()), `features` (z.array(z.string()).optional()), `videoUrl` (z.string().optional()), `status` (z.enum(['live','wip','archived']).optional()), `telegramUrl` (z.string().optional()). `projectUpdateSchema` is derived via `.partial()` and inherits all new fields automatically.
      Files: `server/schemas/index.js`
      Verify: `cd server && node -e "const {projectSchema}=require('./schemas'); console.log(projectSchema.parse({title:'t',status:'live',highlights:['a']}))"` — prints the parsed object without throwing.

- [ ] 4. Add CSS for admin status badges and public project pills.
      Append the three `.admin-badge-live / -wip / -archived` rules to `src/Pages/Admin/Admin.css`. Append the `.project-highlights`, `.project-highlight-pill`, `.project-status-badge`, and `.project-status-live / -wip / -archived` rules to `src/Pages/Projects/Projects.css`. Adding CSS before the JSX that uses it prevents a flash of unstyled content and is a safe, build-safe first step.
      Files: `src/Pages/Admin/Admin.css`, `src/Pages/Projects/Projects.css`
      Verify: `npm run build` — Vite compiles without errors.

- [ ] 5. Expand AdminProjects.jsx with new form fields and status badge column.
      This item has three coordinated sub-changes in `src/Pages/Admin/AdminProjects.jsx`:
      a. **EMPTY_FORM**: add `tagline: ''`, `highlights: []`, `features: []`, `videoUrl: ''`, `status: 'live'`, `telegramUrl: ''`.
      b. **openEdit()**: map all six new fields from the project object (mirror the existing pattern for `title`, `slug`, etc.).
      c. **Table**: add a "Status" column header and a `<td>` rendering a `<span>` with class `admin-badge-{project.status || 'live'}` showing the status text.
      d. **Form modal**: after the GitHub URL field add inputs for `tagline` (text input), `status` (select: live/wip/archived), `telegramUrl` (text input), `videoUrl` (text input); add the highlights tag-input block (same pattern as the existing `techStack` tag-input but bound to `form.highlights`); add the dynamic features list exactly as specified in the design (map over `form.features`, each row is an `admin-input` + danger remove button, with an `+ Add Feature` ghost button below).
      Files: `src/Pages/Admin/AdminProjects.jsx`
      Verify: `npm run build` — no TypeScript/JSX errors from Vite. Visually: open the admin panel, click "Add New", confirm the new fields appear in the modal and the Status column appears in the table.

- [ ] 6. Expand the public Projects.jsx with mapApiProject, card enhancements, and modal enhancements.
      This is the largest item. Do NOT touch the slideshow, pagination, filter, auto-play, video-player modal, or lightbox logic.

      a. **Add `mapApiProject` function** (before the component or inside it): exactly as specified in the design. It maps `_id → id`, `techStack → technologies`, wraps `features` strings as `{ icon: null, text }`, and derives `isTelegram` / `hasVideo` flags.

      b. **Replace the API merge block**: the current merge in the `projects` computed value only overlays `title`, `tagline`, `description`, `liveUrl`, `githubUrl`. Replace it so that when `apiProjects` is available (and not errored), it calls `mapApiProject(remote)` and spreads it over the hardcoded entry — keeping the hardcoded `image` (local asset import) and JSX `icon` values when the API project has `icon: null` features. Specifically: for each `local` hardcoded project, find the matching `remote` by `_id` or `slug`; if found, merge as `{ ...local, ...mapApiProject(remote), image: local.image, features: local.features.map((f, i) => ({ icon: f.icon, text: (mapApiProject(remote).features[i]?.text || f.text) })) }`. This preserves icons while updating text from the API.

      c. **Slideshow card additions** (inside the `<motion.div>` for the current project, in the `project-details` div, after `<h3 className="project-heading">`):
         - Status badge: `<span className={`project-status-badge project-status-${currentProject.status || 'live'}`}>{currentProject.status || 'live'}</span>`
         - Tagline already rendered via `.project-tagline` — no change needed there.
         - Highlights row: after the tagline `<p>`, add:
           ```jsx
           {currentProject.highlights?.length > 0 && (
             <div className="project-highlights">
               {currentProject.highlights.map((h, i) => (
                 <span key={i} className="project-highlight-pill">{h}</span>
               ))}
             </div>
           )}
           ```

      d. **Detail modal additions** (inside `{activeModalProject && ...}`):
         - After `<h3>{activeModalProject.title}</h3>` add the status badge (same pattern as above but `activeModalProject.status`).
         - After the title/badge block, add the highlights row (same pattern as above but `activeModalProject.highlights`).
         - In the features list: the current code renders `{f.icon}` and `{f.text}`. When `f.icon` is null (API-sourced), render `<FaCheckCircle className="modal-bullet-icon" />` as the fallback. Change the `<span className="modal-bullet-icon">{f.icon}</span>` to `<span className="modal-bullet-icon">{f.icon ?? <FaCheckCircle />}</span>`.
         - Add "Watch Demo" block after the features list (only when `activeModalProject.videoUrl` is truthy):
           ```jsx
           {activeModalProject.videoUrl && (
             <div className="modal-info-block">
               <h4>Watch Demo</h4>
               <div style={{position:'relative',paddingBottom:'56.25%',height:0,overflow:'hidden',borderRadius:10}}>
                 <iframe
                   src={activeModalProject.videoUrl.replace('watch?v=','embed/')}
                   style={{position:'absolute',top:0,left:0,width:'100%',height:'100%',border:0}}
                   allowFullScreen
                   title="Demo video"
                 />
               </div>
             </div>
           )}
           ```
         - Add Telegram button to the modal footer when `activeModalProject.telegramUrl` is truthy:
           ```jsx
           {activeModalProject.telegramUrl && (
             <a href={activeModalProject.telegramUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
               <FaTelegramPlane /> Open Bot
             </a>
           )}
           ```

      Files: `src/Pages/Projects/Projects.jsx`
      Verify: `npm run build` — Vite completes without errors. Visually: the slideshow card for a project with status 'wip' shows a yellow "WIP" badge; a project with highlights shows metric pills below the tagline; the detail modal for Smart Telegram Bot shows an "Open Bot" button.
