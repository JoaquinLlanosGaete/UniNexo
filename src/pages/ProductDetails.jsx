import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import { productsApi, messagesApi, savedApi, reviewsApi } from '../services/api';

export default function ProductDetail() {
  const [imagenActiva, setImagenActiva] = useState(0);
  const [magnifier, setMagnifier] = useState({ visible: false, x: 0, y: 0 });
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ estrellas: 5, comentario: '' });
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewError, setReviewError] = useState('');
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewEdit, setReviewEdit] = useState(null);
  const [reviewEditForm, setReviewEditForm] = useState({ estrellas: 5, comentario: '' });
  const [reviewEditHover, setReviewEditHover] = useState(null);
  const [reviewEditSaving, setReviewEditSaving] = useState(false);
  const [contactLoading, setContactLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    productsApi.get(id)
        .then((res) => {
          if (!mounted) return;
          setProduct(res.product || res);
        })
        .catch((err) => {
          if (!mounted) return;
          setError(err.message || 'Error al cargar producto');
        })
        .finally(() => {
          if (!mounted) return;
          setLoading(false);
        });

    reviewsApi.list(id)
        .then((res) => {
          if (!mounted) return;
          setReviews(res.reviews || []);
        })
        .catch(() => {
          if (!mounted) return;
          setReviews([]);
        });

    return () => { mounted = false; };
  }, [id]);

  const handleContact = async () => {
    const token = localStorage.getItem('token');
    if (!token) return navigate('/login');
    const publicationId = product?.publicacion?.id || product?.id;
    if (!publicationId) {
      setError('No se pudo resolver la publicación');
      return;
    }

    try {
      setContactLoading(true);
      const contenido = 'Hola, estoy interesado en este producto.';
      const result = await messagesApi.openConversation(publicationId, contenido, token);
      navigate('/messages', {
        state: {
          conversation: result.conversation || null,
          conversationId: result.conversation?.id || result.messages?.[0]?.conversacion_id || null,
        },
      });
    } catch (err) {
      if (err.status === 409) {
        navigate('/messages', {
          state: {
            notice: 'No se encuentra disponible este chat porque se abandonó anteriormente.',
          },
        });
        return;
      }
      alert(err.message || 'Error al enviar mensaje');
    } finally {
      setContactLoading(false);
    }
  };

  const handleSave = async () => {
    const token = localStorage.getItem('token');
    if (!token) return navigate('/login');
    const publicationId = product?.publicacion?.id || product?.id;
    if (!publicationId) {
      setSaveStatus('No se pudo resolver la publicación');
      return;
    }

    try {
      setSaveLoading(true);
      setSaveStatus('');
      await savedApi.save(publicationId, token);
      setSaveStatus('Guardado');
    } catch (err) {
      setSaveStatus(err.message || 'Error al guardar');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleCreateReview = async () => {
    const token = localStorage.getItem('token');
    if (!token) return navigate('/login');

    setReviewSaving(true);
    setReviewError('');

    try {
      const starsToSend = Math.max(1, Math.min(5, Math.round(Number(reviewForm.estrellas))));
      const publicationId = product?.publicacion?.id || product?.id;
      const result = await reviewsApi.create({
        publicacionId: publicationId,
        estrellas: starsToSend,
        comentario: reviewForm.comentario,
      }, token);

      setReviews((current) => [result.review, ...current]);
      setReviewForm({ estrellas: 5, comentario: '' });
    } catch (err) {
      setReviewError(err.message || 'No fue posible crear la reseña');
    } finally {
      setReviewSaving(false);
    }
  };

  const startEditReview = (review) => {
    setReviewEdit(review);
    setReviewEditHover(null);
    setReviewEditForm({
      estrellas: review.estrellas,
      comentario: review.comentario || '',
    });
  };

  const handleUpdateReview = async () => {
    const token = localStorage.getItem('token');
    if (!token || !reviewEdit) return;

    setReviewEditSaving(true);
    setReviewError('');

    try {
      const result = await reviewsApi.update(reviewEdit.id, {
        estrellas: Math.max(1, Math.min(5, Math.round(Number(reviewEditForm.estrellas)))),
        comentario: reviewEditForm.comentario,
      }, token);

      setReviews((current) => current.map((item) => (item.id === reviewEdit.id ? result.review : item)));
      setReviewEdit(null);
      setReviewEditHover(null);
      setReviewEditForm({ estrellas: 5, comentario: '' });
    } catch (err) {
      setReviewError(err.message || 'No fue posible actualizar la reseña');
    } finally {
      setReviewEditSaving(false);
    }
  };

  const handleReviewTextareaKeyDown = (event) => {
    if (event.key !== 'Enter' || event.shiftKey) return;

    event.preventDefault();
    if (reviewEdit) {
      handleUpdateReview();
    } else {
      handleCreateReview();
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-white flex items-center justify-center">Cargando producto...</div>;
  }

  if (error) {
    return <div className="min-h-screen bg-white flex items-center justify-center text-red-600">{error}</div>;
  }

  const author = product?.publicacion?.autor || {};
  const currentUser = typeof window !== 'undefined'
      ? JSON.parse(localStorage.getItem('user') || 'null')
      : null;
  const myReview = reviews.find((review) => review.evaluador_id === currentUser?.id);

  // Extraemos las imágenes verdaderas. Ya no utilizamos arrays predeterminados.
  const productImages = product?.publicacion?.imagenes?.length > 0
      ? product.publicacion.imagenes
      : (product?.imagen ? [{ url_imagen: product.imagen }] : []);

  const activeImage = productImages[imagenActiva]?.url_imagen;

  const isFeatured = product?.es_destacada && (!product?.destacada_hasta || new Date(product.destacada_hasta) > new Date());
  const authorInitials = author.nombre?.slice(0, 2).toUpperCase() || 'NA';
  const reviewRating = hoverRating || Number(reviewForm.estrellas);
  const magnifierSize = 260;
  const magnifierZoom = 2.2;
  const magnifierRadius = magnifierSize / 2;

  const handleStarClick = (event, value) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const clickedHalf = (event.clientX - rect.left) < rect.width / 2;
    setReviewForm((current) => ({ ...current, estrellas: clickedHalf ? value - 0.5 : value }));
  };

  const renderStarButton = (value) => {
    const filled = reviewRating >= value;
    const half = reviewRating >= value - 0.5 && reviewRating < value;

    return (
        <button
            key={value}
            type="button"
            onMouseMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              const hoveredHalf = (event.clientX - rect.left) < rect.width / 2;
              setHoverRating(hoveredHalf ? value - 0.5 : value);
            }}
            onMouseLeave={() => setHoverRating(0)}
            onClick={(event) => handleStarClick(event, value)}
            className="relative w-12 h-12 text-4xl leading-none"
            aria-label={`${value} estrellas`}
        >
          <span className="absolute inset-0 text-gray-300">★</span>
          <span
              className={`absolute inset-0 overflow-hidden ${filled ? 'text-[#f5b301]' : half ? 'text-[#f5b301]' : 'text-transparent'}`}
              style={half ? { clipPath: 'inset(0 50% 0 0)' } : filled ? { clipPath: 'inset(0 0 0 0)' } : undefined}
          >
          ★
        </span>
        </button>
    );
  };

  return (
      <div className="min-h-screen bg-white font-sans text-gray-800">
        <AppHeader showSearch={true} current="marketplace" />

        <div className="w-full bg-[#f4f4f2] border-b border-gray-200">
          <div className="max-w-[1200px] mx-auto px-8 py-10 flex items-center justify-center gap-6">
            <h2 className="text-[42px] font-bold text-[#355872] tracking-tight">Detalle del Producto</h2>
          </div>
        </div>

        <main className="max-w-[1200px] mx-auto px-8 flex items-start gap-10 pt-16 pb-20">
          <div className="w-[65%]">

            {/* LÓGICA CONDICIONAL: SI HAY IMÁGENES SE MUESTRA EL VISOR CON LUPA */}
            {productImages.length > 0 ? (
                <div className="flex gap-4 h-[420px]">
                  {productImages.length > 1 && (
                      <div className="flex flex-col gap-3 w-20 overflow-y-auto no-scrollbar pb-2">
                        {productImages.map((img, idx) => {
                          return (
                              <button
                                  key={idx}
                                  type="button"
                                  onClick={() => setImagenActiva(idx)}
                                  className={`w-full aspect-square rounded-xl overflow-hidden cursor-pointer transition-all border-2 ${imagenActiva === idx ? 'border-[#355872] scale-95 shadow-md' : 'border-transparent hover:opacity-80'}`}>
                                <img src={img.url_imagen} alt={`Miniatura ${idx}`} className="w-full h-full object-cover" />
                              </button>
                          );
                        })}
                      </div>
                  )}
                  <div
                      className="flex-1 bg-slate-100 rounded-3xl overflow-hidden shadow-sm relative cursor-zoom-in"
                      style={{ minHeight: '420px' }}
                      onMouseEnter={() => setMagnifier((current) => ({ ...current, visible: true }))}
                      onMouseLeave={() => setMagnifier((current) => ({ ...current, visible: false }))}
                      onMouseMove={(event) => {
                        const rect = event.currentTarget.getBoundingClientRect();
                        const x = ((event.clientX - rect.left) / rect.width) * 100;
                        const y = ((event.clientY - rect.top) / rect.height) * 100;
                        setMagnifier({ visible: true, x, y });
                      }}
                  >
                    <img
                        src={activeImage}
                        alt="Producto principal"
                        className="w-full h-full object-contain"
                    />
                    {magnifier.visible && (
                        <div
                            className="pointer-events-none absolute rounded-2xl border-2 border-white shadow-[0_8px_30px_rgba(0,0,0,0.18)] overflow-hidden"
                            style={{
                              width: `${magnifierSize}px`,
                              height: `${magnifierSize}px`,
                              left: `clamp(0px, calc(${magnifier.x}% - ${magnifierRadius}px), calc(100% - ${magnifierSize}px))`,
                              top: `clamp(0px, calc(${magnifier.y}% - ${magnifierRadius}px), calc(100% - ${magnifierSize}px))`,
                              backgroundImage: `url(${activeImage})`,
                              backgroundRepeat: 'no-repeat',
                              backgroundSize: `${magnifierZoom * 100}%`,
                              backgroundPosition: `${magnifier.x}% ${magnifier.y}%`,
                            }}
                        />
                    )}
                  </div>
                </div>
            ) : (
                <div className="w-full h-[320px] bg-[#fcfdfa] border border-gray-200 rounded-3xl flex flex-col items-center justify-center text-gray-400 shadow-sm">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-sm font-medium">El autor no ha proporcionado imágenes.</p>
                </div>
            )}

            <div className="mt-10 pr-4">
              {isFeatured && (
                  <div className="mb-4 inline-flex rounded-full bg-[#355872] px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                    Destacado
                  </div>
              )}
              <h3 className="text-2xl font-bold text-[#355872] mb-4 tracking-tight">{product?.titulo || 'Producto'}</h3>
              <p className="text-gray-600 text-[15px] leading-relaxed mb-6">{product?.descripcion || 'No hay descripción disponible.'}</p>

              <div className="grid grid-cols-2 gap-4 mb-10">
                <div className="bg-[#f9fafb] p-5 rounded-3xl border border-gray-100">
                  <p className="text-sm font-semibold text-gray-500 mb-2">Categoría</p>
                  <p className="font-bold text-[#355872]">{product?.categoria || 'Marketplace'}</p>
                </div>
                <div className="bg-[#f9fafb] p-5 rounded-3xl border border-gray-100">
                  <p className="text-sm font-semibold text-gray-500 mb-2">Condición</p>
                  <p className="font-bold text-[#355872]">{product?.estado_articulo || 'Poco uso'}</p>
                </div>
              </div>

              <div className="bg-[#fcfdfa] border border-gray-200 rounded-3xl p-6 shadow-sm">
                <p className="text-sm font-semibold text-gray-500 mb-2">Publicación</p>
                <p className="text-[13px] text-gray-600">{product?.publicacion?.fecha_publicacion ? new Date(product.publicacion.fecha_publicacion).toLocaleDateString('es-CL') : 'Fecha no disponible'}</p>
              </div>

              <div className="mt-8 bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-500">Reseñas</p>
                    <p className="text-xs text-gray-400">{reviews.length} reseña{reviews.length === 1 ? '' : 's'}</p>
                  </div>
                </div>
                {reviews.length === 0 ? (
                    <p className="text-gray-500">Aún no hay reseñas para esta publicación.</p>
                ) : (
                    <div className="space-y-4">
                      {reviews.map((review) => {
                        const reviewAuthor = review.evaluador || {};
                        const reviewAuthorName = reviewAuthor.nombre || 'Usuario';
                        const reviewAuthorCareer = reviewAuthor.carrera || 'Sin carrera';
                        const reviewAuthorImage = reviewAuthor.foto_perfil;
                        const canEditReview = currentUser?.id && review.evaluador_id === currentUser.id;

                        return (
                            <div key={review.id} className="rounded-3xl bg-[#f8fafc] p-4">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-full overflow-hidden bg-white border border-gray-200 flex items-center justify-center text-xs font-bold text-[#355872]">
                                    {reviewAuthorImage ? (
                                        <img src={reviewAuthorImage} alt={reviewAuthorName} className="w-full h-full object-cover" />
                                    ) : (
                                        reviewAuthorName.slice(0, 2).toUpperCase()
                                    )}
                                  </div>
                                  <div>
                                    <p className="font-semibold text-[#355872]">{reviewAuthorName}</p>
                                    <p className="text-xs text-gray-500">{reviewAuthorCareer}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-sm text-[#4b5563]">{review.estrellas} ★</span>
                                  {canEditReview ? (
                                      <button
                                          type="button"
                                          onClick={() => startEditReview(review)}
                                          className="text-xs font-semibold text-[#355872] hover:underline"
                                      >
                                        Editar
                                      </button>
                                  ) : null}
                                </div>
                              </div>
                              <p className="text-sm text-gray-600">{review.comentario || 'Sin comentario adicional.'}</p>
                            </div>
                        );
                      })}
                    </div>
                )}

                {reviewEdit && (
                    <div className="mt-6 rounded-3xl border border-gray-200 bg-[#fcfdfa] p-4">
                      <h4 className="text-sm font-semibold text-[#355872] mb-3">Editar reseña</h4>
                      <div className="space-y-3">
                        <div className="flex items-center gap-1" role="radiogroup" aria-label="Editar calificación">
                          {[1, 2, 3, 4, 5].map((value) => (
                              <button
                                  key={value}
                                  type="button"
                                  onMouseMove={(event) => {
                                    const rect = event.currentTarget.getBoundingClientRect();
                                    const hoveredHalf = (event.clientX - rect.left) < rect.width / 2;
                                    setReviewEditHover(hoveredHalf ? value - 0.5 : value);
                                  }}
                                  onMouseLeave={() => setReviewEditHover(null)}
                                  onClick={(event) => {
                                    const rect = event.currentTarget.getBoundingClientRect();
                                    const clickedHalf = (event.clientX - rect.left) < rect.width / 2;
                                    setReviewEditForm((current) => ({ ...current, estrellas: clickedHalf ? value - 0.5 : value }));
                                    setReviewEditHover(null);
                                  }}
                                  className="relative w-12 h-12 text-4xl leading-none"
                                  aria-label={`${value} estrellas`}
                              >
                                <span className="absolute inset-0 text-gray-300">★</span>
                                <span
                                    className={`absolute inset-0 overflow-hidden ${(reviewEditHover ?? reviewEditForm.estrellas) >= value ? 'text-[#f5b301]' : (reviewEditHover ?? reviewEditForm.estrellas) >= value - 0.5 ? 'text-[#f5b301]' : 'text-transparent'}`}
                                    style={(reviewEditHover ?? reviewEditForm.estrellas) >= value - 0.5 && (reviewEditHover ?? reviewEditForm.estrellas) < value ? { clipPath: 'inset(0 50% 0 0)' } : (reviewEditHover ?? reviewEditForm.estrellas) >= value ? { clipPath: 'inset(0 0 0 0)' } : undefined}
                                >
                            ★
                          </span>
                              </button>
                          ))}
                        </div>
                        <textarea
                            value={reviewEditForm.comentario}
                            onChange={(event) => setReviewEditForm((current) => ({ ...current, comentario: event.target.value }))}
                            onKeyDown={handleReviewTextareaKeyDown}
                            rows={3}
                            maxLength={500}
                            className="w-full rounded-3xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#7AAACE] resize-none"
                        />
                        <div className="flex justify-end gap-3">
                          <button
                              type="button"
                              onClick={() => setReviewEdit(null)}
                              className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-600"
                          >
                            Cancelar
                          </button>
                          <button
                              type="button"
                              onClick={handleUpdateReview}
                              disabled={reviewEditSaving}
                              className="rounded-xl bg-[#355872] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                          >
                            {reviewEditSaving ? 'Guardando...' : 'Guardar cambios'}
                          </button>
                        </div>
                      </div>
                    </div>
                )}

                {!myReview && (
                    <div className="mt-6 border-t border-gray-100 pt-6">
                      <h4 className="text-sm font-semibold text-[#355872] mb-3">Dejar reseña</h4>
                      {reviewError && <p className="text-sm text-red-600 mb-3">{reviewError}</p>}
                      <div className="space-y-3">
                        <div className="flex items-center gap-1" role="radiogroup" aria-label="Calificación">
                          {[1, 2, 3, 4, 5].map((value) => renderStarButton(value))}
                        </div>
                        <p className="text-xs text-gray-500">Valor seleccionado: {reviewRating.toFixed(1).replace('.0', '')} estrellas</p>
                        <textarea
                            value={reviewForm.comentario}
                            onChange={(event) => setReviewForm((current) => ({ ...current, comentario: event.target.value }))}
                            onKeyDown={handleReviewTextareaKeyDown}
                            rows={3}
                            maxLength={500}
                            placeholder="Escribe un comentario opcional"
                            className="w-full rounded-3xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#7AAACE] resize-none"
                        />
                        <button
                            onClick={handleCreateReview}
                            disabled={reviewSaving}
                            className="rounded-xl bg-[#355872] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2a465c] disabled:opacity-60"
                        >
                          {reviewSaving ? 'Guardando...' : 'Publicar reseña'}
                        </button>
                      </div>
                    </div>
                )}
              </div>
            </div>
          </div>

          <div className="w-[35%] sticky top-8">
            <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
              <div className="mb-6">
                <p className="text-xs text-gray-400 font-medium mb-1">Precio</p>
                <p className="text-3xl font-black tracking-tight text-[#355872]">{product?.precio ? `$${Number(product.precio).toLocaleString('es-CL')}` : '—'}</p>
              </div>

              <div className="space-y-3 mb-8">
                <button onClick={handleContact} disabled={contactLoading} className="w-full bg-[#82aecd] hover:bg-[#6b9ab8] text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed">
                  {contactLoading ? 'Abriendo...' : 'Contactar'}
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                </button>
                <button onClick={handleSave} disabled={saveLoading} className="w-full bg-white border-2 border-gray-100 hover:border-gray-200 text-gray-500 font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
                  {saveLoading ? 'Guardando...' : saveStatus || 'Guardar'}
                </button>
              </div>

              <Link
                  to={author.id ? `/users/${author.id}` : '/profile'}
                  className="block bg-[#fcfdfa] border border-gray-200 rounded-3xl p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:border-[#d8e6f0] group"
              >
                <p className="text-sm font-semibold text-[#355872] mb-3">Vendido por</p>
                <div className="flex items-center gap-4 justify-center">
                  <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center text-[#355872] font-bold transition-transform duration-300 group-hover:scale-105">
                    {author.foto_perfil ? (
                        <img src={author.foto_perfil} alt={author.nombre || 'Vendedor'} className="w-full h-full object-cover" />
                    ) : (
                        authorInitials
                    )}
                  </div>
                  <div className="text-left">
                    <h4 className="text-sm font-bold text-[#355872] transition-transform duration-300 group-hover:translate-x-0.5">{author.nombre || 'Vendedor'}</h4>
                    <p className="text-[11px] text-[#8ab6d6] font-medium mb-1">{author.carrera || 'Marketplace'}</p>
                    <p className="text-[10px] text-gray-500">Rating {author.rating_avg ?? 'N/A'}</p>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </main>
      </div>
  );
}