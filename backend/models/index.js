import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true };
export const CATEGORIES = ['Water Leakage', 'Water Shortage', 'Urban Flooding', 'Drainage Problem', 'Other'];
export const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];
export const User = model('User', new Schema({
  name: String, email: { type: String, unique: true }, password: { type: String, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' }, active: { type: Boolean, default: true }
}, { timestamps: true }));
export const Report = model('Report', new Schema({
  user: ref, title: String, category: { type: String, enum: CATEGORIES }, description: String, area: String,
  lat: Number, lng: Number, image: String, sample: Boolean,
  status: { type: String, enum: STATUSES, default: 'Pending' },
  history: [{ status: String, note: String, at: { type: Date, default: Date.now } }]
}, { timestamps: true }));
export const Notification = model('Notification', new Schema({
  user: ref, message: String, report: { type: Schema.Types.ObjectId, ref: 'Report' }, read: { type: Boolean, default: false }
}, { timestamps: true }));
export const ContactMessage = model('ContactMessage', new Schema({ name: String, email: String, message: String }, { timestamps: true }));
