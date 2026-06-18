import './Home.css';
const logoUniversitario = '/100years.webp';
const edificioUni = '/casaCentral.webp';
const personaHero = '/Personas.webp';
const flechaNegra = '/flecha.webp';
const iconoCorreo = '/correo.webp';
import { useNavigate } from 'react-router-dom';
import AppHeader from '../../components/AppHeader.jsx';

const tutores = [
  { id: 1, iniciales: "CM", nombre: "Carlos M.", rating: "5.0", materia: "Calculo" },
  { id: 2, iniciales: "LR", nombre: "Lucía R.",  rating: "4.9", materia: "Programación" },
  { id: 3, iniciales: "AG", nombre: "Ana G.",    rating: "4.9", materia: "Fisica" },
  { id: 4, iniciales: "JV", nombre: "José V.",   rating: "4.8", materia: "Química" },
  { id: 5, iniciales: "MP", nombre: "María P.",  rating: "4.8", materia: "Estadistica" },
];

const materias = [
  "Calculo", "Programación", "Fisica", "Química", "Estadística", "Inglés", "Termodinámica",
  "Álgebra", "Historia", "Geometría", "Biología", "Algoritmos", "Economía", "Contabilidad",
];

function Home() {
  const navigate = useNavigate();
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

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
            {tutores.map(t => (
              <div key={t.id} className="tutor-card">
                <div className="tutor-card__avatar">{t.iniciales}</div>
                <p className="tutor-card__name">{t.nombre}</p>
                <div className="tutor-card__stars">★★★★★</div>
                <p className="tutor-card__rating">{t.rating}</p>
                <p className="tutor-card__materia">{t.materia}</p>
              </div>
            ))}
          </div>
          <button className="tutores-section__next-btn">❯</button>
        </div>
      </section>

      {/* MATERIAS */}
      <section className="materias-section">
        <h3 className="materias-section__title">Materias mas populares</h3>
        <div className="materias-section__list">
          {materias.map(m => (
            <button key={m} className="materia-btn">{m}</button>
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
