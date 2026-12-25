import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { h, fail } from '../utils/http.js';
const session = u => ({ token: jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: '1d' }), user: { id: u.id, name: u.name, email: u.email, role: u.role } });
export const signup = h(async (req, res) => {
  const password = await bcrypt.hash(req.body.password, 12);
  res.status(201).json(session(await User.create({ ...req.body, password })));
});
export const login = h(async (req, res) => {
  const u = await User.findOne({ email: req.body.email }).select('+password');
  if (!u?.active || !(await bcrypt.compare(req.body.password, u.password))) throw fail(401, 'Wrong email or password');
  res.json(session(u));
});
export const me = (req, res) => res.json(req.user);
export const updateMe = h(async (req, res) => { req.user.name = req.body.name; res.json(await req.user.save()); });
