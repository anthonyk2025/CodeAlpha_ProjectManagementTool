import Notification from '../models/Notification.js';

export const listNotifs = async (req, res) => {
  const items = await Notification.find({ user: req.user.id, read: false }).sort('-createdAt').limit(50);
  res.json(items);
};

export const markRead = async (req, res) => {
  await Notification.updateMany({ user: req.user.id, _id: { $in: req.body.ids || [] } }, { $set: { read: true } });
  res.json({ ok: true });
};
