import { useNavigate } from 'react-router-dom';
import NewsForm from '../components/NewsForm';
import { ArrowLeft, Edit3 } from 'lucide-react';
import './CreateNews.css';

export default function CreateNews() {
  const navigate = useNavigate();

  return (
    <div className="create-page">
      <div className="create-inner">
        {/* Back */}
        <button
          className="btn btn-ghost btn-sm create-back-btn"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={14} /> Back
        </button>

        {/* Header */}
        <div className="create-header">
          <div className="create-icon">
            <Edit3 size={20} />
          </div>
          <div>
            <h1 className="create-title">Write a Story</h1>
            <p className="create-sub">Share your perspective with the world</p>
          </div>
        </div>

        {/* Form card */}
        <div className="create-card">
          <NewsForm onSuccess={() => navigate('/')} />
        </div>
      </div>
    </div>
  );
}
