import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import countries from 'i18n-iso-countries';
import esLocale from 'i18n-iso-countries/langs/es.json';
import { authApi, usersApi, uploadApi } from '../services/api'; // <-- IMPORTANTE: Se agregó uploadApi
import AppHeader from '../components/AppHeader';
import { CAREER_OPTIONS } from '../constants/careers';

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
  const [form, setForm] = useState({
    nombre: '',
    carrera: '',
    pais: '',
    bio: '',
    foto_perfil: '',
    foto_portada: '',
    fecha_nacimiento: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false); // <-- NUEVO ESTADO: Controla la carga de imágenes
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const isOwnProfile = !profileId;

  useEffect(() => {
    let mounted = true;
    const forceLogout = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location = '/login';
    };
    const loadProfile = isOwnProfile
        ? authApi.getProfile(localStorage.getItem('token')).then((res) => ({ userData: res, source: 'own' }))
        : usersApi.getById(profileId).then((res) => ({ userData: res.user || res, source: 'public' }));

    if (isOwnProfile && !localStorage.getItem('token')) {
      navigate('/login');
      return;
    }

    loadProfile
        .then(({ userData, source }) => {
          if (!mounted) return null;
          const normalizedUser = userData?.user || userData;
          setUser(normalizedUser);

          // SOLUCIÓN: Limpiar la fecha para el input type="date"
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

          if (source === 'own') {
            return Promise.all([
              usersApi.getPublications(userId),
              usersApi.getReviews(userId),
              usersApi.getActivity(userId),
            ]);
          }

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

    return () => {
      mounted = false;
    };
  }, [navigate, isOwnProfile, profileId]);

  const formatDate = (value) => {
    if (!value) return 'No registrado';
    const date = new Date(value);
    // SOLUCIÓN: Usar timeZone: 'UTC' evita que el navegador descuente horas y cambie de día
    return date.toLocaleDateString('es-CL', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
  };

  const handleSave = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    setSaving(true);
    setError(null);

    try {
      const res = await authApi.updateProfile(form, token);
      setUser(res.user);

      // SOLUCIÓN: Limpiar la fecha tras guardar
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

  // <-- NUEVO: Función para subir la imagen al servidor y guardar la URL
  const handleFileUpload = async (event, fieldName) => {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('El archivo supera el límite de 5MB.');
      return;
    }

    try {
      setUploading(true);
      const token = localStorage.getItem('token');
      const res = await uploadApi.uploadImage(file, token);

      // Auto-completamos el campo de texto con la nueva URL de nuestro servidor
      setForm(current => ({ ...current, [fieldName]: res.url }));
      alert('Imagen subida y procesada correctamente.');
    } catch (err) {
      alert(err.message || 'Error al subir la imagen');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
        <div className="min-h-screen bg-white flex items-center justify-center text-gray-700">Cargando perfil...</div>
    );
  }

  if (error) {
    return (
        <div className="min-h-screen bg-white flex items-center justify-center text-red-600">{error}</div>
    );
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

  return (
      <div className="min-h-screen bg-white font-sans text-gray-800">
        <AppHeader showSearch={true} current="profile" />

        <div
            className="h-56 w-full relative overflow-hidden shadow-inner bg-[#4d779a]"
            style={coverImage ? { backgroundImage: `url(${coverImage})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
        >
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-transparent"></div>
        </div>

        <main className="max-w-7xl mx-auto px-8 flex justify-between bg-white relative">
          <div className="w-[28%] pr-8 border-r border-gray-200 pb-20 flex flex-col items-center text-center">
            <div className="w-40 h-40 bg-[#355872] text-white rounded-full flex items-center justify-center text-5xl font-bold border-[6px] border-white shadow-xl mb-6 self-center relative -mt-20 z-10 overflow-hidden">
              {profileImage ? (
                  <img src={profileImage} alt="Foto de perfil" className="w-full h-full object-cover" />
              ) : (
                  user?.nombre?.slice(0, 2).toUpperCase() || 'NA'
              )}
            </div>

            <h2 className="text-3xl font-bold text-[#355872] mb-2">{user?.nombre || 'Nombre Apellido'}</h2>

            <div className="flex items-center justify-center gap-2 text-gray-500 text-sm mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L22 8m-2 11H4a2 2 0 01-2-2V7a2 2 0 012-2h16a2 2 0 012 2v10a2 2 0 01-2 2z" />
              </svg>
              <span>{user?.email || 'mail@uninexo.edu'}</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-gray-500 text-sm mb-6">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${user?.emailVerified ? 'bg-[#d1fae5] text-[#166534]' : 'bg-[#fee2e2] text-[#991b1b]'}`}>
              {user?.emailVerified ? 'Email verificado' : 'Email no verificado'}
            </span>
            </div>

            <p className="text-gray-500 text-sm leading-relaxed mb-6 text-center max-w-[260px]">
              {user?.carrera ? `Estudiante de ${user.carrera}` : 'Bienvenido a tu perfil en Uninexo.'}
            </p>

            <div className="space-y-4 mb-8 w-full flex justify-center">
              {isOwnProfile ? (
                  <button
                      onClick={() => setEditOpen(true)}
                      className="w-full bg-[#82aecd] hover:bg-[#6b9ab8] text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    Editar perfil
                  </button>
              ) : null}
            </div>

            <div className="w-full space-y-4 pt-6 border-t border-gray-200 text-left">
              <div className="rounded-2xl border border-gray-200 p-4 bg-white shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8ab6d6] mb-2">Bio</p>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {user?.bio || 'Sin bio registrada.'}
                </p>
              </div>
              <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-[#f6fbff] to-white">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8ab6d6]">Datos del perfil</p>
                </div>
                <div className="p-4 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#eaf3f8] text-[#355872] flex items-center justify-center shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21c4.97 0 9-4.03 9-9s-4.03-9-9-9-9 4.03-9 9 4.03 9 9 9Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18M12 3c2.5 2.5 4 5.7 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.7-4-9s1.5-6.5 4-9Z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-bold text-[#355872] mb-0.5">País</p>
                      <p className="text-gray-600">{user?.pais || 'No definido'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#eaf3f8] text-[#355872] flex items-center justify-center shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 2.5v3M16 2.5v3M4.5 9.5h15" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5.5 5.5h13A2 2 0 0120.5 7.5v11a2 2 0 01-2 2h-13a2 2 0 01-2-2v-11a2 2 0 012-2Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 13h8M8 17h5" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-bold text-[#355872] mb-0.5">Fecha de nacimiento</p>
                      <p className="text-gray-600">{formatDate(user?.fecha_nacimiento)}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#eaf3f8] text-[#355872] flex items-center justify-center shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 20h16" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 20V9l6-4 6 4v11" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 20v-6h6v6" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-bold text-[#355872] mb-0.5">Institución</p>
                      <p className="text-gray-600">{user?.institucion?.nombre || 'Sin institución'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#eaf3f8] text-[#355872] flex items-center justify-center shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 19.5V6.5A1.5 1.5 0 015.5 5h13A1.5 1.5 0 0120 6.5v13A1.5 1.5 0 0118.5 21h-13A1.5 1.5 0 014 19.5Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7.5h8M8 11h8M8 14.5h5" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-bold text-[#355872] mb-0.5">Carrera</p>
                      <p className="text-gray-600">{user?.carrera || 'Sin carrera registrada'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="w-[52%] px-10 pt-10 border-r border-gray-200 pb-20">
            <h3 className="text-2xl font-bold text-[#355872] mb-10">Actividad reciente</h3>
            <div className="space-y-5">
              <div className="rounded-2xl border border-gray-200 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8ab6d6] mb-2">Última publicación</p>
                {lastPublicationItem ? (
                    <Link to={lastPublicationPath} className="block">
                      <p className="font-semibold text-[#355872] hover:underline">{lastPublicationItem.titulo}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {lastPublication?.fecha_publicacion ? `Publicada el ${formatDate(lastPublication.fecha_publicacion)}` : 'Publicación reciente'}
                      </p>
                    </Link>
                ) : (
                    <p className="text-gray-500 text-sm">Aún no hay publicaciones registradas.</p>
                )}
              </div>
              <div className="rounded-2xl border border-gray-200 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8ab6d6] mb-2">Última reseña recibida</p>
                {lastReview ? (
                    <div className="space-y-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#355872] text-white flex items-center justify-center overflow-hidden shrink-0">
                          {reviewAuthorImage ? (
                              <img src={reviewAuthorImage} alt={lastReview?.evaluador?.nombre || 'Reseña'} className="w-full h-full object-cover" />
                          ) : (
                              <span className="text-xs font-bold">{reviewAuthorInitials}</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-[#355872]">{lastReview.evaluador?.nombre || 'Estudiante'}</p>
                          <p className="text-sm text-gray-500">{lastReview.evaluador?.carrera || 'Sin carrera'}</p>
                          <div className="text-[#f5b301] text-sm mt-1">
                            {'★'.repeat(lastReview.estrellas)}{'☆'.repeat(5 - lastReview.estrellas)}
                          </div>
                        </div>
                      </div>
                      {lastReviewPublication ? (
                          <Link to={lastReviewPublicationPath} className="block rounded-xl border border-gray-200 p-3 bg-white hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                                <img
                                    src={lastReviewPublication?.imagen || lastReview?.publicacion?.imagenes?.[0]?.url_imagen || 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?q=80&w=1000&auto=format&fit=crop'}
                                    alt={lastReviewPublication.titulo}
                                    className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-[#355872] truncate">{lastReviewPublication.titulo}</p>
                                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{lastReview.comentario || 'Sin comentario adicional.'}</p>
                              </div>
                            </div>
                          </Link>
                      ) : (
                          <p className="text-sm text-gray-500">{lastReview.comentario || 'Sin comentario adicional.'}</p>
                      )}
                    </div>
                ) : (
                    <p className="text-gray-500 text-sm">Aún no hay reseñas registradas.</p>
                )}
              </div>
            </div>
          </div>

          <div className="w-[20%] pl-8 pt-10 pb-20 space-y-6">
            <div className="bg-[#fcfdfa] border border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center text-center shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-[#355872] mb-3" viewBox="0 0 20 20" fill="currentColor">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <p className="text-[40px] leading-none font-bold text-[#355872]">{user?.rating_avg ?? 'N/A'}</p>
              <p className="text-sm font-semibold text-gray-500 mt-2">Rating promedio</p>
            </div>

            <div className="bg-[#fcfdfa] border border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center text-center shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-[#355872] mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <p className="text-[40px] leading-none font-bold text-[#355872]">{publicationsCount}</p>
              <p className="text-sm font-semibold text-gray-500 mt-2 leading-tight">Publicaciones totales</p>
            </div>

            <div className="bg-[#fcfdfa] border border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center text-center shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-[#355872] mb-3" viewBox="0 0 20 20" fill="currentColor">
                <path d="M18 10c0 3.866-3.582 7-8 7a8.96 8.96 0 01-3.583-.72L2 17l1.5-3.2A6.968 6.968 0 013 10c0-3.866 3.582-7 8-7s8 3.134 8 7z" />
              </svg>
              <p className="text-[40px] leading-none font-bold text-[#355872]">{reviewsCount}</p>
              <p className="text-sm font-semibold text-gray-500 mt-2 leading-tight">Reseñas recibidas</p>
            </div>
          </div>
        </main>

        {editOpen && isOwnProfile && (
            <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4 py-8">
              <div className="w-full max-w-2xl rounded-3xl bg-white shadow-2xl border border-gray-200 overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                  <h3 className="text-xl font-bold text-[#355872]">Editar perfil</h3>
                  <button
                      type="button"
                      onClick={() => setEditOpen(false)}
                      className="h-10 w-10 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100"
                      aria-label="Cerrar"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <form
                    className="grid grid-cols-1 md:grid-cols-2 gap-4 px-6 py-6 text-left"
                    onSubmit={(event) => {
                      event.preventDefault();
                      handleSave();
                    }}
                >
                  <label className="block md:col-span-2">
                    <span className="text-sm font-bold text-[#355872]">Bio</span>
                    <textarea
                        value={form.bio}
                        onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))}
                        rows={4}
                        className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#7AAACE]"
                        placeholder="Escribe una breve presentación"
                    />
                  </label>

                  {/* <-- AQUÍ EMPIEZAN LOS CAMBIOS DE LA FOTO DE PERFIL --> */}
                  <label className="block">
                    <span className="text-sm font-bold text-[#355872]">Foto perfil</span>

                    {/* Opción 1: Subir Archivo desde la PC */}
                    <input
                        type="file"
                        accept="image/jpeg, image/png, image/webp"
                        onChange={(e) => handleFileUpload(e, 'foto_perfil')}
                        disabled={uploading || saving}
                        className="mt-2 w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-[#eaf3f8] file:text-[#355872] hover:file:bg-[#d9e8f0]"
                    />

                    <div className="text-xs text-gray-400 mt-3 mb-1 font-medium">O ingresa una URL manualmente:</div>

                    {/* Opción 2: URL manual */}
                    <input
                        type="text"
                        value={form.foto_perfil}
                        onChange={(event) => setForm((current) => ({ ...current, foto_perfil: event.target.value }))}
                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#7AAACE]"
                        placeholder="URL de foto de perfil"
                        disabled={uploading || saving}
                    />
                  </label>

                  {/* <-- AQUÍ EMPIEZAN LOS CAMBIOS DE LA FOTO DE PORTADA --> */}
                  <label className="block">
                    <span className="text-sm font-bold text-[#355872]">Foto portada</span>

                    {/* Opción 1: Subir Archivo desde la PC */}
                    <input
                        type="file"
                        accept="image/jpeg, image/png, image/webp"
                        onChange={(e) => handleFileUpload(e, 'foto_portada')}
                        disabled={uploading || saving}
                        className="mt-2 w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-[#eaf3f8] file:text-[#355872] hover:file:bg-[#d9e8f0]"
                    />

                    <div className="text-xs text-gray-400 mt-3 mb-1 font-medium">O ingresa una URL manualmente:</div>

                    {/* Opción 2: URL manual */}
                    <input
                        type="text"
                        value={form.foto_portada}
                        onChange={(event) => setForm((current) => ({ ...current, foto_portada: event.target.value }))}
                        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#7AAACE]"
                        placeholder="URL de portada"
                        disabled={uploading || saving}
                    />
                  </label>

                  <label className="block">
                    <span className="text-sm font-bold text-[#355872]">Carrera</span>
                    <select
                        value={form.carrera}
                        onChange={(event) => setForm((current) => ({ ...current, carrera: event.target.value }))}
                        className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#7AAACE]"
                    >
                      <option value="">Selecciona una carrera</option>
                      {CAREER_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-sm font-bold text-[#355872]">País</span>
                    <select
                        value={form.pais}
                        onChange={(event) => setForm((current) => ({ ...current, pais: event.target.value }))}
                        className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#7AAACE]"
                    >
                      <option value="">Selecciona un país</option>
                      {COUNTRY_OPTIONS.map((country) => (
                          <option key={country} value={country}>
                            {country}
                          </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-sm font-bold text-[#355872]">Fecha de nacimiento</span>
                    <input
                        type="date"
                        value={form.fecha_nacimiento}
                        onChange={(event) => setForm((current) => ({ ...current, fecha_nacimiento: event.target.value }))}
                        className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#7AAACE]"
                    />
                  </label>
                  <div className="md:col-span-2 flex items-center justify-end gap-3 pt-2">
                    <button
                        type="button"
                        onClick={() => setEditOpen(false)}
                        className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50"
                        disabled={saving}
                    >
                      Cerrar
                    </button>
                    <button
                        type="submit"
                        disabled={saving || uploading}
                        className="px-5 py-2.5 rounded-xl bg-[#82aecd] hover:bg-[#6b9ab8] text-white font-semibold disabled:opacity-60"
                    >
                      {saving || uploading ? 'Guardando...' : 'Guardar'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
        )}
      </div>
  );
}