import jwt from 'jsonwebtoken';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { User } from '../models/index.js';
import { h, fail } from '../utils/http.js';
export const auth = h(async (req, res, next) => {
  let id;
  try { id = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET).id; }
  catch { throw fail(401, 'Please log in'); }
  req.user = await User.findById(id);
  if (!req.user?.active) throw fail(401, 'Account unavailable');
  next();
});
export const admin = (req, res, next) => req.user.role === 'admin' ? next() : next(fail(403, 'Admins only'));
export const validate = schema => (req, res, next) => {
  const r = schema.safeParse(req.body);
  if (!r.success) return next(fail(400, r.error.issues.map(i => `${i.path}: ${i.message}`).join(', ')));
  req.body = r.data; next();
};
const types = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
export const upload = multer({
  storage: multer.diskStorage({ destination: process.env.VERCEL ? '/tmp/uploads' : 'uploads', filename: (req, f, cb) => cb(null, `${randomUUID()}.${types[f.mimetype]}`) }),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, f, cb) => types[f.mimetype] ? cb(null, true) : cb(fail(400, 'Only JPG, PNG or WebP'))
});
