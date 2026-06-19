import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getNewsById, deleteNews } from '../api/axios';
import { formatDistanceToNow } from '../utils/date';
import { ArrowLeft, Clock, User, AlertCircle, Edit, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import NewsForm from '../components/NewsForm';
import toast from 'react-hot-toast';
import './ArticleDetail.css';

export default function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchArticle = useCallback(async () => {
    try {
      const res = await getNewsById(id);
      setArticle(res.data);
    } catch (err) {
      setError('Article not found or failed to load.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchArticle();
  }, [fetchArticle]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteNews(id);
      toast.success('Article deleted.');
      navigate('/', { replace: true });
    } catch {
      toast.error('Failed to delete.');
      setDeleting(false);
    }
  };

  const isOwner = user && article?.createdBy?.email === user.email;

  if (loading) {
    return (
      <div className="article-detail-page">
        <div className="article-detail-inner loading">
          <div className="spinner-large" />
          <p>Loading story…</p>
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="article-detail-page">
        <div className="article-detail-inner error">
          <AlertCircle size={48} className="error-icon" />
          <h2>{error}</h2>
          <button className="btn btn-primary mt-16" onClick={() => navigate('/')}>
            Return Home
          </button>
        </div>
      </div>
    );
  }

  const description = article.description;
  const body = article.content || '';

  return (
    <div className="article-detail-page animate-fadeIn">
      <div className="article-detail-inner">
        <button
          className="btn btn-ghost btn-sm back-btn"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={14} /> Back
        </button>

        <header className="article-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span className="article-tag">NEWS</span>
            {isOwner && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  className="btn btn-ghost btn-sm" 
                  onClick={() => setShowEditModal(true)}
                >
                  <Edit size={14} /> Edit
                </button>
                <button 
                  className="btn btn-danger btn-sm" 
                  onClick={() => setShowDeleteModal(true)}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            )}
          </div>
          <h1 className="article-title">{article.title}</h1>
          
          {description && (
            <p className="article-description">{description}</p>
          )}

          <div className="article-meta">
            <span className="meta-item">
              <User size={14} />
              {article.createdBy?.name || 'Unknown'}
            </span>
            <span className="meta-divider">•</span>
            <span className="meta-item">
              <Clock size={14} />
              {formatDistanceToNow(article.createdAt)}
            </span>
          </div>
        </header>

        {article.imageUrl && (
          <div className="article-hero-image">
            <img 
              src={article.imageUrl} 
              alt={article.title} 
              onError={(e) => (e.target.style.display = 'none')}
            />
          </div>
        )}

        <div className="article-body">
          {body.split('\n').map((paragraph, idx) => (
            paragraph.trim() ? <p key={idx}>{paragraph}</p> : <br key={idx} />
          ))}
        </div>
      </div>

      {/* ── Edit Modal ── */}
      {showEditModal && (
        <Modal
          title="Edit Article"
          onClose={() => setShowEditModal(false)}
        >
          <NewsForm 
            existing={article} 
            onSuccess={() => {
              setShowEditModal(false);
              fetchArticle(); // Refresh the updated article
            }} 
          />
        </Modal>
      )}

      {/* ── Delete Confirmation Modal ── */}
      {showDeleteModal && (
        <Modal
          title="Delete Article"
          onClose={() => setShowDeleteModal(false)}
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
                onClick={() => setShowDeleteModal(false)}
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
