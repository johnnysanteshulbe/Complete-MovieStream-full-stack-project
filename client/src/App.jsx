import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { Clapperboard, Search, LogOut, Plus, Pencil, Trash2, X, Play, Info, Film, Menu } from 'lucide-react';
import { api } from './api';

function readUser() {
  try { return JSON.parse(localStorage.getItem('moviestream_user') || 'null'); } catch { return null; }
}
function App() {
  const [user, setUser] = useState(readUser);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  useEffect(() => {
    const expire = () => { setUser(null); navigate('/login'); };
    window.addEventListener('auth-expired', expire);
    return () => window.removeEventListener('auth-expired', expire);
  }, [navigate]);
  function logout() {
    localStorage.removeItem('moviestream_token'); localStorage.removeItem('moviestream_user');
    setUser(null); navigate('/');
  }
  return <div className="app-shell">
    <header className="topbar">
      <Link to="/" className="brand"><Clapperboard size={25} /><span>MOVIE<span className="brand-red">STREAM</span></span></Link>
      <nav><NavLink to="/">Home</NavLink>{user && <NavLink to="/manage">Manage titles</NavLink>}</nav>
      <div className="top-actions">
        <label className="search-box"><Search size={17} /><input aria-label="Search movies" placeholder="Search titles or genres" value={search} onChange={e => setSearch(e.target.value)} /></label>
        {user ? <><span className="welcome">Hi, {user.name}</span><button className="icon-btn" onClick={logout} aria-label="Log out" title="Log out"><LogOut size={18} /></button></> : <><Link className="login-link" to="/login">Sign In</Link><Link className="btn btn-red btn-small" to="/register">Join now</Link></>}
      </div>
    </header>
    <Routes>
      <Route path="/" element={<Home search={search} user={user} />} />
      <Route path="/login" element={<AuthPage mode="login" onAuth={u => setUser(u)} />} />
      <Route path="/register" element={<AuthPage mode="register" onAuth={u => setUser(u)} />} />
      <Route path="/manage" element={<Manage user={user} />} />
      <Route path="*" element={<main className="empty-page"><h2>Page not found</h2><Link to="/" className="btn btn-red">Go home</Link></main>} />
    </Routes>
    <footer>© 2026 MovieStream · WEBD 172 Full-Stack JavaScript Final Project</footer>
  </div>;
}

function Home({ search, user }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    api(`/movies${search ? `?search=${encodeURIComponent(search)}` : ''}`)
      .then(data => { if (active) setMovies(data.movies || []); })
      .catch(err => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search]);
  const featured = movies.find(m => m.featured) || movies[0];
  return <main>
    <section className="hero" style={featured?.posterUrl ? { backgroundImage: `linear-gradient(90deg,#090909 0%,rgba(9,9,9,.88) 38%,rgba(9,9,9,.25) 100%),linear-gradient(0deg,#090909 0%,transparent 55%),url("${featured.posterUrl}")` } : {}}>
      <div className="hero-content"><div className="eyebrow"><span className="red-line" /> STREAM SOMETHING GREAT</div>
        <h1>{featured ? featured.title : 'Stories worth staying in for.'}</h1>
        <p>{featured ? featured.description : 'Discover your next favorite movie. Browse the collection or sign in to manage your own movie catalog.'}</p>
        <div className="hero-buttons"><a href="#catalog" className="btn btn-light"><Play size={17} fill="currentColor" /> Explore titles</a>{user ? <Link to="/manage" className="btn btn-outline"><Plus size={17} /> Manage catalog</Link> : <Link to="/register" className="btn btn-outline"><Info size={17} /> Get started</Link>}</div>
      </div>
      <div className="hero-tag">MOVIESTREAM ORIGINAL EXPERIENCE</div>
    </section>
    <section className="catalog section-wrap" id="catalog">
      <div className="section-heading"><div><div className="eyebrow">YOUR NEXT WATCH</div><h2>{search ? `Search results for “${search}”` : 'Popular on MovieStream'}</h2></div><span className="count">{movies.length} TITLES</span></div>
      {loading ? <p className="status">Loading movie collection…</p> : error ? <p className="alert error">{error}</p> : movies.length ? <div className="movie-grid">{movies.map(movie => <MovieCard key={movie._id} movie={movie} />)}</div> : <div className="empty-state"><Film size={38} /><h3>{search ? 'No matching titles' : 'Your catalog is ready for its first movie'}</h3><p>{search ? 'Try another title or genre.' : 'Register or sign in, then add movies from Manage titles.'}</p><Link to={user ? '/manage' : '/register'} className="btn btn-red">{user ? 'Add a movie' : 'Create an account'}</Link></div>}
    </section>
  </main>;
}

function MovieCard({ movie }) {
  return <article className="movie-card">
    <div className="poster">{movie.posterUrl ? <img src={movie.posterUrl} alt={`Poster for ${movie.title}`} loading="lazy" onError={e => { e.currentTarget.style.display = 'none'; }} /> : <div className="poster-fallback"><Film size={35} /></div>}
      <div className="poster-overlay"><span className="rating">★ {Number(movie.rating || 0).toFixed(1)}</span><span className="genre">{movie.genre}</span></div>
    </div>
    <div className="movie-info"><h3>{movie.title}</h3><p>{movie.year} <span>·</span> {movie.genre}</p><p className="movie-description">{movie.description}</p></div>
  </article>;
}

function AuthPage({ mode, onAuth }) {
  const register = mode === 'register';
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const data = await api(`/auth/${register ? 'register' : 'login'}`, { method: 'POST', body: JSON.stringify(form) });
      localStorage.setItem('moviestream_token', data.token);
      localStorage.setItem('moviestream_user', JSON.stringify(data.user));
      onAuth(data.user); navigate('/');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <main className="auth-page"><div className="auth-card"><div className="auth-logo"><Clapperboard size={30} /></div><div className="eyebrow">WELCOME TO MOVIESTREAM</div><h1>{register ? 'Create your account' : 'Welcome back'}</h1><p className="muted">{register ? 'Join the community and build your movie collection.' : 'Sign in to continue to your movie collection.'}</p>
    <form onSubmit={submit} className="auth-form">
      {register && <label>Full name<input required minLength="2" maxLength="60" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></label>}
      <label>Email address<input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
      <label>Password<input type="password" required minLength={register ? 8 : 1} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder={register ? 'At least 8 characters' : 'Your password'} /></label>
      {error && <p className="alert error" role="alert">{error}</p>}
      <button className="btn btn-red full" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
    </form>
    <p className="auth-switch">{register ? 'Already have an account?' : 'New to MovieStream?'} <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link></p>
  </div></main>;
}

function getPosterUrlIssue(rawUrl) {
  const value = rawUrl.trim();
  if (!value) return '';

  if (!/^https?:\/\//i.test(value)) {
    return 'Enter a direct http(s) image URL (not text, citations, or a data URI).';
  }

  try {
    const parsed = new URL(value);
    if (parsed.hostname.endsWith('wikipedia.org') && parsed.hash.includes('/media/')) {
      return 'Wikipedia #/media/ links open a viewer page, not an image. Open "More details" and copy the direct upload.wikimedia.org file URL.';
    }
  } catch {
    return 'Enter a valid URL starting with http:// or https://.';
  }

  return '';
}



const blank = { title: '', description: '', genre: 'Drama', year: new Date().getFullYear(), rating: 7, posterUrl: '', featured: false };
function Manage({ user }) {
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [posterError, setPosterError] = useState(false);

  useEffect(() => {
    setPosterError(false);
  }, [form.posterUrl]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function load() { try { const data = await api('/movies'); setMovies(data.movies || []); } catch (e) { setError(e.message); } }
  useEffect(() => { if (!user) { navigate('/login'); return; } load(); }, [user, navigate]);
  function startEdit(movie) { setEditing(movie._id); setForm({ title: movie.title, description: movie.description, genre: movie.genre, year: movie.year, rating: movie.rating, posterUrl: movie.posterUrl || '', featured: !!movie.featured }); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function reset() { setEditing(null); setForm(blank); }
  async function save(e) {
    e.preventDefault(); setError(''); setMessage(''); setBusy(true);
    const currentPosterIssue = getPosterUrlIssue(form.posterUrl);
    if (form.posterUrl.trim() && (currentPosterIssue || posterError)) {
      setError(currentPosterIssue || 'Poster image URL could not be loaded. Use a direct image link or clear it.');
      setBusy(false);
      return;
    }
    try {
      const path = editing ? `/movies/${editing}` : '/movies';
      const data = await api(path, { method: editing ? 'PUT' : 'POST', body: JSON.stringify({ ...form, year: Number(form.year), rating: Number(form.rating) }) });
      setMessage(data.message); reset(); await load();
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function remove(id) {
    if (!window.confirm('Delete this movie? This cannot be undone.')) return;
    try { const data = await api(`/movies/${id}`, { method: 'DELETE' }); setMessage(data.message); await load(); }
    catch (e) { setError(e.message); }
  }
  if (!user) return null;
  const posterIssue = getPosterUrlIssue(form.posterUrl);
  const showPosterError = Boolean(posterIssue) || posterError;
  return <main className="manage-page section-wrap">
    <div className="section-heading manage-heading"><div><div className="eyebrow">YOUR LIBRARY</div><h1>Manage titles</h1><p className="muted">Add, update, and remove movie records stored in MongoDB.</p></div><Link to="/" className="btn btn-outline">View catalog</Link></div>
    <section className="editor-panel"><div className="panel-title"><div><span className="eyebrow">{editing ? 'UPDATE RECORD' : 'CATALOG MANAGEMENT'}</span><h2>{editing ? 'Edit movie' : 'Add a movie'}</h2></div>{editing && <button className="icon-btn" onClick={reset} aria-label="Cancel editing"><X /></button>}</div>
      <form className="movie-form" onSubmit={save}>
        <label>Movie title<input required maxLength="120" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
        <label>Genre<select value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })}>{['Action', 'Adventure', 'Comedy', 'Documentary', 'Drama', 'Fantasy', 'Horror', 'Romance', 'Sci-Fi', 'Thriller'].map(g => <option key={g}>{g}</option>)}</select></label>
        <label>Release year<input type="number" min="1888" max="2100" required value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} /></label>
        <label>Rating (0–10)<input type="number" min="0" max="10" step=".1" value={form.rating} onChange={e => setForm({ ...form, rating: e.target.value })} /></label>
        <label className="wide">
          Poster image URL
          <input
            type="url"
            placeholder="https://example.com/poster.jpg"
            value={form.posterUrl}
            onChange={(e) => { setPosterError(false); setForm({ ...form, posterUrl: e.target.value }); }}
          />

          {form.posterUrl.trim() !== "" && (
            <div style={{ marginTop: "0.5rem" }}>
              {!showPosterError ? (
                <img
                  src={form.posterUrl}
                  alt={`${form.title || "Movie"} poster preview`}
                  onError={() => setPosterError(true)}
                  style={{
                    width: "110px",
                    aspectRatio: "2 / 3",
                    objectFit: "cover",
                    borderRadius: "6px",
                    border: "1px solid #333",
                  }}
                />
              ) : (
                <span style={{ color: "#ef4444", fontSize: "0.875rem" }}>
                  {posterIssue || "Could not load image—use a direct image URL (.jpg, .png, .webp)."}
                </span>
              )}
            </div>
          )}
        </label>
        <label className="wide">Description<textarea required minLength="5" maxLength="1200" rows="3" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
        <label className="check-label"><input type="checkbox" checked={form.featured} onChange={e => setForm({ ...form, featured: e.target.checked })} /> Feature this title on the homepage</label>
        {error && <p className="alert error wide" role="alert">{error}</p>}{message && <p className="alert success wide" role="status">{message}</p>}
        <div className="form-actions wide"><button className="btn btn-red" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add movie'}</button>{editing && <button type="button" className="btn btn-outline" onClick={reset}>Cancel</button>}</div>
      </form>
    </section>
    <section className="manage-list"><div className="section-heading"><h2>Movie records <span className="count">({movies.length})</span></h2></div>
      {movies.length === 0 ? <p className="muted">No movies yet. Add your first title above.</p> : movies.map(m => <div className="manage-row" key={m._id}><div className="mini-poster">{m.posterUrl ? <img src={m.posterUrl} alt="" /> : <Film />}</div><div className="manage-movie-text"><strong>{m.title}</strong><span>{m.year} · {m.genre} · ★ {m.rating}</span></div><div className="row-actions"><button className="icon-btn" onClick={() => startEdit(m)} aria-label={`Edit ${m.title}`} title="Edit"><Pencil size={17} /></button><button className="icon-btn danger" onClick={() => remove(m._id)} aria-label={`Delete ${m.title}`} title="Delete"><Trash2 size={17} /></button></div></div>)}
    </section>
  </main>;
}

export default App;
