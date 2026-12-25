import { User, Report, Notification, ContactMessage } from '../models/index.js';
import { assist } from '../services/gemini.js';
import { h, fail, found } from '../utils/http.js';
export const notifications = h(async (req, res) => res.json({
  items: await Notification.find({ user: req.user.id }).sort('-createdAt').limit(50),
  unread: await Notification.countDocuments({ user: req.user.id, read: false })
}));
export const markRead = h(async (req, res) => res.json(found(await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, { read: true }, { new: true }))));
export const ai = h(async (req, res) => res.json(await assist(req.body.message)));
export const contact = h(async (req, res) => { await ContactMessage.create(req.body); res.status(201).json({ message: 'Message received' }); });
const group = field => Report.aggregate([{ $group: { _id: field, count: { $sum: 1 } } }, { $sort: { count: -1 } }]);
export const stats = h(async (req, res) => {
  const [users, total, byStatus, byCategory, byArea, recent] = await Promise.all([
    User.countDocuments(), Report.countDocuments(), group('$status'), group('$category'), group('$area'), Report.find().sort('-createdAt').limit(5)
  ]);
  res.json({ users, total, byStatus, byCategory, byArea, recent });
});
export const users = h(async (req, res) => res.json(await User.find().sort('-createdAt')));
export const setActive = h(async (req, res) => {
  if (req.params.id === req.user.id) throw fail(400, 'You cannot disable yourself');
  res.json(found(await User.findByIdAndUpdate(req.params.id, { active: req.body.active }, { new: true })));
});
