import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import countries from 'i18n-iso-countries';
import esLocale from 'i18n-iso-countries/langs/es.json';
import { authApi, usersApi, uploadApi } from '../../services/api';
import AppHeader from '../../components/AppHeader';
import { CAREER_OPTIONS } from '../../constants/careers';
import './Profile.css';

countries.registerLocale(esLocale);
const COUNTRY_OPTIONS = Object.values(countries.getNames('es'));

export default function Profile() {
  const { id: profileId } = useParams();
  const [user, setUser] = useState(null);
  const [publicationsCount, setPublicationsCount] = useState(0);
  const [reviewsCount, setReviewsCount] = useState(0);
  const [lastPublication, setLastPublication] = useState(null);
  const [lastReview, setLastReview] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({ nombre: '', carrera: '', pais: '', bio: '', foto_perfil: '', foto_portada: '', fecha_nacimiento: '',});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [modalClosing, setModalClosing] = useState(false);
  const [fileNames, setFileNames] = useState({ foto_perfil: '', foto_portada: '' });
  const [uploadError, setUploadError] = useState(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const BIO_MAX_LENGTH = 160;
  const [confirmOpen, setConfirmOpen] = useState(false);

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  })();
  const isOwnProfile = !profileId || profileId === String(storedUser?.id);

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    const forceLogout = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location = '/login';
    };

    if (isOwnProfile && !localStorage.getItem('token')) {
      navigate('/login');
      return;
    }

    const loadProfile = isOwnProfile
        ? authApi.getProfile(localStorage.getItem('token')).then((res) => ({ userData: res, source: 'own' }))
        : usersApi.getById(profileId).then((res) => ({ userData: res.user || res, source: 'public' }));

    loadProfile
        .then(({ userData }) => {
          if (!mounted) return null;
          const normalizedUser = userData?.user || userData;
          setUser(normalizedUser);

          const rawDate = normalizedUser?.fecha_nacimiento || '';
          const safeDate = rawDate ? String(rawDate).substring(0, 10) : '';

          setForm({
            nombre: normalizedUser?.nombre || '',
            carrera: normalizedUser?.carrera || '',
            pais: normalizedUser?.pais || '',
            bio: normalizedUser?.bio || '',
            foto_perfil: normalizedUser?.foto_perfil || '',
            foto_portada: normalizedUser?.foto_portada || '',
            fecha_nacimiento: safeDate,
          });

          const userId = normalizedUser?.id;
          if (!userId) return null;

          return Promise.all([
            usersApi.getPublications(userId),
            usersApi.getReviews(userId),
            usersApi.getActivity(userId),
          ]);
        })
        .then((results) => {
          if (!mounted || !results) return;
          const [pubRes, reviewsRes, activityRes] = results;
          setPublicationsCount(pubRes?.publications?.length || 0);
          setReviewsCount(reviewsRes?.reviews?.length || 0);
          setLastPublication(activityRes?.lastPublication || null);
          setLastReview(activityRes?.lastReview || null);
        })
        .catch((err) => {
          if (!mounted) return;
          if (err?.status === 403 && err.message === 'User account is not active') {
            forceLogout();
            return;
          }
          setError(err.message || 'Error al cargar perfil');
        })
        .finally(() => {
          if (!mounted) return;
          setLoading(false);
        });

    return () => { mounted = false; };
  }, [navigate, isOwnProfile, profileId]);

  const formatDate = (value) => {
    if (!value) return 'No registrado';
    const date = new Date(value);
    return date.toLocaleDateString('es-CL', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
  };

  const handleFileUpload = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    // Validar tamaño antes de subir (5MB = 5 * 1024 * 1024)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setUploadError('El archivo es demasiado grande. Tamaño máximo: 5 MB.');
      e.target.value = '';
      return;
    }

    setFileNames(prev => ({ ...prev, [field]: file.name }));
    setUploading(true);
    try {
      const token = localStorage.getItem('token');
      const result = await uploadApi.uploadImage(file, token);
      setForm(current => ({ ...current, [field]: result.url }));
    } catch (err) {
      setUploadError(err.message || 'Error al subir imagen');
    } finally {
      setUploading(false);
    }
  };

  const handleCloseModal = () => {
    const hasChanges =
        form.bio !== (user?.bio || '') ||
        form.carrera !== (user?.carrera || '') ||
        form.pais !== (user?.pais || '') ||
        form.foto_perfil !== (user?.foto_perfil || '') ||
        form.foto_portada !== (user?.foto_portada || '') ||
        form.fecha_nacimiento !== (String(user?.fecha_nacimiento || '').substring(0, 10));

    if (hasChanges) {
      setConfirmOpen(true);
      return;
    }

    setModalClosing(true);
    setTimeout(() => { setModalClosing(false); setEditOpen(false); }, 220);
  };

  const handleConfirmDiscard = () => {
    setForm({
      nombre: user?.nombre || '',
      carrera: user?.carrera || '',
      pais: user?.pais || '',
      bio: user?.bio || '',
      foto_perfil: user?.foto_perfil || '',
      foto_portada: user?.foto_portada || '',
      fecha_nacimiento: String(user?.fecha_nacimiento || '').substring(0, 10),
    });
    setFileNames({ foto_perfil: '', foto_portada: '' });
    setUploadError(null);
    setConfirmOpen(false);
    setModalClosing(true);
    setTimeout(() => { setModalClosing(false); setEditOpen(false); }, 220);
  };

  const handleSave = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    setSaving(true);
    setError(null);
    try {
      const res = await authApi.updateProfile(form, token);
      setUser(res.user);

      const rawDate = res.user?.fecha_nacimiento || '';
      const safeDate = rawDate ? String(rawDate).substring(0, 10) : '';

      setForm({
        nombre: res.user?.nombre || '',
        carrera: res.user?.carrera || '',
        pais: res.user?.pais || '',
        bio: res.user?.bio || '',
        foto_perfil: res.user?.foto_perfil || '',
        foto_portada: res.user?.foto_portada || '',
        fecha_nacimiento: safeDate,
      });
      localStorage.setItem('user', JSON.stringify(res.user));
      setEditOpen(false);
    } catch (err) {
      setError(err.message || 'No fue posible guardar el perfil');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
        <div className="profile-status">
          Cargando perfil<span className="loading-dots"><span>.</span><span>.</span><span>.</span></span>
        </div>
    );
  }

  if (error) {
    return <div className="profile-status profile-status--error">{error}</div>;
  }

  const profileImage = form.foto_perfil || user?.foto_perfil;
  const coverImage = form.foto_portada || user?.foto_portada;
  const lastPublicationItem = lastPublication?.servicio || lastPublication?.producto || null;
  const lastPublicationPath = lastPublication?.tipo === 'freelance'
      ? `/services/${lastPublication?.id}`
      : lastPublication ? `/products/${lastPublication?.id}` : null;
  const lastReviewPublication = lastReview?.publicacion?.servicio || lastReview?.publicacion?.producto || null;
  const lastReviewPublicationPath = lastReview?.publicacion?.tipo === 'freelance'
      ? `/services/${lastReview?.publicacion?.id}`
      : lastReview?.publicacion ? `/products/${lastReview?.publicacion?.id}` : null;
  const reviewAuthorInitials = lastReview?.evaluador?.nombre?.slice(0, 2).toUpperCase() || 'NA';
  const reviewAuthorImage = lastReview?.evaluador?.foto_perfil;

  console.log('emailVerified:', user?.emailVerified, typeof user?.emailVerified);

  return (
      <div className="profile-wrapper">
        <AppHeader showSearch={true} current="profile" />

        <div
            className="profile-cover"
            style={coverImage ? { backgroundImage: `url(${coverImage})` } : undefined}
        >
          <div className="profile-cover__pattern"></div>
          <div className="profile-cover__gradient"></div>
        </div>

        <main className="profile-main">
          {/* COLUMNA IZQUIERDA */}
          <div className="profile-sidebar">
            <div
                className="profile-avatar"
                onClick={() => profileImage && setLightboxOpen(true)}
                style={profileImage ? { cursor: 'pointer' } : undefined}
            >
              {profileImage
                  ? <img src={profileImage} alt="Foto de perfil" />
                  : user?.nombre?.slice(0, 2).toUpperCase() || 'NA'
              }
            </div>

            {(() => {
              const nombreCompleto = user?.nombre || 'Nombre Apellido';
              const palabras = nombreCompleto.split(' ');
              const ultimaPalabra = palabras.pop();
              const restoNombre = palabras.join(' ');

              return (
                  <h2 className="profile-name">
                    <span className="profile-name__text">
                      {restoNombre ? `${restoNombre} ` : ''}
                      <span className="profile-name__last-word">
                        {ultimaPalabra}
                        {user?.emailVerified && (
                            <span className="profile-verified-check" title="Email Verificado">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">
                              <path d="M5 13l4 4L19 7" stroke="#7AAACE" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </span>
                        )}
                      </span>
                    </span>
                  </h2>
              );
            })()}

            <div className="profile-meta-row">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L22 8m-2 11H4a2 2 0 01-2-2V7a2 2 0 012-2h16a2 2 0 012 2v10a2 2 0 01-2 2z" />
              </svg>
              <span>{user?.email || 'mail@uninexo.edu'}</span>
            </div>

            <p className="profile-bio-text">{user?.bio || 'Sin bio registrada.'}</p>

            {!user?.emailVerified && (
            <div className="profile-badge-row">
              <span className="profile-badge profile-badge--unverified">
                Email no verificado
              </span>
            </div>
            )}

            <p className="profile-tagline">
              {user?.carrera ? `Estudiante de ${user.carrera}` : 'Bienvenido a tu perfil en Uninexo.'}
            </p>

            {isOwnProfile && (
                <div className="profile-actions">
                  <button onClick={() => setEditOpen(true)} className="profile-edit-btn">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    Editar perfil
                  </button>
                </div>
            )}

            <div className="profile-info">
              <div className="profile-data-card">
                <div className="profile-data-card__body">
                  <div className="profile-data-row">
                    <div className="profile-data-row__icon">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21c4.97 0 9-4.03 9-9s-4.03-9-9-9-9 4.03-9 9 4.03 9 9 9Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18M12 3c2.5 2.5 4 5.7 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.7-4-9s1.5-6.5 4-9Z" />
                      </svg>
                    </div>
                    <div>
                      <p className="profile-data-row__title">País</p>
                      <p className="profile-data-row__value">{user?.pais || 'No definido'}</p>
                    </div>
                  </div>
                  <div className="profile-data-row">
                    <div className="profile-data-row__icon">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 2.5v3M16 2.5v3M4.5 9.5h15" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5.5 5.5h13A2 2 0 0120.5 7.5v11a2 2 0 01-2 2h-13a2 2 0 01-2-2v-11a2 2 0 012-2Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 13h8M8 17h5" />
                      </svg>
                    </div>
                    <div>
                      <p className="profile-data-row__title">Fecha de nacimiento</p>
                      <p className="profile-data-row__value">{formatDate(user?.fecha_nacimiento)}</p>
                    </div>
                  </div>
                  <div className="profile-data-row">
                    <div className="profile-data-row__icon">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 20h16" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 20V9l6-4 6 4v11" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 20v-6h6v6" />
                      </svg>
                    </div>
                    <div>
                      <p className="profile-data-row__title">Institución</p>
                      <p className="profile-data-row__value">{user?.institucion?.nombre || 'Sin institución'}</p>
                    </div>
                  </div>
                  <div className="profile-data-row">
                    <div className="profile-data-row__icon">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 19.5V6.5A1.5 1.5 0 015.5 5h13A1.5 1.5 0 0120 6.5v13A1.5 1.5 0 0118.5 21h-13A1.5 1.5 0 014 19.5Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7.5h8M8 11h8M8 14.5h5" />
                      </svg>
                    </div>
                    <div>
                      <p className="profile-data-row__title">Carrera</p>
                      <p className="profile-data-row__value">{user?.carrera || 'Sin carrera registrada'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* COLUMNA CENTRAL: ACTIVIDAD */}
          <div className="profile-activity">
            <h3 className="profile-activity__title">Actividad reciente</h3>
            <div className="profile-activity__list">
              <div className="profile-activity-block">
                <div className="profile-activity-block__header-row">
                  <p className="profile-activity-card__label">Última publicación</p>
                  <span className="profile-activity-card__connector"></span>
                  {lastPublicationItem && lastPublication?.fecha_publicacion && (
                      <p className="profile-activity-card__date">
                        {formatDate(lastPublication.fecha_publicacion)}
                      </p>
                  )}
                </div>
                {lastPublicationItem ? (
                    <Link to={lastPublicationPath} className="profile-activity-card__link">
                      <div className="profile-activity-card__row">
                        <div className="profile-activity-card__image">
                          <img
                              src={lastPublicationItem?.imagen || lastPublication?.imagenes?.[0]?.url_imagen || 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?q=80&w=1000&auto=format&fit=crop'}
                              alt={lastPublicationItem.titulo}
                          />
                        </div>
                        <div className="profile-activity-card__info">
                          <p className="profile-activity-card__title">{lastPublicationItem.titulo}</p>
                          <p className="profile-activity-card__location">
                            <span className="profile-activity-card__location-prefix">En: </span>
                            {lastPublication?.tipo === 'freelance' ? (
                                <>
                                  <span className="profile-activity-card__location-highlight">Servicios</span>
                                  <span className="profile-activity-card__location-prefix"> de Freelance</span>
                                </>
                            ) : (
                                <span className="profile-activity-card__location-highlight">Marketplace</span>
                            )}
                          </p>
                        </div>
                      </div>
                    </Link>
                ) : (
                    <p className="profile-activity-card__empty">Aún no hay publicaciones registradas.</p>
                )}
              </div>

              <div className="profile-activity-block">
                <div className="profile-activity-block__header-row profile-activity-block__header-row--review">
                  <p className="profile-activity-card__label">Última reseña recibida</p>
                  <span className="profile-activity-card__connector"></span>
                  {lastReview?.fecha_evaluacion && (
                      <p className="profile-activity-card__date">
                        {formatDate(lastReview.fecha_evaluacion)}
                      </p>
                  )}
                </div>
                {lastReview ? (
                    <div className="profile-review">
                      <div className="profile-review__author">
                        <Link to={`/users/${lastReview.evaluador?.id}`} className="profile-review__avatar">
                          {reviewAuthorImage
                              ? <img src={reviewAuthorImage} alt={lastReview?.evaluador?.nombre || 'Reseña'} />
                              : <span>{reviewAuthorInitials}</span>
                          }
                        </Link>
                        <div className="profile-review__info">
                          <Link to={`/users/${lastReview.evaluador?.id}`} className="profile-review__name-link">
                            <p className="profile-review__name">{lastReview.evaluador?.nombre || 'Estudiante'}</p>
                          </Link>
                          <p className="profile-review__career">{lastReview.evaluador?.carrera || 'Sin carrera'}</p>
                          <div className="profile-review__stars">
                            {'★'.repeat(lastReview.estrellas)}{'☆'.repeat(5 - lastReview.estrellas)}
                          </div>
                        </div>
                      </div>
                      {lastReviewPublication ? (
                          <Link to={lastReviewPublicationPath} className="profile-review__publication">
                            <div className="profile-review__publication-row">
                              <div className="profile-review__pub-image">
                                <img
                                    src={lastReviewPublication?.imagen || lastReview?.publicacion?.imagenes?.[0]?.url_imagen || 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?q=80&w=1000&auto=format&fit=crop'}
                                    alt={lastReviewPublication.titulo}
                                />
                              </div>
                              <div className="profile-review__pub-info">
                                <p className="profile-review__pub-title">{lastReviewPublication.titulo}</p>
                                <p className="profile-review__pub-comment">{lastReview.comentario || 'Sin comentario adicional.'}</p>
                              </div>
                            </div>
                          </Link>
                      ) : (
                          <p className="profile-review__comment">{lastReview.comentario || 'Sin comentario adicional.'}</p>
                      )}
                    </div>
                ) : (
                    <p className="profile-activity-card__empty">Aún no hay reseñas registradas.</p>
                )}
              </div>
            </div>
          </div>

          {/* COLUMNA DERECHA: ESTADÍSTICAS */}
          <div className="profile-stats">
            <div className="profile-stat-card">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <p className="profile-stat-card__value">{user?.rating_avg ?? 'N/A'}</p>
              <p className="profile-stat-card__label">Rating promedio</p>
            </div>

            <div className="profile-stat-card">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <p className="profile-stat-card__value">{publicationsCount}</p>
              <p className="profile-stat-card__label">Publicaciones totales</p>
            </div>

            <div className="profile-stat-card">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12 3 7.582 7.03 4 12 4s9 3.582 9 8z" />
              </svg>
              <p className="profile-stat-card__value">{reviewsCount}</p>
              <p className="profile-stat-card__label">Reseñas recibidas</p>
            </div>
          </div>
        </main>

        {/* MODAL EDITAR PERFIL */}
        {editOpen && isOwnProfile && (
            <div
                className={`profile-modal-overlay ${modalClosing ? 'profile-modal-overlay--closing' : ''}`}
                onClick={handleCloseModal}
            >
              <div
                  className={`profile-modal ${modalClosing ? 'profile-modal--closing' : ''}`}
                  onClick={(e) => e.stopPropagation()}
              >
                <div className="profile-modal__header">
                  <h3 className="profile-modal__title">Editar perfil</h3>
                  <button
                      type="button"
                      onClick={handleCloseModal}
                      className="profile-modal__close-btn"
                      aria-label="Cerrar"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <form
                    className="profile-modal__form"
                    onSubmit={(e) => { e.preventDefault(); handleSave(); }}
                >
                  {/* Bio */}
                  <label className="profile-modal__field--full">
                    <span className="profile-modal__field-label">Bio</span>
                    <textarea
                        value={form.bio}
                        onChange={(e) => {
                          if (e.target.value.length <= BIO_MAX_LENGTH) {
                            setForm(c => ({ ...c, bio: e.target.value }));
                          }
                        }}
                        rows={4}
                        maxLength={BIO_MAX_LENGTH}
                        className="profile-modal__textarea"
                        placeholder="Escribe una breve presentación"
                    />
                    <p className={`profile-modal__char-count ${form.bio.length >= BIO_MAX_LENGTH ? 'profile-modal__char-count--max' : ''}`}>
                      {form.bio.length}/{BIO_MAX_LENGTH}
                    </p>
                  </label>

                  {/* Foto perfil */}
                  <div>
                    <span className="profile-modal__field-label">Foto perfil</span>
                    <div className="profile-modal__file-wrapper">
                      <label htmlFor="upload-perfil" className="profile-modal__file-btn">
                        Elegir archivo
                      </label>
                      <span className="profile-modal__file-name">
                        {fileNames.foto_perfil || 'No se ha seleccionado ningún archivo'}
                      </span>
                      <input
                          id="upload-perfil"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => handleFileUpload(e, 'foto_perfil')}
                          disabled={uploading || saving}
                      />
                    </div>
                    {form.foto_perfil && (
                        <img src={form.foto_perfil} alt="preview perfil"
                             style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', marginTop: 8 }} />
                    )}
                  </div>

                  {/* Foto portada */}
                  <div>
                    <span className="profile-modal__field-label">Foto portada</span>
                    <div className="profile-modal__file-wrapper">
                      <label htmlFor="upload-portada" className="profile-modal__file-btn">
                        Elegir archivo
                      </label>
                      <span className="profile-modal__file-name">
              {fileNames.foto_portada || 'No se ha seleccionado ningún archivo'}
            </span>
                      <input
                          id="upload-portada"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => handleFileUpload(e, 'foto_portada')}
                          disabled={uploading || saving}
                      />
                    </div>
                    {form.foto_portada && (
                        <img src={form.foto_portada} alt="preview portada"
                             style={{ width: '100%', height: 48, objectFit: 'cover', borderRadius: 8, marginTop: 8 }} />
                    )}
                  </div>

                  {/* Carrera */}
                  <label>
                    <span className="profile-modal__field-label">Carrera</span>
                    <select
                        value={form.carrera}
                        onChange={(e) => setForm(c => ({ ...c, carrera: e.target.value }))}
                        className="profile-modal__select"
                    >
                      <option value="">Selecciona una carrera</option>
                      {CAREER_OPTIONS.map((option) => (
                          <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </label>

                  {/* País */}
                  <label>
                    <span className="profile-modal__field-label">País</span>
                    <select
                        value={form.pais}
                        onChange={(e) => setForm(c => ({ ...c, pais: e.target.value }))}
                        className="profile-modal__select"
                    >
                      <option value="">Selecciona un país</option>
                      {COUNTRY_OPTIONS.map((country) => (
                          <option key={country} value={country}>{country}</option>
                      ))}
                    </select>
                  </label>

                  {/* Fecha de nacimiento */}
                  <label>
                    <span className="profile-modal__field-label">Fecha de nacimiento</span>
                    <input
                        type="date"
                        value={form.fecha_nacimiento}
                        onChange={(e) => setForm(c => ({ ...c, fecha_nacimiento: e.target.value }))}
                        className="profile-modal__input"
                    />
                  </label>

                  {uploadError && (
                      <div className="profile-modal__field--full">
                        <p className="profile-modal__upload-error">{uploadError}</p>
                      </div>
                  )}

                  {/* Footer */}
                  <div className="profile-modal__footer">
                    <button
                        type="button"
                        onClick={handleCloseModal}
                        className="profile-modal__cancel-btn"
                        disabled={saving || uploading}
                    >
                      Cerrar
                    </button>
                    <button
                        type="submit"
                        className="profile-modal__save-btn"
                        disabled={saving || uploading}
                    >
                      {saving || uploading ? 'Guardando...' : 'Guardar'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
        )}

        {confirmOpen && (
            <div className="profile-confirm-overlay" onClick={() => setConfirmOpen(false)}>
              <div className="profile-confirm" onClick={(e) => e.stopPropagation()}>
                <h3 className="profile-confirm__title">¿Salir sin guardar?</h3>
                <p className="profile-confirm__text">Perderás los cambios que hiciste en tu perfil.</p>
                <div className="profile-confirm__actions">
                  <button className="profile-confirm__cancel" onClick={() => setConfirmOpen(false)}>
                    Seguir editando
                  </button>
                  <button className="profile-confirm__discard" onClick={handleConfirmDiscard}>
                    Salir sin guardar
                  </button>
                </div>
              </div>
            </div>
        )}

        {lightboxOpen && profileImage && (
            <div
                className="profile-lightbox"
                onClick={() => setLightboxOpen(false)}
            >
              <img
                  src={profileImage}
                  alt="Foto de perfil"
                  className="profile-lightbox__img"
                  onClick={(e) => e.stopPropagation()}
              />
            </div>
        )}

      </div>
  );
}