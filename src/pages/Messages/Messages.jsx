import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { messagesApi, productsApi, servicesApi } from '../../services/api.js';
import AppHeader from '../../components/AppHeader.jsx';
import './Messages.css';

export default function Messages() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [messageError, setMessageError] = useState(null);
  const [publicationContext, setPublicationContext] = useState(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportCategory, setReportCategory] = useState('contenido_inapropiado');
  const [reportDetail, setReportDetail] = useState('');
  const [reportConsent, setReportConsent] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const currentUser = typeof window !== 'undefined'
      ? JSON.parse(localStorage.getItem('user') || 'null')
      : null;

  const publicationData = selectedConversation?.publicacion || publicationContext;
  const publicationItem = publicationData?.servicio || publicationData?.producto || publicationData || null;
  const publicationTitle = publicationItem?.titulo
      || publicationData?.titulo
      || selectedConversation?.publicacion?.producto?.titulo
      || selectedConversation?.publicacion?.servicio?.titulo
      || 'Chat';
  const publicationDescription = publicationItem?.descripcion
      || publicationData?.descripcion
      || selectedConversation?.publicacion?.producto?.descripcion
      || selectedConversation?.publicacion?.servicio?.descripcion
      || 'Sin descripción disponible.';
  const publicationImage = publicationData?.imagenes?.find((image) => image.es_principal)?.url_imagen
      || publicationData?.imagenes?.[0]?.url_imagen
      || 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?q=80&w=1000&auto=format&fit=crop';
  const publicationPath = publicationData?.tipo === 'freelance'
      ? `/services/${publicationData?.id}`
      : `/products/${publicationData?.id}`;

  const reportReasonOptions = [
    { value: 'contenido_inapropiado', label: 'Contenido inapropiado' },
    { value: 'acoso',                 label: 'Acoso o amenazas' },
    { value: 'estafa',                label: 'Posible estafa' },
    { value: 'spam',                  label: 'Spam o mensajes repetidos' },
    { value: 'suplantacion',          label: 'Suplantación de identidad' },
    { value: 'otro',                  label: 'Otro motivo' },
  ];

  const activeChatUser = selectedConversation
      ? (currentUser?.id === selectedConversation?.comprador_id
          ? selectedConversation?.vendedor
          : selectedConversation?.comprador)
      : null;
  const activeChatUserInitials = activeChatUser?.nombre?.slice(0, 2).toUpperCase() || 'NA';
  const activeChatUserImage = activeChatUser?.foto_perfil;
  const notice = location.state?.notice || '';
  const dismissNotice = () => navigate('/messages', { replace: true, state: null });

  const openConversation = useCallback(async (conversation) => {
    if (!token) return;
    setSelectedConversation(conversation);
    setPublicationContext(conversation?.publicacion || null);
    setMessageError(null);
    setMessages([]);
    try {
      const response = await messagesApi.getConversationMessages(conversation.id, token);
      setMessages(response.messages || []);
    } catch (err) {
      setMessageError(err.message || 'Error al cargar los mensajes');
    }
  }, [token]);

  useEffect(() => {
    let mounted = true;
    const hydratePublication = async () => {
      if (!selectedConversation || selectedConversation.publicacion || publicationContext) return;
      const publicationId = selectedConversation.publicacion_id;
      if (!publicationId) return;
      try {
        const fromService = selectedConversation.tipo === 'freelance';
        const response = fromService
            ? await servicesApi.get(publicationId)
            : await productsApi.get(publicationId);
        if (!mounted) return;
        const publication = response.service || response.product || response;
        setPublicationContext(publication?.publicacion || { ...publication, id: publicationId });
      } catch {
        if (!mounted) return;
        setPublicationContext(null);
      }
    };
    hydratePublication();
    return () => { mounted = false; };
  }, [publicationContext, selectedConversation]);

  useEffect(() => {
    if (!token) { navigate('/login'); return; }
    let mounted = true;
    messagesApi.listConversations(token)
        .then(async (data) => {
          if (!mounted) return;
          const loadedConversations = data.conversations || [];
          setConversations(loadedConversations);
          const targetConversation = location.state?.conversation;
          const targetConversationId = location.state?.conversationId;
          if (targetConversation) {
            setConversations((current) => {
              const exists = current.some((c) => c.id === targetConversation.id);
              return exists ? current : [targetConversation, ...current];
            });
            await openConversation(targetConversation);
            navigate('/messages', { replace: true, state: null });
          } else if (targetConversationId) {
            const match = loadedConversations.find((c) => c.id === targetConversationId);
            if (match) {
              await openConversation(match);
              navigate('/messages', { replace: true, state: null });
            }
          }
        })
        .catch((err) => {
          if (!mounted) return;
          setError(err.message || 'No se pudieron cargar las conversaciones');
        })
        .finally(() => {
          if (!mounted) return;
          setLoading(false);
        });
    return () => { mounted = false; };
  }, [location.state, navigate, openConversation, token]);

  const handleSendReply = async () => {
    if (!reply.trim() || !selectedConversation) return;
    setMessageError(null);
    try {
      setSendingReply(true);
      await messagesApi.sendToConversation(selectedConversation.id, reply.trim(), token);
      setReply('');
      const response = await messagesApi.getConversationMessages(selectedConversation.id, token);
      setMessages(response.messages || []);
    } catch (err) {
      setMessageError(err.message || 'No se pudo enviar el mensaje');
    } finally {
      setSendingReply(false);
    }
  };

  const handleReplyKeyDown = (event) => {
    if (event.key !== 'Enter' || event.shiftKey) return;
    event.preventDefault();
    handleSendReply();
  };

  const handleLeaveConversation = async () => {
    if (!selectedConversation) return;
    const confirmed = window.confirm('¿Quieres abandonar este chat?');
    if (!confirmed) return;
    try {
      await messagesApi.leaveConversation(selectedConversation.id, token);
      setSelectedConversation(null);
      setMessages([]);
      setReply('');
      const data = await messagesApi.listConversations(token);
      setConversations(data.conversations || []);
    } catch (err) {
      setMessageError(err.message || 'No se pudo abandonar el chat');
    }
  };

  const handleReportConversation = async () => {
    if (!selectedConversation || !reportCategory || !reportConsent) return;
    try {
      setReportLoading(true);
      const motivo = `${reportCategory}${reportDetail.trim() ? `: ${reportDetail.trim()}` : ''}`;
      await messagesApi.reportConversation(selectedConversation.id, motivo, token);
      setSelectedConversation(null);
      setMessages([]);
      setReply('');
      setReportModalOpen(false);
      setReportCategory('contenido_inapropiado');
      setReportDetail('');
      setReportConsent(false);
      const data = await messagesApi.listConversations(token);
      setConversations(data.conversations || []);
    } catch (err) {
      setMessageError(err.message || 'No se pudo reportar el chat');
    } finally {
      setReportLoading(false);
    }
  };

  if (loading) {
    return (
        <div className="messages-wrapper">
          <AppHeader showSearch={true} current="messages" />
          <div className="messages-container">
            <p>Cargando conversaciones<span className="loading-dots"><span>.</span><span>.</span><span>.</span></span></p>
          </div>
        </div>
    );
  }

  return (
      <div className="messages-wrapper">
        <AppHeader showSearch={true} current="messages" />

        {/* MODAL DE AVISO */}
        {notice && (
            <div className="notice-modal-overlay">
              <div className="notice-modal">
                <div className="notice-modal__header">
                  <h3 className="notice-modal__title">Chat no disponible</h3>
                </div>
                <div className="notice-modal__body">
                  <p className="notice-modal__text">{notice}</p>
                </div>
                <div className="notice-modal__footer">
                  <button className="notice-modal__btn" onClick={dismissNotice}>
                    Entendido
                  </button>
                </div>
              </div>
            </div>
        )}

        <div className="messages-container">
          <div className="messages-layout">

            {/* SIDEBAR: lista de conversaciones */}
            <div className="messages-sidebar">
              <div className="messages-sidebar__header">
                <div>
                  <h1 className="messages-sidebar__title">Mensajes</h1>
                  <p className="messages-sidebar__subtitle">Tus conversaciones activas</p>
                </div>
                <button className="messages-sidebar__profile-btn" onClick={() => navigate('/profile')}>
                  Perfil
                </button>
              </div>

              {error ? (
                  <p className="messages-sidebar__error">{error}</p>
              ) : conversations.length === 0 ? (
                  <p className="messages-sidebar__empty">No tienes conversaciones aún.</p>
              ) : (
                  <div className="messages-sidebar__list">
                    {conversations.map((conversation) => (
                        <button
                            key={conversation.id}
                            type="button"
                            onClick={() => openConversation(conversation)}
                            className={`conversation-card${selectedConversation?.id === conversation.id ? ' conversation-card--active' : ''}`}
                        >
                          <div className="conversation-card__top">
                            <div>
                              <p className="conversation-card__type">
                                {conversation.publicacion?.tipo === 'freelance' ? 'Servicio' : 'Producto'}
                              </p>
                              <p className="conversation-card__title">
                                {conversation.publicacion?.servicio?.titulo
                                    || conversation.publicacion?.producto?.titulo
                                    || 'Publicación'}
                              </p>
                            </div>
                            <span className="conversation-card__date">
                        {new Date(conversation.fecha_creacion).toLocaleDateString('es-CL')}
                      </span>
                          </div>
                          <p className="conversation-card__preview">
                            {conversation.ultimo_mensaje?.contenido || 'Sin mensajes recientes'}
                          </p>
                        </button>
                    ))}
                  </div>
              )}
            </div>

            {/* CHAT */}
            <div className="messages-chat">
              {!selectedConversation ? (
                  <div className="messages-chat__empty">
                    Selecciona una conversación para ver los mensajes.
                  </div>
              ) : (
                  <>
                    {/* HEADER DEL CHAT */}
                    <div className="chat-header">
                      <Link
                          to={activeChatUser?.id ? `/users/${activeChatUser.id}` : '/profile'}
                          className="chat-header__user"
                      >
                        <div className="chat-header__avatar">
                          {activeChatUserImage ? (
                              <img src={activeChatUserImage} alt={activeChatUser?.nombre || 'Perfil'} />
                          ) : (
                              <span className="chat-header__avatar-initials">{activeChatUserInitials}</span>
                          )}
                        </div>
                        <div className="chat-header__info">
                          <h2 className="chat-header__title">Chats</h2>
                          <p className="chat-header__subtitle">
                            {activeChatUser?.nombre || 'Conversación activa'}
                          </p>
                        </div>
                      </Link>
                      <div className="chat-header__actions">
                        <button className="chat-header__btn" onClick={() => setReportModalOpen(true)}>
                          Reportar chat
                        </button>
                        <button className="chat-header__btn" onClick={handleLeaveConversation}>
                          Abandonar chat
                        </button>
                      </div>
                    </div>

                    {/* PUBLICACIÓN RELACIONADA */}
                    {publicationItem && (
                        <div className="chat-publication">
                          <p className="chat-publication__label">Publicación relacionada</p>
                          <Link to={publicationPath} className="chat-publication__link">
                            <div className="chat-publication__image-wrapper">
                              <img
                                  src={publicationImage}
                                  alt={publicationItem?.titulo || 'Publicación'}
                                  className="chat-publication__image"
                              />
                            </div>
                            <div className="chat-publication__info">
                              <p className="chat-publication__title">{publicationTitle}</p>
                              <p className="chat-publication__description">{publicationDescription}</p>
                            </div>
                          </Link>
                        </div>
                    )}

                    {/* MENSAJES */}
                    <div className="chat-messages">
                      {messageError && <p className="chat-messages__error">{messageError}</p>}
                      {messages.length === 0 ? (
                          <p className="chat-messages__empty">No hay mensajes en esta conversación.</p>
                      ) : (
                          messages.map((message) => (
                              <div
                                  key={message.id}
                                  className={`chat-message${message.emisor_id === currentUser?.id ? ' chat-message--own' : ' chat-message--other'}`}
                              >
                                <p className="chat-message__meta">
                                  {message.emisor?.nombre || 'Tú'} · {new Date(message.fecha_envio).toLocaleString('es-CL')}
                                </p>
                                <p className="chat-message__content">{message.contenido}</p>
                              </div>
                          ))
                      )}
                    </div>

                    {/* INPUT RESPUESTA */}
                    <div className="chat-reply">
                  <textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      onKeyDown={handleReplyKeyDown}
                      rows={4}
                      placeholder="Escribe tu mensaje..."
                      className="chat-reply__textarea"
                  />
                      <div className="chat-reply__actions">
                        <button className="chat-reply__cancel-btn" onClick={() => setReply('')}>
                          Cancelar
                        </button>
                        <button
                            className="chat-reply__send-btn"
                            onClick={handleSendReply}
                            disabled={sendingReply || !reply.trim()}
                        >
                          {sendingReply ? 'Enviando...' : 'Enviar mensaje'}
                        </button>
                      </div>
                    </div>
                  </>
              )}
            </div>
          </div>
        </div>

        {/* MODAL DE REPORTE */}
        {reportModalOpen && selectedConversation && (
            <div className="report-modal-overlay">
              <div className="report-modal">
                <div className="report-modal__header">
                  <h3 className="report-modal__title">Reportar chat</h3>
                  <p className="report-modal__subtitle">
                    Selecciona un motivo y agrega un detalle breve si lo necesitas.
                  </p>
                </div>
                <div className="report-modal__body">
                  <label>
                    <span className="report-modal__label">Motivo</span>
                    <select
                        value={reportCategory}
                        onChange={(e) => setReportCategory(e.target.value)}
                        className="report-modal__select"
                    >
                      {reportReasonOptions.map((option) => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span className="report-modal__label">Detalle opcional</span>
                    <textarea
                        value={reportDetail}
                        onChange={(e) => setReportDetail(e.target.value)}
                        rows={3}
                        maxLength={300}
                        placeholder="Agrega una breve explicación"
                        className="report-modal__textarea"
                    />
                  </label>
                  <div className="report-modal__consent">
                    <input
                        type="checkbox"
                        checked={reportConsent}
                        onChange={(e) => setReportConsent(e.target.checked)}
                    />
                    <span className="report-modal__consent-text">
                  Confirmo que este reporte es correcto y entiendo que la conversación se cerrará para ambas partes.
                </span>
                  </div>
                </div>
                <div className="report-modal__footer">
                  <button
                      className="report-modal__cancel-btn"
                      onClick={() => {
                        setReportModalOpen(false);
                        setReportCategory('contenido_inapropiado');
                        setReportDetail('');
                      }}
                      disabled={reportLoading}
                  >
                    Cancelar
                  </button>
                  <button
                      className="report-modal__submit-btn"
                      onClick={handleReportConversation}
                      disabled={reportLoading || !reportConsent}
                  >
                    {reportLoading ? 'Enviando...' : 'Mandar reporte'}
                  </button>
                </div>
              </div>
            </div>
        )}
      </div>
  );
}