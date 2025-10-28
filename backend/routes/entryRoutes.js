const express = require('express');
const router = express.Router();
const Entry = require('../models/Entry');

router.post('/', async (req, res) => {
  try {
    const { text, mood } = req.body;
    const entry = await Entry.create({ text, mood });
    res.status(201).json(entry);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { mood, q } = req.query;
    const filter = {};

    if (mood && mood !== 'All') filter.mood = mood;
    if (q) filter.text = { $regex: q, $options: 'i' };

    const entries = await Entry.find(filter).sort({ date: -1 });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/stats', async (req, res) => {
  const stats = await Entry.aggregate([
    { $group: { _id: "$mood", count: { $sum: 1 } } }
  ]);
  res.json(stats);
});

router.put('/:id', async (req, res) => {
  const { text, mood } = req.body;
  const entry = await Entry.findByIdAndUpdate(req.params.id, { text, mood }, { new: true });
  res.json(entry);
});

router.delete('/:id', async (req, res) => {
  await Entry.findByIdAndDelete(req.params.id);
  res.json({ message: 'Entry deleted' });
});

module.exports = router;
