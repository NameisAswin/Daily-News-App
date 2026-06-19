import { useState, useEffect, useCallback } from 'react';
import { getNews, deleteNews } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import NewsCard from '../components/NewsCard';
import Modal from '../components/Modal';
import NewsForm from '../components/NewsForm';
import toast from 'react-hot-toast';
import { Plus, RefreshCw, Newspaper, Clock, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from '../utils/date';
import { getExcerpt, getCategoryColor } from '../utils/article';
import './Home.css';

export default function Home({ searchQuery, category }) {
  const { user } = useAuth();
  const [articles,     setArticles]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [editing,      setEditing]      = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting,     setDeleting]     = useState(false);

  const fetchNews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getNews();
      setArticles(res.data);
    } catch {
      toast.error('Failed to fetch articles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchNews(); }, [fetchNews]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteNews(deleteTarget);
      toast.success('Article deleted.');
      setArticles((prev) => prev.filter((a) => a._id !== deleteTarget));
      setDeleteTarget(null);
    } catch {
      toast.error('Failed to delete.');
    } finally {
      setDeleting(false);
    }
  };

  const handleEdit = (article) => {
    setEditing(article);
    setShowEditModal(true);
  };

  const handleEditSuccess = () => {
    setShowEditModal(false);
    setEditing(null);
    fetchNews();
  };

  const filtered = articles.filter((a) => {
    const matchesSearch = !searchQuery ||
      a.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.content?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = !category || category === 'Latest'
      ? true
      : (a.category || 'General') === category;

    return matchesSearch && matchesCategory;
  });

  const featured     = filtered[0];
  const rest         = filtered.slice(1);
  const sidebarItems = filtered.slice(0, 7);

  return (
    <div className="home-page">
      {/* Breaking news ticker */}
      <div className="headline-bar">
        <div className="headline-bar-inner">
          <span className="headline-bar-label">BREAKING</span>
          <span className="headline-bar-text">
            {featured?.title || 'Welcome to Daily News — your world, your stories.'}
          </span>
        </div>
      </div>

      <div className="home-inner">
        {/* Section header */}
        <div className="section-header">
          <h2 className="section-label section-accent-line">
            {searchQuery 
              ? `Results for "${searchQuery}"` 
              : category && category !== 'Latest' 
                ? `${category.toUpperCase()} NEWS` 
                : 'LATEST NEWS'}
          </h2>
          <div className="section-actions">
            <button
              className="btn btn-ghost btn-sm"
              onClick={fetchNews}
              disabled={loading}
              id="refresh-btn"
            >
              <RefreshCw size={13} className={loading ? 'spin' : ''} />
              Refresh
            </button>
            {user && (
              <Link to="/create" className="btn btn-primary btn-sm" id="new-story-btn">
                <Plus size={14} /> Write Story
              </Link>
            )}
          </div>
        </div>

        {/* Loading skeletons */}
        {loading ? (
          <div className="loading-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton-card">
                <div className="skeleton-image" />
                <div className="skeleton-body">
                  <div className="skeleton-line w80" />
                  <div className="skeleton-line w60" />
                  <div className="skeleton-line w90" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          /* Empty state */
          <div className="empty-state">
            <Newspaper size={48} className="empty-icon" />
            <h3>No articles found</h3>
            <p>
              {searchQuery
                ? 'Try a different search term.'
                : 'Be the first to publish a story!'}
            </p>
            {user && !searchQuery && (
              <Link to="/create" className="btn btn-primary mt-16">
                <Plus size={14} /> Write a Story
              </Link>
            )}
          </div>
        ) : (
          /* ── Main layout ── */
          <div className="home-layout">
            {/* Left: content */}
            <div className="home-main">
              {/* Featured article */}
              {featured && (
                <div className="featured-article animate-fadeInUp">
                  {featured.imageUrl ? (
                    <div className="featured-image-wrap">
                      <Link to={`/article/${featured._id}`}>
                        <img
                          src={featured.imageUrl}
                          alt={featured.title}
                          className="featured-image"
                          onError={(e) => (e.target.style.display = 'none')}
                        />
                      </Link>
                      <div className="featured-overlay" />
                      <div className="featured-content">
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <span className="featured-tag">FEATURED</span>
                          {featured.category && (() => { const c = getCategoryColor(featured.category); return (
                            <span style={{ fontFamily: 'Oswald, sans-serif', fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase', padding: '2px 8px', borderRadius: 3, background: c + '33', color: c, border: `1px solid ${c}55` }}>{featured.category}</span>
                          ); })()}
                        </div>
                        <Link to={`/article/${featured._id}`} style={{ textDecoration: 'none' }}>
                          <h2 className="featured-title">{featured.title}</h2>
                        </Link>
                        <p className="featured-excerpt">
                          {getExcerpt(featured.description, featured.content, 180)}
                        </p>
                        <div className="featured-meta">
                          <span className="meta-chip">
                            <User size={11} />
                            {featured.createdBy?.name || 'Unknown'}
                          </span>
                          <span className="meta-chip">
                            <Clock size={11} />
                            {formatDistanceToNow(featured.createdAt)}
                          </span>
                        </div>
                      </div>
                      {user && featured.createdBy?.email === user.email && (
                        <div className="featured-actions">
                          <button
                            className="feat-action-btn edit"
                            onClick={() => handleEdit(featured)}
                          >
                            Edit
                          </button>
                          <button
                            className="feat-action-btn delete"
                            onClick={() => setDeleteTarget(featured._id)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Featured — text only (no image) */
                    <div className="featured-text-only">
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <span className="featured-tag" style={{ color: 'var(--accent-primary)', background: 'transparent' }}>FEATURED</span>
                        {featured.category && (() => { const c = getCategoryColor(featured.category); return (
                          <span style={{ fontFamily: 'Oswald, sans-serif', fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase', padding: '2px 8px', borderRadius: 3, background: c + '22', color: c, border: `1px solid ${c}44` }}>{featured.category}</span>
                        ); })()}
                      </div>
                      <Link to={`/article/${featured._id}`} style={{ textDecoration: 'none' }}>
                        <h2 className="featured-title-text">{featured.title}</h2>
                      </Link>
                      <p className="featured-excerpt-text">
                        {getExcerpt(featured.description, featured.content, 240)}
                      </p>
                      <div className="featured-meta-row">
                        <span className="meta-chip">
                          <User size={11} />
                          {featured.createdBy?.name || 'Unknown'}
                        </span>
                        <span className="meta-chip">
                          <Clock size={11} />
                          {formatDistanceToNow(featured.createdAt)}
                        </span>
                        {user && featured.createdBy?.email === user.email && (
                          <>
                            <button
                              className="feat-action-btn edit"
                              onClick={() => handleEdit(featured)}
                            >
                              Edit
                            </button>
                            <button
                              className="feat-action-btn delete"
                              onClick={() => setDeleteTarget(featured._id)}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Rest of articles grid */}
              {rest.length > 0 && (
                <>
                  <p className="subsection-label section-accent-line">MORE STORIES</p>
                  <div className="articles-grid">
                    {rest.map((article, i) => (
                      <div
                        key={article._id}
                        style={{ animationDelay: `${i * 0.05}s`, opacity: 0 }}
                        className="animate-fadeInUp"
                      >
                        <NewsCard
                          article={article}
                          onEdit={handleEdit}
                          onDelete={(id) => setDeleteTarget(id)}
                        />
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Right: sidebar */}
            <aside className="home-sidebar">
              <div className="sidebar-section">
                <div className="sidebar-heading section-accent-line">TOP STORIES</div>
                <div className="sidebar-list">
                  {sidebarItems.map((a, i) => (
                    <div key={a._id} className="sidebar-item">
                      <span className="sidebar-num">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <div className="sidebar-item-body">
                        <Link to={`/article/${a._id}`} style={{ textDecoration: 'none' }}>
                          <p className="sidebar-item-title">{a.title}</p>
                        </Link>
                        <span className="sidebar-item-meta">
                          {formatDistanceToNow(a.createdAt)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {user && (
                <div className="sidebar-cta">
                  <p className="sidebar-cta-text">Share your story with the world</p>
                  <Link to="/create" className="btn btn-primary w-full">
                    <Plus size={14} /> Write a Story
                  </Link>
                </div>
              )}
            </aside>
          </div>
        )}
      </div>

      {/* ── Edit Modal ── */}
      {showEditModal && (
        <Modal
          title="Edit Article"
          onClose={() => { setShowEditModal(false); setEditing(null); }}
        >
          <NewsForm existing={editing} onSuccess={handleEditSuccess} />
        </Modal>
      )}

      {/* ── Delete Confirmation Modal ── */}
      {deleteTarget && (
        <Modal
          title="Delete Article"
          onClose={() => setDeleteTarget(null)}
          variant="danger"
        >
          <div className="delete-confirm">
            <p>
              Are you sure you want to permanently delete this article?
              This action <strong>cannot be undone</strong>.
            </p>
            <div className="delete-confirm-actions">
              <button
                className="btn btn-ghost"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={deleting}
                id="confirm-delete-btn"
              >
                {deleting ? 'Deleting…' : 'Delete Article'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
