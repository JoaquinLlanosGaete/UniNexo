import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AppHeader from '../../components/AppHeader.jsx';
import { productsApi, messagesApi, savedApi, reviewsApi } from '../../services/api.js';
import './ProductDetails.css';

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
    if (!publicationId) { setError('No se pudo resolver la publicación'); return; }
    try {
      setContactLoading(true);
      const result = await messagesApi.openConversation(publicationId, 'Hola, estoy interesado en este producto.', token);
      navigate('/messages', {
        state: {
          conversation: result.conversation || null,
          conversationId: result.conversation?.id || result.messages?.[0]?.conversacion_id || null,
        },
      });
    } catch (err) {
      if (err.status === 409) {
        navigate('/messages', { state: { notice: 'No se encuentra disponible este chat porque se abandonó anteriormente.' } });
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
    if (!publicationId) { setSaveStatus('No se pudo resolver la publicación'); return; }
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
      const result = await reviewsApi.create({ publicacionId: publicationId, estrellas: starsToSend, comentario: reviewForm.comentario }, token);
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
    setReviewEditForm({ estrellas: review.estrellas, comentario: review.comentario || '' });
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
    if (reviewEdit) handleUpdateReview();
    else handleCreateReview();
  };

  const handleStarClick = (event, value) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const clickedHalf = (event.clientX - rect.left) < rect.width / 2;
    setReviewForm((current) => ({ ...current, estrellas: clickedHalf ? value - 0.5 : value }));
  };

  const reviewRating = hoverRating || Number(reviewForm.estrellas);
  const magnifierSize = 260;
  const magnifierZoom = 2.2;
  const magnifierRadius = magnifierSize / 2;

  const renderStarButton = (value) => {
    const filled = reviewRating >= value;
    const half = reviewRating >= value - 0.5 && reviewRating < value;
    return (
        <button
            key={value}
            type="button"
            onMouseMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              setHoverRating((event.clientX - rect.left) < rect.width / 2 ? value - 0.5 : value);
            }}
            onMouseLeave={() => setHoverRating(0)}
            onClick={(event) => handleStarClick(event, value)}
            className="review-create-form__star-btn"
            aria-label={`${value} estrellas`}
        >
          <span style={{ position: 'absolute', inset: 0, color: '#d1d5db' }}>★</span>
          <span
              style={{
                position: 'absolute',
                inset: 0,
                overflow: 'hidden',
                color: filled || half ? '#f5b301' : 'transparent',
                clipPath: half ? 'inset(0 50% 0 0)' : filled ? 'inset(0 0 0 0)' : undefined,
              }}
          >★</span>
        </button>
    );
  };

  if (loading) return <div className="product-detail-loading">Cargando producto<span className="loading-dots"><span>.</span><span>.</span><span>.</span></span></div>;
  if (error) return <div className="product-detail-error">{error}</div>;

  const author = product?.publicacion?.autor || {};
  const currentUser = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user') || 'null') : null;
  const myReview = reviews.find((review) => review.evaluador_id === currentUser?.id);
  const productImages = product?.publicacion?.imagenes?.length > 0
      ? product.publicacion.imagenes
      : (product?.imagen ? [{ url_imagen: product.imagen }] : []);
  const activeImage = productImages[imagenActiva]?.url_imagen;
  const isFeatured = product?.es_destacada && (!product?.destacada_hasta || new Date(product.destacada_hasta) > new Date());
  const authorInitials = author.nombre?.slice(0, 2).toUpperCase() || 'NA';

  return (
      <div className="product-detail-wrapper">
        <AppHeader showSearch={true} current="marketplace" />

        {/* HEADER */}
        <div className="product-detail-header">
          <div className="product-detail-header__inner">
            <h2 className="product-detail-header__title">Detalle del Producto</h2>
          </div>
        </div>

        <main className="product-detail-main">

          {/* COLUMNA IZQUIERDA */}
          <div className="product-detail-left">

            {/* VISOR DE IMÁGENES */}
            {productImages.length > 0 ? (
                <div className="product-detail-viewer">
                  {productImages.length > 1 && (
                      <div className="product-detail-thumbnails">
                        {productImages.map((img, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => setImagenActiva(idx)}
                                className={`product-detail-thumbnail${imagenActiva === idx ? ' product-detail-thumbnail--active' : ''}`}
                            >
                              <img src={img.url_imagen} alt={`Miniatura ${idx}`} />
                            </button>
                        ))}
                      </div>
                  )}
                  <div
                      className="product-detail-image-container"
                      onMouseEnter={() => setMagnifier((c) => ({ ...c, visible: true }))}
                      onMouseLeave={() => setMagnifier((c) => ({ ...c, visible: false }))}
                      onMouseMove={(event) => {
                        const rect = event.currentTarget.getBoundingClientRect();
                        setMagnifier({
                          visible: true,
                          x: ((event.clientX - rect.left) / rect.width) * 100,
                          y: ((event.clientY - rect.top) / rect.height) * 100,
                        });
                      }}
                  >
                    <img src={activeImage} alt="Producto principal" />
                    {magnifier.visible && (
                        <div
                            className="product-detail-magnifier"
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
                <div className="product-detail-no-image">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p>El autor no ha proporcionado imágenes.</p>
                </div>
            )}

            {/* CONTENIDO */}
            <div className="product-detail-content">
              {isFeatured && (
                  <span className="product-detail-featured-badge">Destacado</span>
              )}
              <h3 className="product-detail-title">{product?.titulo || 'Producto'}</h3>
              <p className="product-detail-description">{product?.descripcion || 'No hay descripción disponible.'}</p>

              <div className="product-detail-info-grid">
                <div className="product-detail-info-card">
                  <p className="product-detail-info-card__label">Categoría</p>
                  <p className="product-detail-info-card__value">{product?.categoria || 'Marketplace'}</p>
                </div>
                <div className="product-detail-info-card">
                  <p className="product-detail-info-card__label">Condición</p>
                  <p className="product-detail-info-card__value">{product?.estado_articulo || 'Poco uso'}</p>
                </div>
              </div>

              <div className="product-detail-pub-card">
                <p className="product-detail-pub-card__label">Publicación</p>
                <p className="product-detail-pub-card__date">
                  {product?.publicacion?.fecha_publicacion
                      ? new Date(product.publicacion.fecha_publicacion).toLocaleDateString('es-CL')
                      : 'Fecha no disponible'}
                </p>
              </div>

              {/* RESEÑAS */}
              <div className="product-detail-reviews">
                <div className="product-detail-reviews__header">
                  <div>
                    <p className="product-detail-reviews__label">Reseñas</p>
                    <p className="product-detail-reviews__count">{reviews.length} reseña{reviews.length === 1 ? '' : 's'}</p>
                  </div>
                </div>

                {reviews.length === 0 ? (
                    <p className="product-detail-reviews__empty">Aún no hay reseñas para esta publicación.</p>
                ) : (
                    <div className="product-detail-reviews__list">
                      {reviews.map((review) => {
                        const reviewAuthor = review.evaluador || {};
                        const canEditReview = currentUser?.id && review.evaluador_id === currentUser.id;
                        return (
                            <div key={review.id} className="review-card">
                              <div className="review-card__top">
                                <div className="review-card__author">
                                  <div className="review-card__avatar">
                                    {reviewAuthor.foto_perfil ? (
                                        <img src={reviewAuthor.foto_perfil} alt={reviewAuthor.nombre} />
                                    ) : (
                                        (reviewAuthor.nombre || 'NA').slice(0, 2).toUpperCase()
                                    )}
                                  </div>
                                  <div>
                                    <p className="review-card__name">{reviewAuthor.nombre || 'Usuario'}</p>
                                    <p className="review-card__career">{reviewAuthor.carrera || 'Sin carrera'}</p>
                                  </div>
                                </div>
                                <div className="review-card__right">
                                  <span className="review-card__stars">{review.estrellas} ★</span>
                                  {canEditReview && (
                                      <button className="review-card__edit-btn" onClick={() => startEditReview(review)}>
                                        Editar
                                      </button>
                                  )}
                                </div>
                              </div>
                              <p className="review-card__comment">{review.comentario || 'Sin comentario adicional.'}</p>
                            </div>
                        );
                      })}
                    </div>
                )}

                {/* EDITAR RESEÑA */}
                {reviewEdit && (
                    <div className="review-edit-form">
                      <h4 className="review-edit-form__title">Editar reseña</h4>
                      <div className="review-edit-form__stars">
                        {[1, 2, 3, 4, 5].map((value) => {
                          const currentRating = reviewEditHover ?? reviewEditForm.estrellas;
                          const filled = currentRating >= value;
                          const half = currentRating >= value - 0.5 && currentRating < value;
                          return (
                              <button
                                  key={value}
                                  type="button"
                                  onMouseMove={(event) => {
                                    const rect = event.currentTarget.getBoundingClientRect();
                                    setReviewEditHover((event.clientX - rect.left) < rect.width / 2 ? value - 0.5 : value);
                                  }}
                                  onMouseLeave={() => setReviewEditHover(null)}
                                  onClick={(event) => {
                                    const rect = event.currentTarget.getBoundingClientRect();
                                    setReviewEditForm((c) => ({ ...c, estrellas: (event.clientX - rect.left) < rect.width / 2 ? value - 0.5 : value }));
                                    setReviewEditHover(null);
                                  }}
                                  className="review-edit-form__star-btn"
                                  aria-label={`${value} estrellas`}
                              >
                                <span style={{ position: 'absolute', inset: 0, color: '#d1d5db' }}>★</span>
                                <span style={{
                                  position: 'absolute', inset: 0, overflow: 'hidden',
                                  color: filled || half ? '#f5b301' : 'transparent',
                                  clipPath: half ? 'inset(0 50% 0 0)' : filled ? 'inset(0 0 0 0)' : undefined,
                                }}>★</span>
                              </button>
                          );
                        })}
                      </div>
                      <textarea
                          value={reviewEditForm.comentario}
                          onChange={(e) => setReviewEditForm((c) => ({ ...c, comentario: e.target.value }))}
                          onKeyDown={handleReviewTextareaKeyDown}
                          rows={3}
                          maxLength={500}
                          className="review-edit-form__textarea"
                      />
                      <div className="review-edit-form__actions">
                        <button className="review-edit-form__cancel-btn" onClick={() => setReviewEdit(null)}>
                          Cancelar
                        </button>
                        <button
                            className="review-edit-form__save-btn"
                            onClick={handleUpdateReview}
                            disabled={reviewEditSaving}
                        >
                          {reviewEditSaving ? 'Guardando...' : 'Guardar cambios'}
                        </button>
                      </div>
                    </div>
                )}

                {/* CREAR RESEÑA */}
                {!myReview && (
                    <div className="review-create-form">
                      <h4 className="review-create-form__title">Dejar reseña</h4>
                      {reviewError && <p className="review-create-form__error">{reviewError}</p>}
                      <div className="review-create-form__stars">
                        {[1, 2, 3, 4, 5].map((value) => renderStarButton(value))}
                      </div>
                      <p className="review-create-form__hint">
                        Valor seleccionado: {reviewRating.toFixed(1).replace('.0', '')} estrellas
                      </p>
                      <textarea
                          value={reviewForm.comentario}
                          onChange={(e) => setReviewForm((c) => ({ ...c, comentario: e.target.value }))}
                          onKeyDown={handleReviewTextareaKeyDown}
                          rows={3}
                          maxLength={500}
                          placeholder="Escribe un comentario opcional"
                          className="review-create-form__textarea"
                      />
                      <button
                          className="review-create-form__submit-btn"
                          onClick={handleCreateReview}
                          disabled={reviewSaving}
                      >
                        {reviewSaving ? 'Guardando...' : 'Publicar reseña'}
                      </button>
                    </div>
                )}
              </div>
            </div>
          </div>

          {/* COLUMNA DERECHA */}
          <div className="product-detail-right">
            <div className="product-detail-sidebar">
              <p className="product-detail-sidebar__price-label">Precio</p>
              <p className="product-detail-sidebar__price">
                {product?.precio ? `$${Number(product.precio).toLocaleString('es-CL')}` : '—'}
              </p>

              <div className="product-detail-sidebar__actions">
                <button
                    className="product-detail-sidebar__contact-btn"
                    onClick={handleContact}
                    disabled={contactLoading}
                >
                  {contactLoading ? 'Abriendo...' : 'Contactar'}
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
                <button
                    className="product-detail-sidebar__save-btn"
                    onClick={handleSave}
                    disabled={saveLoading}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                  </svg>
                  {saveLoading ? 'Guardando...' : saveStatus || 'Guardar'}
                </button>
              </div>

              <Link
                  to={author.id ? `/users/${author.id}` : '/profile'}
                  className="product-detail-seller"
              >
                <p className="product-detail-seller__label">Vendido por</p>
                <div className="product-detail-seller__body">
                  <div className="product-detail-seller__avatar">
                    {author.foto_perfil ? (
                        <img src={author.foto_perfil} alt={author.nombre || 'Vendedor'} />
                    ) : (
                        authorInitials
                    )}
                  </div>
                  <div className="product-detail-seller__info">
                    <p className="product-detail-seller__name">{author.nombre || 'Vendedor'}</p>
                    <p className="product-detail-seller__career">{author.carrera || 'Marketplace'}</p>
                    <p className="product-detail-seller__rating">Rating {author.rating_avg ?? 'N/A'}</p>
                  </div>
                </div>
              </Link>
            </div>
          </div>

        </main>
      </div>
  );
}