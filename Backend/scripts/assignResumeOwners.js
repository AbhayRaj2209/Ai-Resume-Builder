// scripts/assignResumeOwners.js — one-off migration for resumes saved before resumes had owners.
//
// Each ownerless resume is assigned to the account whose login email equals the resume's
// email field. Resumes with no matching account are listed and left untouched (still hidden).
//
// Signup does not verify email addresses, so review the dry-run output before applying:
// an account registered with someone else's email would receive that person's resumes.
//
//   node scripts/assignResumeOwners.js          # dry run: report only
//   node scripts/assignResumeOwners.js --apply  # write the assignments
import mongoose from 'mongoose';
import '../config/env.js';
import Resume from '../models/Resume.js';
import User from '../user.js';

const apply = process.argv.includes('--apply');

await mongoose.connect(process.env.MONGO_URI);

const orphans = await Resume.find({ owner: { $exists: false } }).select('_id name email updatedAt').lean();
const emails = [...new Set(orphans.map((resume) => resume.email).filter(Boolean))];
const users = await User.find({ email: { $in: emails } }).select('_id email').lean();
const userByEmail = new Map(users.map((user) => [user.email, user._id]));

const matched = orphans.filter((resume) => userByEmail.has(resume.email));
const unmatched = orphans.filter((resume) => !userByEmail.has(resume.email));

console.log(`Ownerless resumes: ${orphans.length}`);
console.log(`  matching an account by email: ${matched.length}`);
console.log(`  no matching account (left hidden): ${unmatched.length}`);
for (const resume of unmatched) console.log(`    ${resume._id}  ${resume.email || '(no email)'}`);

if (apply && matched.length) {
  const result = await Resume.bulkWrite(matched.map((resume) => ({
    updateOne: {
      filter: { _id: resume._id, owner: { $exists: false } },
      update: { $set: { owner: userByEmail.get(resume.email) } }
    }
  })));
  console.log(`Assigned ${result.modifiedCount} resume(s).`);
} else if (!apply) {
  console.log('Dry run — nothing changed. Re-run with --apply to assign.');
}

await mongoose.disconnect();
