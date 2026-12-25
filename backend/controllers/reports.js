import { Report, Notification } from '../models/index.js';
import { h, found } from '../utils/http.js';
const escape = s => String(s).slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const filter = ({ q, category, status }) => ({
  ...(q && { $or: [{ title: new RegExp(escape(q), 'i') }, { area: new RegExp(escape(q), 'i') }] }),
  ...(category && { category: String(category) }), ...(status && { status: String(status) })
});
export const list = h(async (req, res) => res.json(await Report.find(filter(req.query)).select('-user -history').sort('-createdAt').limit(200)));
export const mine = h(async (req, res) => res.json(await Report.find({ user: req.user.id }).sort('-createdAt')));
export const create = h(async (req, res) => res.status(201).json(await Report.create({
  ...req.body, user: req.user.id, image: req.file && `/uploads/${req.file.filename}`, history: [{ status: 'Pending' }]
})));
const own = req => ({ _id: req.params.id, user: req.user.id, status: 'Pending' });
export const update = h(async (req, res) => res.json(found(await Report.findOneAndUpdate(own(req), req.body, { new: true }))));
export const remove = h(async (req, res) => { found(await Report.findOneAndDelete(own(req))); res.status(204).end(); });
export const setStatus = h(async (req, res) => {
  const r = found(await Report.findById(req.params.id));
  const { status, note } = req.body;
  r.status = status; r.history.push({ status, note }); await r.save();
  await Notification.create({ user: r.user, report: r.id, message: `"${r.title}" is now ${status}` });
  res.json(r);
});
export const adminList = h(async (req, res) => res.json(await Report.find(filter(req.query)).populate('user', 'name email').sort('-createdAt')));
