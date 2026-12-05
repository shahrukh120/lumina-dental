import React, { useState, useEffect, useRef } from 'react';
import {
  Plus, Trash2, LogOut, X, Upload, LayoutGrid, Stethoscope, Loader2, Pencil,
  Sparkles, Star, MessagesSquare, ExternalLink, CheckCircle2, AlertCircle, ImagePlus,
} from 'lucide-react';
import API_BASE_URL from '../config';
import { optimizeImage } from '../utils/image';
import { isAdminSessionValid, clearAdminSession, getAdminToken } from '../utils/adminSession';

interface Item {
  _id: string;
  title: string;
  description?: string;
  details?: string;
  category?: string;
  image: string;
}

interface Review {
  _id: string;
  name: string;
  role?: string;
  content: string;
  stars: number;
  createdAt?: string;
}

type Tab = 'services' | 'gallery' | 'reviews';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'services', label: 'Services', icon: Stethoscope },
  { id: 'gallery', label: 'Gallery', icon: LayoutGrid },
  { id: 'reviews', label: 'Reviews', icon: MessagesSquare },
];

// text-base (16px) on inputs stops iOS Safari from zooming in on focus.
const inputCls =
  'w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-50 transition';
const labelCls = 'block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('services');
  const activeTabRef = useRef<Tab>('services');
  const [items, setItems] = useState<Item[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewTotal, setReviewTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [isRewriting, setIsRewriting] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [details, setDetails] = useState('');
  const [category, setCategory] = useState('Clinic');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [currentImage, setCurrentImage] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');

  // Lightweight toast (replaces browser alert() popups)
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const notify = (msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3500);
  };

  // Guard: block the dashboard unless a valid, unexpired admin token is
  // present. Expired/missing sessions go to the /admin login page.
  useEffect(() => {
    document.title = 'Admin Console · MaxoDent';
    if (!isAdminSessionValid()) {
      clearAdminSession();
      window.location.replace('/admin');
    }
  }, []);

  // The server rejected our token (expired / secret rotated) → re-login.
  const handleUnauthorized = (res: Response) => {
    if (res.status === 401) {
      clearAdminSession();
      window.location.replace('/admin');
      return true;
    }
    return false;
  };

  const fetchItems = async (tab: Tab = activeTab) => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/${tab}`);
      const data = await res.json();
      if (activeTabRef.current !== tab) return; // user switched tabs meanwhile
      if (tab === 'reviews') {
        setReviews(Array.isArray(data.reviews) ? data.reviews : []);
        setReviewTotal(typeof data.total === 'number' ? data.total : 0);
      } else {
        setItems(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      if (activeTabRef.current === tab) notify('Could not load data. Check your connection and try again.', 'err');
    } finally {
      if (activeTabRef.current === tab) setIsLoading(false);
    }
  };

  // Fetch data whenever the tab changes
  useEffect(() => {
    activeTabRef.current = activeTab;
    setItems([]);
    fetchItems(activeTab);
  }, [activeTab]);

  // Local preview for a newly picked photo
  useEffect(() => {
    if (!imageFile) { setPreviewUrl(''); return; }
    const url = URL.createObjectURL(imageFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDetails('');
    setCategory('Clinic');
    setImageFile(null);
    setCurrentImage('');
    setEditingId(null);
  };

  const openAdd = () => {
    resetForm();
    setIsAdding(true);
  };

  const openEdit = (item: Item) => {
    setEditingId(item._id);
    setTitle(item.title || '');
    setDescription(item.description || '');
    setDetails(item.details || '');
    setCategory(item.category || 'Clinic');
    setImageFile(null);
    setCurrentImage(item.image || '');
    setIsAdding(true);
  };

  const closeModal = () => {
    if (isUploading) return;
    setIsAdding(false);
    resetForm();
  };

  // Lock page scroll + close on Escape while the form sheet is open
  useEffect(() => {
    if (!isAdding) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeModal(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isAdding, isUploading]);

  // Ask the AI to rewrite the "Learn More" details (seeded from the
  // short description when details are empty).
  const handleRewrite = async () => {
    const seed = (details.trim() || description.trim());
    if (!seed) {
      notify('Write a few words first, then let AI polish them.', 'err');
      return;
    }
    setIsRewriting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/ai/rewrite`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAdminToken()}`,
        },
        body: JSON.stringify({ title, text: seed }),
      });
      if (handleUnauthorized(res)) return;
      const data = await res.json();
      if (res.ok && data.text) {
        setDetails(data.text);
        notify('AI suggestion added — review it before saving.');
      } else {
        notify(data.error || 'AI rewrite failed. Please try again.', 'err');
      }
    } catch (error) {
      console.error('AI rewrite error:', error);
      notify('Could not reach the AI service.', 'err');
    } finally {
      setIsRewriting(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);

    const endpoint = activeTab === 'services' ? 'services' : 'gallery';
    const isEditing = Boolean(editingId);

    const formData = new FormData();
    formData.append('title', title);
    if (activeTab === 'services') {
      formData.append('description', description);
      formData.append('details', details);
    }
    if (activeTab === 'gallery') formData.append('category', category);
    if (imageFile) formData.append('image', imageFile);

    try {
      const url = isEditing
        ? `${API_BASE_URL}/api/${endpoint}/${editingId}`
        : `${API_BASE_URL}/api/${endpoint}`;

      const res = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Authorization': `Bearer ${getAdminToken()}` },
        body: formData,
      });
      if (handleUnauthorized(res)) return;

      if (res.ok) {
        setIsAdding(false);
        resetForm();
        notify(isEditing ? 'Changes saved' : `${endpoint === 'services' ? 'Service' : 'Photo'} added`);
        fetchItems();
      } else {
        notify('Failed to save. Please try again.', 'err');
      }
    } catch (error) {
      console.error('Error saving item:', error);
      notify('Error connecting to server.', 'err');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const label = activeTab === 'reviews' ? 'review' : activeTab === 'services' ? 'service' : 'photo';
    if (!window.confirm(`Delete this ${label}? This can't be undone.`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`${API_BASE_URL}/api/${activeTab}/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${getAdminToken()}` },
      });
      if (handleUnauthorized(res)) return;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      notify(`${label[0].toUpperCase()}${label.slice(1)} deleted`);
      fetchItems();
    } catch (error) {
      console.error('Delete error:', error);
      notify(`Could not delete the ${label}. Please try again.`, 'err');
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = () => {
    clearAdminSession();
    window.location.href = '/';
  };

  // ---- Derived UI values ----
  const noun = activeTab === 'services' ? 'Service' : 'Photo';
  const listEmpty = activeTab === 'reviews' ? reviews.length === 0 : items.length === 0;
  const showSkeleton = isLoading && listEmpty;
  const missingDetails = items.filter((i) => !i.details?.trim()).length;
  const heading = { services: 'Services', gallery: 'Gallery', reviews: 'Patient Reviews' }[activeTab];
  const subtitle = showSkeleton
    ? 'Loading…'
    : activeTab === 'services'
      ? `${items.length} service${items.length === 1 ? '' : 's'}${missingDetails ? ` · ${missingDetails} missing Learn More` : ''}`
      : activeTab === 'gallery'
        ? `${items.length} photo${items.length === 1 ? '' : 's'}`
        : `${reviewTotal} submitted all-time · newest ${reviews.length} shown on website`;
  const shownImage = previewUrl || (currentImage ? optimizeImage(currentImage, 400) : '');

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ===== Sticky top bar ===== */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14 sm:h-16 gap-3">
            <a href="/" className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-linear-to-br from-indigo-900 to-indigo-600 flex items-center justify-center shrink-0 shadow-sm">
                <span className="serif text-white text-lg leading-none -mt-0.5">M</span>
              </span>
              <span className="leading-tight min-w-0">
                <span className="block font-semibold text-slate-900 text-[0.95rem]">Admin Console</span>
                <span className="block text-[11px] text-slate-500 truncate">MaxoDent Dental Care Clinic</span>
              </span>
            </a>
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                title="View website"
                className="inline-flex items-center gap-2 h-10 px-3 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <ExternalLink size={18} /><span className="hidden sm:inline">View site</span>
              </a>
              <button
                onClick={handleLogout}
                title="Log out"
                className="inline-flex items-center gap-2 h-10 px-3 rounded-xl text-sm font-semibold text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors"
              >
                <LogOut size={18} /><span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>

          {/* Tabs — equal thirds on phones so all three always fit */}
          <nav className="grid grid-cols-3 sm:flex sm:w-fit gap-1 pb-3" aria-label="Admin sections">
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-center gap-1.5 sm:gap-2 h-10 sm:px-5 rounded-xl text-sm font-semibold transition-all ${
                    active ? 'bg-indigo-700 text-white shadow-sm' : 'text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  <Icon size={16} /> {label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 pb-28 sm:pb-12">
        {/* Section toolbar */}
        <div className="flex items-end justify-between gap-4 mb-4 sm:mb-6">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{heading}</h1>
            <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
          </div>
          {activeTab !== 'reviews' && (
            <button
              onClick={openAdd}
              className="hidden sm:inline-flex items-center gap-2 bg-indigo-700 text-white px-5 h-11 rounded-xl font-semibold hover:bg-indigo-800 transition-colors shadow-sm shrink-0"
            >
              <Plus size={18} /> Add {noun}
            </button>
          )}
        </div>

        {/* Loading skeleton (backend on Render's free tier can take ~a minute to wake) */}
        {showSkeleton && (
          <>
            <div className="grid gap-3 md:gap-6 md:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200/70 overflow-hidden flex md:flex-col animate-pulse">
                  <div className="w-28 h-28 sm:w-36 md:w-full md:h-48 bg-slate-200 shrink-0" />
                  <div className="flex-1 p-4 space-y-2.5">
                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                    <div className="h-3 bg-slate-100 rounded w-full" />
                    <div className="h-3 bg-slate-100 rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-center text-xs text-slate-400 mt-5">
              If the server was asleep, the first load can take up to a minute.
            </p>
          </>
        )}

        {/* ===== Reviews ===== */}
        {activeTab === 'reviews' && !showSkeleton && (
          <>
            {reviews.length === 0 ? (
              <div className="text-center py-16 px-6 text-slate-400 bg-white rounded-2xl border border-dashed border-slate-300">
                No reviews yet. They'll appear here once patients submit them on the website.
              </div>
            ) : (
              <>
                <div className="grid gap-3 md:gap-6 md:grid-cols-2">
                  {reviews.map((review) => (
                    <article key={review._id} className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200/70">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex gap-0.5 pt-1">
                          {[...Array(Math.min(5, Math.max(1, review.stars || 5)))].map((_, i) => (
                            <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                        <button
                          onClick={() => handleDelete(review._id)}
                          disabled={deletingId === review._id}
                          className="inline-flex items-center gap-1.5 h-9 px-3 -mr-1 -mt-1 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors disabled:opacity-60 shrink-0"
                          title="Delete review"
                        >
                          {deletingId === review._id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                          Delete
                        </button>
                      </div>
                      <p className="text-slate-700 text-[0.95rem] leading-relaxed mb-4">"{review.content}"</p>
                      <div className="flex items-end justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="font-semibold text-slate-900 truncate">{review.name}</h4>
                          {review.role && <p className="text-xs text-slate-400 uppercase tracking-wider mt-0.5 truncate">{review.role}</p>}
                        </div>
                        {review.createdAt && (
                          <span className="text-xs text-slate-400 shrink-0">
                            {new Date(review.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
                <p className="text-xs text-slate-400 mt-5 text-center">Deleting a review does not change the all-time count.</p>
              </>
            )}
          </>
        )}

        {/* ===== Services / Gallery ===== */}
        {activeTab !== 'reviews' && !showSkeleton && (
          items.length === 0 ? (
            <div className="text-center py-16 px-6 bg-white rounded-2xl border border-dashed border-slate-300">
              <ImagePlus size={32} className="mx-auto text-slate-300 mb-3" />
              <p className="text-slate-500 mb-4">No {activeTab === 'services' ? 'services' : 'photos'} yet.</p>
              <button onClick={openAdd} className="inline-flex items-center gap-2 bg-indigo-700 text-white px-5 h-11 rounded-xl font-semibold hover:bg-indigo-800 transition-colors">
                <Plus size={18} /> Add the first {noun.toLowerCase()}
              </button>
            </div>
          ) : (
            <div className="grid gap-3 md:gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <article
                  key={item._id}
                  className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden flex md:flex-col"
                >
                  {/* Thumbnail: left column on phones, top banner on desktop */}
                  <div className="relative w-28 sm:w-36 md:w-full min-h-28 md:h-48 shrink-0 bg-slate-100">
                    <img
                      src={optimizeImage(item.image, 600)}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    {item.category && (
                      <span className="hidden md:inline-block absolute bottom-3 left-3 bg-black/60 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg uppercase tracking-wider">
                        {item.category}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 p-3.5 sm:p-4 md:p-5 flex flex-col">
                    {item.category && (
                      <span className="md:hidden text-[10px] font-semibold uppercase tracking-wider text-gold-600 mb-0.5">
                        {item.category}
                      </span>
                    )}
                    <h3 className="font-semibold text-slate-900 leading-snug line-clamp-2 capitalize">{item.title}</h3>
                    {item.description && (
                      <p className="text-slate-500 text-[13px] sm:text-sm line-clamp-2 mt-1">{item.description}</p>
                    )}
                    {activeTab === 'services' && (
                      <span
                        className={`self-start inline-flex items-center gap-1 text-[11px] font-semibold mt-2 px-2 py-0.5 rounded-full ${
                          item.details?.trim() ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {item.details?.trim() ? '✓ Learn More added' : '! No Learn More yet'}
                      </span>
                    )}

                    {/* Actions — always visible (no hover needed on touch screens) */}
                    <div className="mt-auto pt-3 flex gap-2">
                      {activeTab === 'services' && (
                        <button
                          onClick={() => openEdit(item)}
                          className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 hover:border-indigo-200 transition-colors"
                        >
                          <Pencil size={15} /> Edit
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(item._id)}
                        disabled={deletingId === item._id}
                        className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 text-sm font-semibold text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors disabled:opacity-60"
                      >
                        {deletingId === item._id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )
        )}
      </main>

      {/* Floating "Add" button on phones — thumb-reachable */}
      {activeTab !== 'reviews' && !isAdding && (
        <button
          onClick={openAdd}
          className="sm:hidden fixed right-4 bottom-5 z-30 inline-flex items-center gap-2 h-14 pl-5 pr-6 rounded-full bg-indigo-700 text-white font-semibold shadow-[0_12px_30px_-8px_rgba(27,48,120,0.6)] active:scale-95 transition"
          style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
        >
          <Plus size={20} /> Add {noun}
        </button>
      )}

      {/* ===== Add / Edit sheet (bottom sheet on phones, dialog on desktop) ===== */}
      {isAdding && (
        <div
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6 bg-slate-950/60 backdrop-blur-sm"
          onMouseDown={(e) => { if (e.target === e.currentTarget) closeModal(); }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="item-form-title"
            className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[92dvh]"
          >
            <div className="sm:hidden pt-2.5 flex justify-center" aria-hidden="true">
              <span className="w-10 h-1 rounded-full bg-slate-300" />
            </div>
            <div className="flex items-center justify-between px-5 sm:px-7 pt-2 sm:pt-6 pb-3 border-b border-slate-100">
              <h2 id="item-form-title" className="text-lg sm:text-xl font-bold text-slate-900">
                {editingId ? 'Edit' : 'Add'} {noun}
              </h2>
              <button
                type="button"
                disabled={isUploading}
                onClick={closeModal}
                aria-label="Close"
                className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
              >
                <X size={22} />
              </button>
            </div>

            <form
              id="item-form"
              onSubmit={handleAdd}
              data-lenis-prevent
              className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-7 py-5 space-y-5"
            >
              {/* Photo picker with preview */}
              <div>
                <span className={labelCls}>
                  Photo{' '}
                  {editingId && <span className="normal-case tracking-normal font-normal text-slate-400">(optional — keeps current)</span>}
                </span>
                <label className="relative flex items-center gap-4 p-3 rounded-2xl border-2 border-dashed border-slate-200 hover:border-indigo-300 bg-slate-50 cursor-pointer transition-colors">
                  <span className="w-20 h-20 rounded-xl overflow-hidden bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    {shownImage
                      ? <img src={shownImage} alt="" className="w-full h-full object-cover" />
                      : <Upload size={22} className="text-slate-400" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-indigo-700">{shownImage ? 'Change photo' : 'Choose a photo'}</span>
                    <span className="block text-xs text-slate-500 truncate">{imageFile ? imageFile.name : 'JPG, PNG or WebP'}</span>
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    required={!editingId}
                    disabled={isUploading}
                    onChange={(e) => e.target.files?.[0] && setImageFile(e.target.files[0])}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </label>
              </div>

              <div>
                <label htmlFor="f-title" className={labelCls}>Title</label>
                <input
                  id="f-title"
                  required
                  disabled={isUploading}
                  placeholder={activeTab === 'services' ? 'e.g. Dental Implants' : 'e.g. Our treatment room'}
                  className={inputCls}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              {activeTab === 'services' ? (
                <>
                  <div>
                    <label htmlFor="f-desc" className={labelCls}>Short description <span className="normal-case tracking-normal font-normal text-slate-400">(shown on the card)</span></label>
                    <textarea
                      id="f-desc"
                      required
                      disabled={isUploading}
                      rows={3}
                      placeholder="One or two lines about this treatment…"
                      className={inputCls}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>

                  {/* Learn More (details) + AI rewrite */}
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-1.5">
                      <label htmlFor="f-details" className={`${labelCls} mb-0`}>Learn More details</label>
                      <button
                        type="button"
                        onClick={handleRewrite}
                        disabled={isUploading || isRewriting}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 h-8 rounded-full transition-colors disabled:opacity-50 shrink-0"
                      >
                        {isRewriting ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                        {isRewriting ? 'Improving…' : 'Improve with AI'}
                      </button>
                    </div>
                    <textarea
                      id="f-details"
                      disabled={isUploading || isRewriting}
                      rows={6}
                      placeholder="Full details shown in the Learn More popup. Write a few lines, then tap 'Improve with AI' to polish it."
                      className={inputCls}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label htmlFor="f-cat" className={labelCls}>Category</label>
                  <select
                    id="f-cat"
                    disabled={isUploading}
                    className={inputCls}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="Clinic">Clinic Environment</option>
                    <option value="Patients">Happy Patients</option>
                    <option value="Treatments">Treatments</option>
                    <option value="Working">Doctors Working</option>
                    <option value="Technology">Technology</option>
                  </select>
                </div>
              )}
            </form>

            {/* Pinned action bar */}
            <div
              className="px-5 sm:px-7 pt-3 border-t border-slate-100"
              style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
            >
              <button
                type="submit"
                form="item-form"
                disabled={isUploading || isRewriting}
                className="w-full h-12 inline-flex items-center justify-center gap-2 bg-indigo-700 text-white font-semibold rounded-xl hover:bg-indigo-800 transition-colors disabled:opacity-70"
              >
                {isUploading ? (
                  <><Loader2 className="animate-spin" size={18} /> {editingId ? 'Saving changes…' : 'Uploading…'}</>
                ) : (
                  editingId ? 'Save Changes' : `Add ${noun}`
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 -translate-x-1/2 bottom-24 sm:bottom-8 z-[110] w-[calc(100%-2rem)] max-w-sm flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-sm font-medium ${
            toast.type === 'ok' ? 'bg-slate-900 text-white' : 'bg-red-600 text-white'
          }`}
        >
          {toast.type === 'ok' ? <CheckCircle2 size={18} className="text-green-400 shrink-0" /> : <AlertCircle size={18} className="shrink-0" />}
          <span>{toast.msg}</span>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
