import { useState, useEffect, useRef } from 'react';
import { createNews, updateNews } from '../api/axios';
import toast from 'react-hot-toast';
import { ImagePlus, Link2, Upload, X, Loader2 } from 'lucide-react';
import './NewsForm.css';

const CATEGORIES = ['Technology', 'Sports', 'Politics', 'Health', 'Business', 'Science', 'World', 'General'];

export default function NewsForm({ existing, onSuccess }) {
  const [form, setForm]           = useState({ title: '', category: '', description: '', content: '', imageUrl: '' });
  const [loading, setLoading]     = useState(false);
  const [imageMode, setImageMode] = useState('url');   // 'url' | 'file'
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview]     = useState('');
  const [dragOver, setDragOver]   = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (existing) {
      setForm({
        title:       existing.title       || '',
        category:    existing.category    || '',
        description: existing.description || '',
        content:     existing.content     || '',
        imageUrl:    existing.imageUrl    || '',
      });
      if (existing.imageUrl) setPreview(existing.imageUrl);
    }
  }, [existing]);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => { if (imageFile) URL.revokeObjectURL(preview); };
  }, []);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  /* ── Image URL preview ── */
  const handleUrlChange = (e) => {
    handleChange(e);
    setPreview(e.target.value);
  };

  /* ── File selection ── */
  const pickFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (JPG, PNG, WEBP…)');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be under 10 MB.');
      return;
    }
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setImageFile(null);
    setPreview('');
    if (fileRef.current) fileRef.current.value = '';
  };

  /* ── Switch tab ── */
  const switchMode = (mode) => {
    setImageMode(mode);
    clearImage();
    setForm((prev) => ({ ...prev, imageUrl: '' }));
  };

  /* ── Submit ── */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim())        { toast.error('Headline is required.');        return; }
    if (!form.category)            { toast.error('Please select a category.');    return; }
    if (!form.description.trim())  { toast.error('Short description is required.'); return; }
    if (!form.content.trim())      { toast.error('Content is required.');          return; }
    if (imageMode === 'file' && !imageFile) {
      toast.error('Please select an image file to upload.');
      return;
    }
    if (imageMode === 'url' && !form.imageUrl.trim()) {
      toast.error('Please provide a cover image URL.');
      return;
    }

    setLoading(true);
    try {
      let payload;
      if (imageMode === 'file') {
        payload = new FormData();
        payload.append('title',       form.title.trim());
        payload.append('category',    form.category);
        payload.append('description', form.description.trim());
        payload.append('content',     form.content.trim());
        payload.append('image',       imageFile);          // backend field: "image"
      } else {
        payload = {
          title:       form.title.trim(),
          category:    form.category,
          description: form.description.trim(),
          content:     form.content.trim(),
          imageUrl:    form.imageUrl.trim(),
        };
      }

      if (existing) {
        await updateNews(existing._id, payload);
        toast.success('Article updated!');
      } else {
        await createNews(payload);
        toast.success('Article published!');
      }
      onSuccess();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="news-form">
      {/* ── Title ── */}
      <div className="form-group">
        <label className="form-label">Headline</label>
        <input
          name="title"
          className="form-input"
          placeholder="Enter a compelling headline…"
          value={form.title}
          onChange={handleChange}
          maxLength={200}
        />
      </div>

      {/* ── Category ── */}
      <div className="form-group">
        <label className="form-label">Category</label>
        <select
          name="category"
          className="form-input form-select"
          value={form.category}
          onChange={handleChange}
        >
          <option value="" disabled>Select a category…</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* ── Short Description ── */}
      <div className="form-group">
        <label className="form-label">Short Description</label>
        <textarea
          name="description"
          className="form-textarea"
          placeholder="A brief summary for the homepage…"
          value={form.description}
          onChange={handleChange}
          style={{ minHeight: 80 }}
          maxLength={300}
        />
      </div>

      {/* ── Content ── */}
      <div className="form-group">
        <label className="form-label">Full Content</label>
        <textarea
          name="content"
          className="form-textarea"
          placeholder="Write your full article here…"
          value={form.content}
          onChange={handleChange}
          style={{ minHeight: 180 }}
        />
      </div>

      {/* ── Cover Image ── */}
      <div className="form-group">
        <div className="image-field-header">
          <label className="form-label" style={{ margin: 0 }}>
            <ImagePlus size={13} style={{ display:'inline', marginRight:6, verticalAlign:'middle' }} />
            Cover Image
            <span className="form-required-badge">required</span>
          </label>

          {/* Tab toggle */}
          <div className="image-mode-tabs">
            <button
              type="button"
              className={`image-mode-tab${imageMode === 'file' ? ' active' : ''}`}
              onClick={() => switchMode('file')}
            >
              <Upload size={12} /> Upload
            </button>
            <button
              type="button"
              className={`image-mode-tab${imageMode === 'url' ? ' active' : ''}`}
              onClick={() => switchMode('url')}
            >
              <Link2 size={12} /> URL
            </button>
          </div>
        </div>

        {/* ── Upload mode ── */}
        {imageMode === 'file' && (
          preview ? (
            <div className="image-preview-wrap">
              <img src={preview} alt="Cover preview" className="image-preview" />
              <button type="button" className="image-clear-btn" onClick={clearImage}>
                <X size={13} /> Remove
              </button>
            </div>
          ) : (
            <div
              className={`image-dropzone${dragOver ? ' dragover' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); pickFile(e.dataTransfer.files[0]); }}
              onClick={() => fileRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && fileRef.current?.click()}
            >
              <div className="dropzone-icon-wrap">
                <Upload size={26} />
              </div>
              <p className="dropzone-primary">
                Drag & drop your image here, or <span className="dropzone-browse">browse</span>
              </p>
              <p className="dropzone-hint">JPG, PNG, WEBP, GIF — max 10 MB</p>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => pickFile(e.target.files[0])}
              />
            </div>
          )
        )}

        {/* ── URL mode ── */}
        {imageMode === 'url' && (
          <>
            <input
              name="imageUrl"
              className="form-input"
              placeholder="https://example.com/cover-image.jpg"
              value={form.imageUrl}
              onChange={handleUrlChange}
            />
            {preview && (
              <div className="image-preview-wrap">
                <img
                  src={preview}
                  alt="Cover preview"
                  className="image-preview"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Submit ── */}
      <button
        type="submit"
        className="btn btn-primary btn-lg w-full"
        disabled={loading}
      >
        {loading ? (
          <>
            <Loader2 size={16} className="spin-icon" />
            {existing ? 'Updating…' : 'Publishing…'}
          </>
        ) : (
          existing ? 'Update Article' : 'Publish Article'
        )}
      </button>
    </form>
  );
}
