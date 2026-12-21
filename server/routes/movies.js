import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import mongoose from 'mongoose';
import Movie from '../models/Movie.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
  next();
};
const movieRules = [
  body('title').trim().isLength({ min: 1, max: 120 }).withMessage('Title is required (maximum 120 characters).'),
  body('description').trim().isLength({ min: 5, max: 1200 }).withMessage('Description must be 5–1200 characters.'),
  body('genre').trim().isLength({ min: 2, max: 50 }).withMessage('Genre is required.'),
  body('year').isInt({ min: 1888, max: 2100 }).withMessage('Enter a valid release year.'),
  body('rating').optional({ values: 'falsy' }).isFloat({ min: 0, max: 10 }).withMessage('Rating must be between 0 and 10.'),
  body('posterUrl').optional({ values: 'falsy' }).isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Poster URL must start with http:// or https://.')
];

router.get('/', async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim().slice(0, 100);
    const filter = search ? { $or: [
      { title: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } },
      { genre: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }
    ] } : {};
    const movies = await Movie.find(filter).sort({ featured: -1, createdAt: -1 }).limit(100);
    res.json({ movies });
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid movie ID.' });
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Movie not found.' });
    res.json({ movie });
  } catch (err) { next(err); }
});

router.post('/', authenticateToken, movieRules, validate, async (req, res, next) => {
  try {
    const movie = await Movie.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json({ movie, message: 'Movie added successfully.' });
  } catch (err) { next(err); }
});

router.put('/:id', authenticateToken, movieRules, validate, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid movie ID.' });
    const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!movie) return res.status(404).json({ message: 'Movie not found.' });
    res.json({ movie, message: 'Movie updated successfully.' });
  } catch (err) { next(err); }
});

router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid movie ID.' });
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (!movie) return res.status(404).json({ message: 'Movie not found.' });
    res.json({ message: 'Movie deleted successfully.' });
  } catch (err) { next(err); }
});

export default router;
