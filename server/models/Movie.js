import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 1200 },
  genre: { type: String, required: true, trim: true, maxlength: 50 },
  year: { type: Number, required: true, min: 1888, max: 2100 },
  rating: { type: Number, default: 0, min: 0, max: 10 },
  posterUrl: { type: String, default: '', trim: true },
  featured: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export default mongoose.model('Movie', movieSchema);
