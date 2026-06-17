import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminApi } from '../services/api';
import AppHeader from '../components/AppHeader';

const DEFAULT_FEATURED_EXPIRY_MS = 7 * 86400000;

const getDefaultFeaturedUntil = (currentValue) => {
  if (currentValue) return currentValue;
  return new Date(Date.now() + DEFAULT_FEATURED_EXPIRY_MS).toISOString();
};

export default function Admin() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [publications, setPublications] = useState([]);
  const [reports, setReports] = useState([]);
  const [reportDetail, setReportDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Estados para el Modal de Editar Usuario
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ nombre: '', email: '', rol: '' });

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [usersRes, pubsRes, reportsRes] = await Promise.all([
        adminApi.listUsers(token),
        adminApi.listPublications(token),
        adminApi.listReports(token),
      ]);
      setUsers(usersRes.users || []);
      setPublications(pubsRes.publications || []);
      setReports(reportsRes.reports || []);
    } catch (err) {
      setError(err.message || 'No fue posible cargar el panel admin');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    (async () => {
      await load();
    })();
  }, [load, navigate, token]);

  // Funciones de Usuario
  const updateUserStatus = async (id, estado_usuario) => {
    try {
      await adminApi.updateUserStatus(id, estado_usuario, token);
      await load();
    } catch (err) {
      alert(err.message || 'Error al cambiar estado del usuario');
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar permanentemente este usuario?')) {
      try {
        await adminApi.deleteUser(id, token);
        await load();
        alert('Usuario eliminado con éxito');
      } catch (err) {
        alert(err.message || 'Error al eliminar el usuario');
      }
    }
  };

  const openEditUserModal = (user) => {
    setEditingUser(user);
    setEditForm({ nombre: user.nombre, email: user.email, rol: user.rol || 'estudiante' });
  };

  const handleEditUserSubmit = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      await adminApi.updateUser(editingUser.id, editForm, token);
      setEditingUser(null);
      await load();
      alert('Perfil actualizado con éxito');
    } catch (err) {
      alert(err.message || 'Error al actualizar el usuario');
    } finally {
      setActionLoading(false);
    }
  };

  // Funciones de Publicación
  const updatePublication = async (id, estado) => {
    try {
      await adminApi.updatePublicationStatus(id, estado, token);
      await load();
    } catch (err) {
      alert(err.message || 'Error al cambiar estado de la publicación');
    }
  };

  const handleDeletePublication = async (id) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar permanentemente esta publicación?')) {
      try {
        await adminApi.deletePublication(id, token);
        await load();
        alert('Publicación eliminada con éxito');
      } catch (err) {
        alert(err.message || 'Error al eliminar la publicación');
      }
    }
  };

  const toggleFeatured = async (publication) => {
    const id = idFromPublication(publication);
    const nextFeatured = !publication.es_destacada;
    try {
      await adminApi.updatePublicationFeatured(id, {
        es_destacada: nextFeatured,
        destacada_hasta: nextFeatured ? getDefaultFeaturedUntil(publication.destacada_hasta) : null,
      }, token);
      await load();
    } catch (err) {
      alert(err.message || 'Error al destacar publicación');
    }
  };

  const idFromPublication = (publication) => publication.id || publication.publicacion_id;

  const openReportDetail = async (id) => {
    try {
      setDetailLoading(true);
      const response = await adminApi.getReport(id, token);
      setReportDetail(response.report || null);
    } catch (err) {
      setError(err.message || 'No fue posible cargar el reporte');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleReportPublicationStatus = async (publicationId, estado) => {
    try {
      setActionLoading(true);
      await adminApi.updatePublicationStatus(publicationId, estado, token);
      await load();
      const refreshed = await adminApi.getReport(reportDetail.id, token);
      setReportDetail(refreshed.report || null);
    } catch (err) {
      setError(err.message || 'No fue posible actualizar la publicación');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReportUserStatus = async (userId, estado_usuario) => {
    try {
      setActionLoading(true);
      await adminApi.updateUserStatus(userId, estado_usuario, token);
      await load();
      const refreshed = await adminApi.getReport(reportDetail.id, token);
      setReportDetail(refreshed.report || null);
      if (estado_usuario === 'bloqueado') {
        setReportDetail(null);
      }
    } catch (err) {
      setError(err.message || 'No fue posible actualizar el usuario');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-white flex items-center justify-center text-gray-700">Cargando panel admin...</div>;
  }

  if (error) {
    return <div className="min-h-screen bg-white flex items-center justify-center text-red-600">{error}</div>;
  }

  return (
      <div className="min-h-screen bg-white font-sans text-gray-800">
        <AppHeader showSearch={false} current="admin" />
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-[#355872]">Panel Admin</h1>
            <p className="text-gray-500 mt-2">Moderación de usuarios y publicaciones.</p>
          </div>

          <div className="grid grid-cols-1 gap-8">
            {/* SECCIÓN REPORTES */}
            <section className="bg-white border border-gray-100 rounded-3xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-[#355872] mb-4">Reportes de chats</h2>
              {reports.length === 0 ? (
                  <p className="text-sm text-gray-500">No hay reportes ingresados.</p>
              ) : (
                  <div className="space-y-4">
                    {reports.map((report) => {
                      const conv = report.conversacion || {};
                      const pub = conv.publicacion || {};
                      const item = pub.servicio || pub.producto || {};
                      const image = pub.imagenes?.find((img) => img.es_principal)?.url_imagen
                          || pub.imagenes?.[0]?.url_imagen
                          || item.imagen
                          || 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?q=80&w=1000&auto=format&fit=crop';
                      return (
                          <div key={report.id} className="rounded-3xl border border-gray-200 p-4 bg-[#fcfdfa]">
                            <div className="flex items-start gap-4">
                              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-100 shrink-0 border border-gray-200">
                                <img src={image} alt={item.titulo || 'Publicación'} className="w-full h-full object-cover" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="font-semibold text-[#355872]">{item.titulo || pub.titulo || 'Publicación'}</p>
                                <p className="text-sm text-gray-500 line-clamp-2">{item.descripcion || pub.descripcion || 'Sin descripción disponible.'}</p>
                                <p className="text-xs text-gray-400 mt-2">
                                  Reportado por {report.reportante?.nombre || 'Usuario'} · {new Date(report.fecha_reporte).toLocaleString('es-CL')}
                                </p>
                                <p className="text-sm text-gray-700 mt-2">
                                  <span className="font-semibold">Motivo:</span> {report.motivo}
                                </p>
                                <p className="text-xs text-gray-500 mt-2">
                                  Conversación entre {conv.comprador?.nombre || 'comprador'} y {conv.vendedor?.nombre || 'vendedor'}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => openReportDetail(report.id)}
                                    className="mt-3 rounded-xl border border-[#355872] px-3 py-2 text-xs font-semibold text-[#355872] hover:bg-[#f3f8ff]"
                                >
                                  Inspeccionar conversación
                                </button>
                              </div>
                            </div>
                          </div>
                      );
                    })}
                  </div>
              )}
            </section>

            {/* SECCIÓN USUARIOS */}
            <section className="bg-white border border-gray-100 rounded-3xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-[#355872] mb-4">Usuarios</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-gray-500 border-b">
                  <tr>
                    <th className="py-3 pr-4">Nombre</th>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">Rol</th>
                    <th className="py-3 pr-4">Estado</th>
                    <th className="py-3 pr-4">Acción</th>
                  </tr>
                  </thead>
                  <tbody>
                  {users.map((user) => (
                      <tr key={user.id} className="border-b last:border-b-0">
                        <td className="py-3 pr-4 font-medium">
                          <Link to={`/users/${user.id}`} className="text-[#355872] hover:underline">
                            {user.nombre}
                          </Link>
                        </td>
                        <td className="py-3 pr-4">{user.email}</td>
                        <td className="py-3 pr-4">{user.rol}</td>
                        <td className="py-3 pr-4">{user.estado_usuario}</td>
                        <td className="py-3 pr-4 flex gap-2">
                          <button
                              onClick={() => updateUserStatus(user.id, user.estado_usuario === 'bloqueado' ? 'activo' : 'bloqueado')}
                              className="rounded-xl bg-[#355872] px-3 py-2 text-xs font-semibold text-white hover:bg-[#28465d]"
                          >
                            {user.estado_usuario === 'bloqueado' ? 'Desbloquear' : 'Bloquear'}
                          </button>
                          <button
                              onClick={() => openEditUserModal(user)}
                              className="rounded-xl border border-[#355872] px-3 py-2 text-xs font-semibold text-[#355872] hover:bg-[#f3f8ff]"
                          >
                            Editar
                          </button>
                          <button
                              onClick={() => handleDeleteUser(user.id)}
                              className="rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                  ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* SECCIÓN PUBLICACIONES */}
            <section className="bg-white border border-gray-100 rounded-3xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-[#355872] mb-4">Publicaciones</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-gray-500 border-b">
                  <tr>
                    <th className="py-3 pr-4">Título</th>
                    <th className="py-3 pr-4">Autor</th>
                    <th className="py-3 pr-4">Estado</th>
                    <th className="py-3 pr-4">Destacado</th>
                    <th className="py-3 pr-4">Acciones</th>
                  </tr>
                  </thead>
                  <tbody>
                  {publications.map((publication) => {
                    const item = publication.servicio || publication.producto || {};
                    const publicationPath = publication.tipo === 'freelance'
                        ? `/services/${publication.id}`
                        : `/products/${publication.id}`;
                    const publicationImage = publication.imagenes?.find((image) => image.es_principal)?.url_imagen
                        || publication.imagenes?.[0]?.url_imagen
                        || item.imagen
                        || 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?q=80&w=1000&auto=format&fit=crop';
                    return (
                        <tr key={publication.id} className="border-b last:border-b-0">
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-3 min-w-[240px] max-w-[360px]">
                              <div className="w-14 h-14 rounded-2xl overflow-hidden bg-gray-100 shrink-0 border border-gray-200">
                                <img
                                    src={publicationImage}
                                    alt={item.titulo || 'Publicación'}
                                    className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <Link
                                    to={publicationPath}
                                    className="font-semibold text-[#355872] truncate hover:underline block"
                                >
                                  {item.titulo || 'Publicación'}
                                </Link>
                                <p className="text-xs text-gray-500 line-clamp-2">{item.descripcion || 'Sin descripción disponible.'}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 pr-4">
                            <Link to={publication.autor?.id ? `/users/${publication.autor.id}` : '#'} className="text-[#355872] hover:underline">
                              {publication.autor?.nombre || 'Sin autor'}
                            </Link>
                          </td>
                          <td className="py-3 pr-4">{publication.estado}</td>
                          <td className="py-3 pr-4">{publication.es_destacada ? 'Sí' : 'No'}</td>
                          <td className="py-3 pr-4 flex gap-2 flex-wrap">
                            <button
                                onClick={() => updatePublication(publication.id, publication.estado === 'activa' ? 'inactiva' : 'activa')}
                                className="rounded-xl bg-[#355872] px-3 py-2 text-xs font-semibold text-white hover:bg-[#28465d]"
                            >
                              {publication.estado === 'activa' ? 'Desactivar' : 'Activar'}
                            </button>
                            <button
                                onClick={() => toggleFeatured(publication)}
                                className="rounded-xl border border-[#355872] px-3 py-2 text-xs font-semibold text-[#355872] hover:bg-[#f3f8ff]"
                            >
                              {publication.es_destacada ? 'Quitar destacado' : 'Destacar'}
                            </button>
                            <button
                                onClick={() => handleDeletePublication(idFromPublication(publication))}
                                className="rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                            >
                              Eliminar
                            </button>
                          </td>
                        </tr>
                    );
                  })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>

        {/* MODAL DETALLE REPORTE */}
        {reportDetail && (
            <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4 py-8">
              <div className="w-full max-w-4xl rounded-3xl bg-white shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                  <div>
                    <h3 className="text-xl font-bold text-[#355872]">Inspección de reporte</h3>
                    <p className="text-sm text-gray-500">Conversación y contexto del reporte</p>
                  </div>
                  <button
                      type="button"
                      onClick={() => setReportDetail(null)}
                      className="h-10 w-10 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100"
                  >
                    ×
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-[1.1fr_0.9fr] gap-0 overflow-y-auto">
                  <div className="p-6 border-r border-gray-100">
                    {detailLoading ? (
                        <p className="text-gray-500">Cargando conversación...</p>
                    ) : (
                        <>
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8ab6d6] mb-3">Publicación</p>
                          {(() => {
                            const conv = reportDetail.conversacion || {};
                            const pub = conv.publicacion || {};
                            const item = pub.servicio || pub.producto || {};
                            const image = pub.imagenes?.find((img) => img.es_principal)?.url_imagen
                                || pub.imagenes?.[0]?.url_imagen
                                || 'https://images.unsplash.com/photo-1512428559087-560fa5ceab42?q=80&w=1000&auto=format&fit=crop';
                            return (
                                <div className="flex items-start gap-4">
                                  <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-100 shrink-0 border border-gray-200">
                                    <img src={image} alt={item.titulo || pub.titulo || 'Publicación'} className="w-full h-full object-cover" />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-semibold text-[#355872]">{item.titulo || pub.titulo || 'Publicación'}</p>
                                    <p className="text-sm text-gray-500 mt-1">{item.descripcion || pub.descripcion || 'Sin descripción disponible.'}</p>
                                  </div>
                                </div>
                            );
                          })()}
                          <div className="mt-6 space-y-3">
                            <p className="text-sm text-gray-500">
                              <span className="font-semibold text-[#355872]">Reportante:</span> {reportDetail.reportante?.nombre || 'N/A'}
                            </p>
                            <p className="text-sm text-gray-500">
                              <span className="font-semibold text-[#355872]">Motivo:</span> {reportDetail.motivo}
                            </p>
                          </div>
                          {(() => {
                            const conv = reportDetail.conversacion || {};
                            const reportedUser = conv.comprador_id === reportDetail.reportante_id ? conv.vendedor : conv.comprador;
                            const publicationId = conv.publicacion?.id;
                            return (
                                <div className="mt-6 grid grid-cols-1 gap-3">
                                  <button
                                      type="button"
                                      onClick={() => publicationId && handleReportPublicationStatus(publicationId, 'inactiva')}
                                      disabled={actionLoading || !publicationId}
                                      className="rounded-2xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                                  >
                                    Desactivar publicación
                                  </button>
                                  <button
                                      type="button"
                                      onClick={() => reportedUser?.id && handleReportUserStatus(reportedUser.id, 'bloqueado')}
                                      disabled={actionLoading || !reportedUser?.id}
                                      className="rounded-2xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                                  >
                                    Bloquear usuario reportado
                                  </button>
                                </div>
                            );
                          })()}
                        </>
                    )}
                  </div>
                  <div className="p-6 bg-[#fcfdfa]">
                    {(() => {
                      const conv = reportDetail.conversacion || {};
                      const messages = conv.mensajes || [];
                      return (
                          <>
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8ab6d6] mb-3">Mensajes</p>
                            <div className="space-y-3">
                              {messages.length === 0 ? (
                                  <p className="text-gray-500 text-sm">No hay mensajes para esta conversación.</p>
                              ) : (
                                  messages.map((message) => (
                                      <div key={message.id} className="rounded-2xl bg-white border border-gray-200 p-3">
                                        <p className="text-xs text-gray-500 mb-2">{message.emisor?.nombre || 'Usuario'} · {new Date(message.fecha_envio).toLocaleString('es-CL')}</p>
                                        <p className="text-sm text-gray-700 whitespace-pre-wrap">{message.contenido}</p>
                                      </div>
                                  ))
                              )}
                            </div>
                          </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>
        )}

        {/* MODAL EDITAR USUARIO */}
        {editingUser && (
            <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4">
              <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl p-6">
                <h3 className="text-xl font-bold text-[#355872] mb-4">Editar Usuario</h3>
                <form onSubmit={handleEditUserSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                    <input
                        type="text"
                        required
                        value={editForm.nombre}
                        onChange={(e) => setEditForm({ ...editForm, nombre: e.target.value })}
                        className="w-full p-2 border rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                        type="email"
                        required
                        value={editForm.email}
                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                        className="w-full p-2 border rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                    <select
                        value={editForm.rol}
                        onChange={(e) => setEditForm({ ...editForm, rol: e.target.value })}
                        className="w-full p-2 border rounded-xl"
                    >
                      <option value="estudiante">Estudiante</option>
                      <option value="admin">Administrador</option>
                    </select>
                  </div>
                  <div className="flex gap-3 justify-end mt-6">
                    <button
                        type="button"
                        onClick={() => setEditingUser(null)}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-xl"
                        disabled={actionLoading}
                    >
                      Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={actionLoading}
                        className="bg-[#355872] text-white px-4 py-2 rounded-xl hover:bg-[#28465d] disabled:opacity-50"
                    >
                      {actionLoading ? 'Guardando...' : 'Guardar Cambios'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
        )}
      </div>
  );
}