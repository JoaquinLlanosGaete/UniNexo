import './Home.css';
const logoUniversitario = '/100years.webp';
const edificioUni = '/casaCentral.webp';
const personaHero = '/Personas.webp';
const flechaNegra = '/flecha.webp';
const iconoCorreo = '/correo.webp';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppHeader from '../../components/AppHeader.jsx';
import { usersApi } from '../../services/api';

const materias = [
  "Calculo", "Programación", "Fisica", "Química", "Estadística", "Inglés", "Termodinámica",
  "Álgebra", "Historia", "Geometría", "Biología", "Algoritmos", "Economía", "Contabilidad",
];

function Home() {
  const navigate = useNavigate();
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const [tutores, setTutores] = useState([]);

  useEffect(() => {
    const fetchTopTutors = async () => {
      try {
        const res = await usersApi.getTopTutors();
        setTutores(res.tutors || []);
      } catch (error) {
        console.error("Error al cargar tutores destacados", error);
      }
    };
    fetchTopTutors();
  }, []);

  const goPublishService = () => navigate(token ? '/publish-service' : '/login');
  const goPublishProduct = () => navigate(token ? '/publish-product' : '/login');

  return (
      <div className="home-wrapper">

        {/* NAVBAR */}
        <AppHeader showSearch={true} current="home" sticky={true} />

        {/* HERO */}
        <header className="hero">
          <div className="hero__content">
            <h2 className="hero__title">¡Bienvenido!</h2>
            <p className="hero__subtitle">
              Aprende con un tutor o encuentra el ítem académico que buscas a un par de clicks.
            </p>

            <div className="hero__actions">
              <div className="hero__action-group">
                <button className="hero__btn-primary" onClick={() => navigate('/services')}>
                  Busco un tutor
                </button>
                <button className="hero__btn-secondary" onClick={goPublishService}>
                  Quiero trabajar <img src={flechaNegra} alt="flecha" />
                </button>
              </div>

              <div className="hero__action-group">
                <button className="hero__btn-primary" onClick={() => navigate('/marketplace')}>
                  Busco un producto
                </button>
                <button className="hero__btn-secondary" onClick={goPublishProduct}>
                  Quiero vender <img src={flechaNegra} alt="flecha" />
                </button>
              </div>
            </div>
          </div>

          <div className="hero__image-wrapper">
            <img src={edificioUni} className="hero__image-building" alt="Universidad" />
            <div className="hero__image-overlay" />
          </div>

          <div className="hero__people-overlay">
            <img src={personaHero} alt="Estudiantes" />
          </div>
        </header>

        {/* STATS BAR */}
        <div className="stats-bar">
          <div className="stats-bar__content">
            <p>Cientos de <span>freelancers</span><br /><span>activos</span></p>
            <p>Aprende la <span>materia</span><br /><span>que mas te cuesta</span></p>
            <p>Respaldado por <span>tu</span><br /><span>universidad</span></p>
            <p>Encuentra el item academico que<br />buscas en <span>un mercado estudiantil</span></p>
          </div>
        </div>

        {/* TUTORES */}
        <section className="tutores-section">
          <h3 className="tutores-section__title">¿Necesitas un tutor?</h3>
          <p className="tutores-section__subtitle">Tutores mas populares</p>

          <div className="tutores-section__row">
            <div className="tutores-section__list">
              {tutores.map(t => {
                const iniciales = t.nombre ? t.nombre.slice(0, 2).toUpperCase() : 'NA';
                const ratingDecimal = t.rating_avg ? Number(t.rating_avg).toFixed(1) : '0.0';
                const materia = t.carrera || 'Freelance';
                const estrellasActivas = Math.round(Number(t.rating_avg) || 0);

                return (
                    <div
                        key={t.id}
                        className="tutor-card"
                        onClick={() => navigate(`/users/${t.id}`)}
                        style={{ cursor: 'pointer' }}
                    >
                      <div className="tutor-card__avatar">
                        {t.foto_perfil ? (
                            <img
                                src={t.foto_perfil}
                                alt={t.nombre}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                            />
                        ) : (
                            iniciales
                        )}
                      </div>
                      <p className="tutor-card__name">{t.nombre}</p>
                      <div className="tutor-card__stars">
                        {'★'.repeat(estrellasActivas)}
                        {'☆'.repeat(5 - estrellasActivas)}
                      </div>
                      <p className="tutor-card__rating">{ratingDecimal}</p>
                      <p className="tutor-card__materia">{materia}</p>
                    </div>
                );
              })}

              {tutores.length === 0 && (
                  <p style={{ color: '#888', margin: 'auto' }}>Aún no hay tutores calificados.</p>
              )}
            </div>
            <button className="tutores-section__next-btn" onClick={() => navigate('/services')}>❯</button>
          </div>
        </section>

        {/* MATERIAS */}
        <section className="materias-section">
          <h3 className="materias-section__title">Materias mas populares</h3>
          <div className="materias-section__list">
            {materias.map(m => (
                <button
                    key={m}
                    className="materia-btn"
                    onClick={() => navigate(`/services?q=${encodeURIComponent(m)}`)}
                >
                  {m}
                </button>
            ))}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="home-footer">
          <div className="home-footer__logo">
            <img src={logoUniversitario} alt="Logo Universitario" />
          </div>
          <div className="home-footer__contact">
            <p className="home-footer__contact-label">Contacto:</p>
            <div className="home-footer__contact-row">
              <img src={iconoCorreo} alt="Email" />
              <p>contacto@uninexo.cl</p>
            </div>
          </div>
        </footer>

      </div>
  );
}

export default Home;