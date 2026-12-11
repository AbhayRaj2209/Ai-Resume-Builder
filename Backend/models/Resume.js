// models/Resume.js
import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    // The account that created the resume. Resumes saved before ownership existed have none
    // and stay hidden from everyone until assigned (see scripts/assignResumeOwners.js).
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
    },
    headline: { type: String, trim: true },
    phone: { type: String, trim: true },
    location: { type: String, trim: true },
    linkedin: { type: String, trim: true },
    github: { type: String, trim: true },
    summary: { type: String, trim: true },
    education: { type: String, trim: true },
    experience: { type: String, trim: true },
    skills: { type: String, trim: true },
    projects: [{
      title: { type: String, trim: true },
      description: { type: String, trim: true },
      technologies: { type: String, trim: true },
      link: { type: String, trim: true }
    }],
    achievements: { type: String, trim: true },
    certifications: { type: String, trim: true },
    languages: { type: String, trim: true },
    latexSource: { type: String, default: '' },
    template: { type: String, default: 'classic', trim: true },
    // '' means the template's default colour
    accentColor: {
      type: String,
      default: '',
      trim: true,
      match: [/^$|^#[0-9a-fA-F]{6}$/, 'Accent colour must be a hex colour like #1e3a8a']
    }
  },
  {
    timestamps: true,
    strict: true,
    versionKey: false
  }
);

resumeSchema.index({ email: 1 });
resumeSchema.index({ owner: 1, updatedAt: -1 });

const Resume = mongoose.model('Resume', resumeSchema);

export default Resume;
