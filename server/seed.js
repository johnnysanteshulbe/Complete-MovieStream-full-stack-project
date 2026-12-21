import 'dotenv/config';
import mongoose from 'mongoose';
import Movie from './models/Movie.js';

const samples = [
  { title: 'The Last Horizon', description: 'A daring crew travels beyond the known world and discovers a signal that could change humanity forever.', genre: 'Sci-Fi', year: 2025, rating: 8.4, posterUrl: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=700', featured: true },
  { title: 'Midnight Run', description: 'An ordinary night becomes an extraordinary race against time through a city that never sleeps.', genre: 'Action', year: 2024, rating: 7.8, posterUrl: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=700' },
  { title: 'Wild Earth', description: 'A breathtaking journey through the landscapes and wildlife that make our planet extraordinary.', genre: 'Documentary', year: 2023, rating: 9.1, posterUrl: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?w=700' },
  { title: 'The Hidden City', description: 'A young archaeologist uncovers a forgotten city and the mystery buried beneath its streets.', genre: 'Adventure', year: 2025, rating: 8.1, posterUrl: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=700' },
  { title: 'Blue Echo', description: 'Two musicians find an unexpected connection while chasing their dreams on the coast.', genre: 'Drama', year: 2022, rating: 7.6, posterUrl: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=700' },
  { title: 'Beyond the Stars', description: 'A family must work together to find their way home after a mission goes wrong.', genre: 'Sci-Fi', year: 2024, rating: 8.7, posterUrl: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=700' }
];

try {
  await mongoose.connect(process.env.MONGODB_URI);
  const user = await mongoose.connection.collection('users').findOne({});
  if (!user) {
    console.log('Create an account in MovieStream first, then run npm run seed again.');
  } else {
    await Movie.deleteMany({});
    await Movie.insertMany(samples.map(m => ({ ...m, createdBy: user._id })));
    console.log('Sample movies added.');
  }
} catch (error) {
  console.error(error.message);
} finally {
  await mongoose.disconnect();
}
