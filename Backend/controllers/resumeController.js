import mongoose from 'mongoose';
import Resume from '../models/Resume.js';

// Fields a client may write. Anything else in the body (owner, _id, timestamps) is ignored.
const EDITABLE_FIELDS = [
  'name', 'headline', 'email', 'phone', 'location', 'linkedin', 'github',
  'summary', 'education', 'experience', 'skills', 'projects',
  'achievements', 'certifications', 'languages', 'latexSource', 'template', 'accentColor'
];

export const pickEditable = (body = {}) => Object.fromEntries(
  EDITABLE_FIELDS.filter((field) => body[field] !== undefined).map((field) => [field, body[field]])
);

// Every query is scoped to the logged-in user. Another user's resume and a malformed id
// both answer 404, so ids can't be probed for existence.
const ownedBy = (req) => {
  if (!mongoose.isValidObjectId(req.params.id)) return null;
  return { _id: req.params.id, owner: req.user._id };
};

const notFound = (res) => res.status(404).json({ error: 'Not found', message: 'Resume not found' });

const validationError = (res, error) => res.status(400).json({ error: 'Validation error', details: error.message });

// Save a new resume
export const saveResume = async (req, res) => {
  try {
    const fields = pickEditable(req.body);
    if (!fields.name || !fields.email) {
      return res.status(400).json({
        error: 'Missing required fields',
        details: 'Name and email are required'
      });
    }

    const newResume = await Resume.create({ ...fields, owner: req.user._id });
    res.status(201).json({
      message: 'Resume saved successfully',
      resumeId: newResume._id
    });
  } catch (error) {
    if (error.name === 'ValidationError') return validationError(res, error);
    console.error('Save error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to save resume'
    });
  }
};

// Get resume by ID
export const getResumeById = async (req, res) => {
  try {
    const filter = ownedBy(req);
    const resume = filter && await Resume.findOne(filter);
    if (!resume) return notFound(res);
    res.json(resume);
  } catch (error) {
    console.error('Fetch error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch resume'
    });
  }
};

// Get the logged-in user's resumes
export const getAllResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ owner: req.user._id }).sort({ updatedAt: -1 });
    res.json({ resumes });
  } catch (error) {
    console.error('Fetch all resumes error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch resumes'
    });
  }
};

// Delete resume by ID
export const deleteResume = async (req, res) => {
  try {
    const filter = ownedBy(req);
    const resume = filter && await Resume.findOneAndDelete(filter);
    if (!resume) return notFound(res);
    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to delete resume'
    });
  }
};

// Update resume by ID
export const updateResume = async (req, res) => {
  try {
    const filter = ownedBy(req);
    const resume = filter && await Resume.findOneAndUpdate(
      filter,
      { $set: pickEditable(req.body) },
      { new: true, runValidators: true }
    );
    if (!resume) return notFound(res);
    res.json({ message: 'Resume updated successfully', resume });
  } catch (error) {
    if (error.name === 'ValidationError') return validationError(res, error);
    console.error('Update error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to update resume'
    });
  }
};
