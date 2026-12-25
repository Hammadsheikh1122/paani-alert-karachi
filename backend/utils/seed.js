import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User, Report } from '../models/index.js';
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !(ADMIN_PASSWORD?.length >= 8)) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+) in .env');
await connectDB();
const admin = await User.findOneAndUpdate({ email: ADMIN_EMAIL.toLowerCase() },
  { name: 'Admin', role: 'admin', active: true, password: await bcrypt.hash(ADMIN_PASSWORD, 12) }, { upsert: true, new: true });
if (!(await Report.exists({ sample: true }))) await Report.insertMany([
  ['Sample: main line leakage', 'Water Leakage', 'Gulshan-e-Iqbal', 24.918, 67.097],
  ['Sample: no water for 3 days', 'Water Shortage', 'Orangi Town', 24.954, 66.99],
  ['Sample: road flooded', 'Urban Flooding', 'North Nazimabad', 24.942, 67.045]
].map(([title, category, area, lat, lng]) => ({ user: admin.id, title, category, area, lat, lng, sample: true, description: 'Sample data for demo only.', history: [{ status: 'Pending' }] })));
await mongoose.disconnect();
console.log('Admin and sample data ready');
