import { useState, useEffect, useCallback } from 'react';
import { getNews, deleteNews } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import NewsCard from '../components/NewsCard';
import Modal from '../components/Modal';
import NewsForm from '../components/NewsForm';
import toast from 'react-hot-toast';
import { Newspaper, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import './MyArticles.css';

export default function MyArticles() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchNews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getNews();
      // Filter only user's articles
      const myNews = res.data.filter((a) => a.createdBy?.email === user?.email);
      setArticles(myNews);
    } catch {
      toast.error('Failed to fetch your articles.');
    } finally {
      setLoading(false);
    }
  }, [user?.email]);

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

  return (
    <div className="my-articles-page">
      <div className="my-articles-inner">
        <button
          className="btn btn-ghost btn-sm back-btn"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={14} /> Back
        </button>
        <div className="section-header">
          <h2 className="section-label section-accent-line">MY ARTICLES</h2>
        </div>

        {loading ? (
          <div className="loading-grid">
            {[...Array(3)].map((_, i) => (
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
        ) : articles.length === 0 ? (
          <div className="empty-state">
            <Newspaper size={48} className="empty-icon" />
            <h3>You haven't published anything yet.</h3>
            <p>Write your first story to see it here.</p>
            <Link to="/create" className="btn btn-primary mt-16">
              Write a Story
            </Link>
          </div>
        ) : (
          <div className="articles-grid">
            {articles.map((article, i) => (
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
