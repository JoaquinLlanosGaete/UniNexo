import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { messagesApi, productsApi, servicesApi } from '../services/api';
import AppHeader from '../components/AppHeader';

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
    { value: 'acoso', label: 'Acoso o amenazas' },
    { value: 'estafa', label: 'Posible estafa' },
    { value: 'spam', label: 'Spam o mensajes repetidos' },
    { value: 'suplantacion', label: 'Suplantación de identidad' },
    { value: 'otro', label: 'Otro motivo' },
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
        const response = fromService ? await servicesApi.get(publicationId) : await productsApi.get(publicationId);
        if (!mounted) return;

        const publication = response.service || response.product || response;
        setPublicationContext(publication?.publicacion || {
          ...publication,
          id: publicationId,
        });
      } catch {
        if (!mounted) return;
        setPublicationContext(null);
      }
    };

    hydratePublication();

    return () => {
      mounted = false;
    };
  }, [publicationContext, selectedConversation]);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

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
            const exists = current.some((conversation) => conversation.id === targetConversation.id);
            return exists ? current : [targetConversation, ...current];
          });
          await openConversation(targetConversation);
          navigate('/messages', { replace: true, state: null });
        } else if (targetConversationId) {
          const match = loadedConversations.find((conversation) => conversation.id === targetConversationId);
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

    const confirmed = window.confirm('¿Quieres abandonar este chat? Se cerrará la conversación para ambos.');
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
    if (!selectedConversation || !reportCategory) return;

    if (!reportConsent) return;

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
    return <div className="min-h-screen bg-white flex items-center justify-center text-gray-700">Cargando conversaciones...</div>;
  }

  return (
    <div className="min-h-screen bg-[#f7fbff] text-gray-800 py-10">
      <AppHeader showSearch={true} current="messages" />
      {notice ? (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-gray-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-200">
              <h3 className="text-xl font-bold text-[#355872]">Chat no disponible</h3>
            </div>
            <div className="px-6 py-5">
              <p className="text-sm text-gray-600">{notice}</p>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 flex justify-end">
              <button
                type="button"
                onClick={dismissNotice}
                className="rounded-3xl bg-[#355872] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2a465c]"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      ) : null}
      <div className="max-w-7xl mx-auto px-6 mt-8">
        <div className="flex flex-col gap-6 md:flex-row">
          <div className="w-full md:w-1/3 bg-white rounded-3xl shadow-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-[#355872]">Mensajes</h1>
                <p className="text-sm text-gray-500">Tus conversaciones activas</p>
              </div>
              <button onClick={() => navigate('/profile')} className="text-sm text-[#355872] hover:underline">Perfil</button>
            </div>

            {error ? (
              <p className="text-red-600">{error}</p>
            ) : conversations.length === 0 ? (
              <p className="text-gray-600">No tienes conversaciones aún.</p>
            ) : (
              <div className="space-y-3">
                {conversations.map((conversation) => (
                  <button
                    key={conversation.id}
                    type="button"
                    onClick={() => openConversation(conversation)}
                    className={`w-full text-left rounded-3xl border p-4 transition ${selectedConversation?.id === conversation.id ? 'border-[#355872] bg-[#eff6ff]' : 'border-gray-200 bg-white hover:border-[#7aaace]'}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm text-gray-500 uppercase tracking-[0.18em]">{conversation.publicacion?.tipo === 'freelance' ? 'Servicio' : 'Producto'}</p>
                        <p className="font-semibold text-[#355872]">{conversation.publicacion?.servicio?.titulo || conversation.publicacion?.producto?.titulo || 'Publicación'}</p>
                      </div>
                      <span className="text-xs text-gray-500">{new Date(conversation.fecha_creacion).toLocaleDateString('es-CL')}</span>
                    </div>
                    <p className="mt-3 text-sm text-gray-600 line-clamp-2">{conversation.ultimo_mensaje?.contenido || 'Sin mensajes recientes'}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="w-full md:w-2/3 bg-white rounded-3xl shadow-xl p-6">
            {!selectedConversation ? (
              <div className="flex h-full items-center justify-center text-gray-500">
                Selecciona una conversación para ver los mensajes.
              </div>
            ) : (
              <>
                <div className="mb-6 border-b border-gray-200 pb-4">
                  <div className="flex items-start justify-between gap-4">
                    <Link
                      to={activeChatUser?.id ? `/users/${activeChatUser.id}` : '/profile'}
                      className="flex items-center gap-3 min-w-0 rounded-2xl px-2 py-1 -mx-2 -my-1 transition-colors hover:bg-gray-50 group"
                    >
                      <div className="w-11 h-11 rounded-full bg-[#355872] text-white flex items-center justify-center overflow-hidden shrink-0 ring-2 ring-[#eef6fb] shadow-sm transition-transform duration-300 group-hover:scale-105">
                        {activeChatUserImage ? (
                          <img src={activeChatUserImage} alt={activeChatUser?.nombre || 'Perfil'} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-sm font-bold">{activeChatUserInitials}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-xl font-bold text-[#355872] leading-tight group-hover:text-[#2a465c]">Chats</h2>
                        <p className="text-sm text-gray-500 truncate group-hover:text-gray-700">
                          {activeChatUser?.nombre || 'Conversación activa'}
                        </p>
                      </div>
                    </Link>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => setReportModalOpen(true)}
                        className="rounded-3xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        Reportar chat
                      </button>
                      <button
                        type="button"
                        onClick={handleLeaveConversation}
                        className="rounded-3xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        Abandonar chat
                      </button>
                    </div>
                  </div>
                </div>

                {publicationItem && (
                  <div className="mb-6 rounded-3xl border border-gray-200 bg-[#fcfdfa] p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8ab6d6] mb-3">Publicación relacionada</p>
                    <Link to={publicationPath} className="flex items-center gap-4 hover:opacity-90 transition-opacity">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-100 shrink-0">
                        <img src={publicationImage} alt={publicationItem?.titulo || 'Publicación'} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[#355872] truncate">{publicationTitle}</p>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{publicationDescription}</p>
                      </div>
                    </Link>
                  </div>
                )}

                <div className="max-h-[520px] overflow-y-auto space-y-4 mb-6">
                  {messageError && <p className="text-red-600">{messageError}</p>}
                  {messages.length === 0 ? (
                    <p className="text-gray-500">No hay mensajes en esta conversación.</p>
                  ) : (
                    messages.map((message) => (
                      <div key={message.id} className={`rounded-3xl p-4 ${message.emisor_id === (JSON.parse(localStorage.getItem('user'))?.id) ? 'bg-[#dbeefe] ml-auto max-w-[75%]' : 'bg-[#f3f6ff] max-w-[85%]'}`}>
                        <p className="text-xs text-gray-500 mb-2">{message.emisor?.nombre || 'Tú'} · {new Date(message.fecha_envio).toLocaleString('es-CL')}</p>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">{message.contenido}</p>
                      </div>
                    ))
                  )}
                </div>

                <div className="space-y-3">
                  <textarea
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    onKeyDown={handleReplyKeyDown}
                    rows={4}
                    placeholder="Escribe tu mensaje..."
                    className="w-full border border-gray-300 rounded-3xl px-4 py-3 outline-none focus:border-[#7AAACE] resize-none"
                  />
                  <div className="flex justify-end gap-3">
                    <button
                      onClick={() => setReply('')}
                      type="button"
                      className="rounded-3xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleSendReply}
                      type="button"
                      disabled={sendingReply || !reply.trim()}
                      className="rounded-3xl bg-[#355872] px-5 py-3 text-sm font-semibold text-white hover:bg-[#2a465c] disabled:opacity-60 disabled:cursor-not-allowed"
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

      {reportModalOpen && selectedConversation ? (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-xl font-bold text-[#355872]">Reportar chat</h3>
              <p className="text-sm text-gray-500 mt-1">Selecciona un motivo y agrega un detalle breve si lo necesitas.</p>
            </div>
            <div className="px-6 py-5 space-y-4">
              <label className="block">
                <span className="text-sm font-bold text-[#355872]">Motivo</span>
                <select
                  value={reportCategory}
                  onChange={(event) => setReportCategory(event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#7AAACE]"
                >
                  {reportReasonOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
                <label className="block">
                  <span className="text-sm font-bold text-[#355872]">Detalle opcional</span>
                  <textarea
                    value={reportDetail}
                  onChange={(event) => setReportDetail(event.target.value)}
                  rows={3}
                  maxLength={300}
                  placeholder="Agrega una breve explicación"
                    className="mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#7AAACE]"
                  />
                </label>
                <label className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-[#fcfdfa] px-4 py-3">
                  <input
                    type="checkbox"
                    checked={reportConsent}
                    onChange={(event) => setReportConsent(event.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-[#355872] focus:ring-[#7AAACE]"
                  />
                  <span className="text-sm text-gray-600">
                    Confirmo que este reporte es correcto y entiendo que la conversación se cerrará para ambas partes.
                  </span>
                </label>
              </div>
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setReportModalOpen(false);
                  setReportCategory('contenido_inapropiado');
                  setReportDetail('');
                }}
                className="rounded-3xl border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                disabled={reportLoading}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleReportConversation}
                disabled={reportLoading || !reportConsent}
                className="rounded-3xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {reportLoading ? 'Enviando...' : 'Mandar reporte'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
