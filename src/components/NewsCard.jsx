import { formatDistanceToNow } from '../utils/date';
import { useAuth } from '../context/AuthContext';
import { Trash2, Pencil, Clock, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getExcerpt, getCategoryColor } from '../utils/article';
import './NewsCard.css';

export default function NewsCard({ article, onEdit, onDelete }) {
  const { user } = useAuth();
  const isOwner     = user && article.createdBy?.email === user.email;
  const catName     = article.category || 'General';
  const catColor    = getCategoryColor(catName);

  return (
    <article className="news-card">
      {/* Cover image */}
      {article.imageUrl && (
        <Link to={`/article/${article._id}`} className="news-card-image-wrap">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="news-card-image"
            loading="lazy"
            onError={(e) => {
              e.target.closest('.news-card-image-wrap').style.display = 'none';
            }}
          />
        </Link>
      )}

      {/* Body */}
      <div className="news-card-body">
        {/* Category tag */}
        <span
          className="news-card-tag"
          style={{ background: catColor + '22', color: catColor, borderColor: catColor + '44' }}
        >
          {catName}
        </span>

        <Link to={`/article/${article._id}`} style={{ textDecoration: 'none' }}>
          <h3 className="news-card-title">{article.title}</h3>
        </Link>
        <p className="news-card-excerpt">{getExcerpt(article.description, article.content)}</p>


        {/* Footer */}
        <div className="news-card-footer">
          <div className="news-card-meta">
            <span className="meta-item">
              <User size={11} />
              {article.createdBy?.name || 'Unknown'}
            </span>
            <span className="meta-item">
              <Clock size={11} />
              {formatDistanceToNow(article.createdAt)}
            </span>
          </div>

          {isOwner && (
            <div className="news-card-actions">
              <button
                className="card-action-btn edit"
                onClick={() => onEdit(article)}
                title="Edit article"
                id={`edit-btn-${article._id}`}
              >
                <Pencil size={13} />
              </button>
              <button
                className="card-action-btn delete"
                onClick={() => onDelete(article._id)}
                title="Delete article"
                id={`delete-btn-${article._id}`}
              >
                <Trash2 size={13} />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
