const { z } = require('zod');

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

const contactSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  subject: z.string().max(200).optional(),
  message: z.string().min(1).max(2000)
});

const projectSchema = z.object({
  title: z.string().min(1),
  slug: z.string().optional(),
  description: z.string().optional(),
  techStack: z.array(z.string()).optional(),
  imageUrl: z.string().optional(),
  liveUrl: z.string().optional(),
  githubUrl: z.string().optional(),
  featured: z.boolean().optional(),
  order: z.number().optional(),
  category: z.string().optional(),
  tagline: z.string().optional(),
  highlights: z.array(z.string()).optional(),
  features: z.array(z.string()).optional(),
  videoUrl: z.string().optional(),
  status: z.enum(['live', 'wip', 'archived']).optional(),
  telegramUrl: z.string().optional()
});

const projectUpdateSchema = projectSchema.partial();

const skillSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  level: z.number().min(0).max(100).optional(),
  order: z.number().optional()
});

const skillUpdateSchema = skillSchema.partial();

const experienceSchema = z.object({
  type: z.enum(['work', 'education', 'award']),
  title: z.string().min(1),
  organization: z.string().optional(),
  location: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  current: z.boolean().optional(),
  description: z.string().optional(),
  technologies: z.array(z.string()).optional(),
  order: z.number().optional()
});

const experienceUpdateSchema = experienceSchema.partial();

const profileSchema = z.object({
  name: z.string().optional(),
  title: z.string().optional(),
  bio: z.string().optional(),
  photoUrl: z.string().optional(),
  location: z.string().optional(),
  email: z.string().email().optional(),
  socials: z.object({
    github: z.string().optional(),
    linkedin: z.string().optional(),
    telegram: z.string().optional(),
    youtube: z.string().optional(),
    tiktok: z.string().optional(),
    facebook: z.string().optional()
  }).optional(),
  resumeUrl: z.string().optional()
});

module.exports = { loginSchema, contactSchema, projectSchema, projectUpdateSchema, skillSchema, skillUpdateSchema, experienceSchema, experienceUpdateSchema, profileSchema };
