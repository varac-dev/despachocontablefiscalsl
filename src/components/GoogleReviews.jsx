import { useState, useEffect } from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import './GoogleReviews.css';

// Reseñas reales de Google (leídas el 22-dic-2026). Se muestran cuando la
// consulta en vivo a /api/reviews falla, para que nunca salga un error.
const RESPALDO = [
  {
    "author_name": "Camila Martinez Cruz",
    "rating": 5,
    "time": 1796919379,
    "profile_photo_url": "https://lh3.googleusercontent.com/a-/ALV-UjUhy984h_cH4z7Ds6dEpu-McMMSQY5SuJFNwAZrYEnJFpR7Av66=s128-c0x00000000-cc-rp-mo",
    "text": "Es un despacho muy recomendable, trabajan de manera profesional, son atentos y responsables. Te brindan buena atención, resuelven tus dudas y te dan confianza durante todo el proceso. La verdad, he tenido una buena experiencia con ellos."
  },
  {
    "author_name": "Andrea Cruz Arroyo",
    "rating": 5,
    "time": 1789275651,
    "profile_photo_url": "https://lh3.googleusercontent.com/a-/ALV-UjVa0Om_afEBzoTPeRYkITpeaBjoZS9hzgMixSo58L_vJOvEl9Ky=s128-c0x00000000-cc-rp-mo",
    "text": "Excelente servicio. Muy profesionales y atentos en todo momento, explican las cosas de manera clara y siempre están disponibles para resolver cualquier duda. Sin duda, un despacho muy confiable y recomendable."
  },
  {
    "author_name": "Raúl Balderrama",
    "rating": 5,
    "time": 1782880564,
    "profile_photo_url": "https://lh3.googleusercontent.com/a-/ALV-UjVXBwb3vNCUe5iZWKkejAxIdwfDbgUE4Dz5nBJYqHS9pVS5EWwj=s128-c0x00000000-cc-rp-mo",
    "text": "Excelente servicio y atención. Todo el equipo es muy profesional, explica los temas fiscales de forma clara y siempre responde con rapidez. Me ayudaron con mis trámites y declaraciones de manera eficiente, dándome mucha tranquilidad durante todo el proceso. Se nota su experiencia y compromiso con sus clientes. Sin duda los recomiendo a cualquier persona o empresa que busque una asesoría contable y fiscal confiable en Pachuca."
  },
  {
    "author_name": "Dulce Osorio Lopez",
    "rating": 5,
    "time": 1789762012,
    "profile_photo_url": "https://lh3.googleusercontent.com/a-/ALV-UjXWRogClKnUMF8uxovMKPiqa1eokvrCfylr9NLRVpQMh6_9oNEsYw=s128-c0x00000000-cc-rp-mo",
    "text": "Excelente servicio, muy profesionales y confiables. Siempre brindan una atención amable y clara, además de realizar su trabajo con responsabilidad y compromiso. ¡Muy recomendable!"
  },
  {
    "author_name": "Aura Lila Flores",
    "rating": 5,
    "time": 1797900668,
    "profile_photo_url": "https://lh3.googleusercontent.com/a/ACg8ocJQT4SySznB_NlTI1JzsHNREto-LDezbGS_BvOlnGFq2MJQbpI=s128-c0x00000000-cc-rp-mo-ba2",
    "text": "Super profesional, además de un trato tan afable y que crea tanta confianza, por primera vez siento que mi contabilidad está con el despacho adecuado ♥️"
  }
];
const RESPALDO_INFO = { rating: 5, totalReviews: 208 };

// Sólo se muestran reseñas de 4 y 5 estrellas (Cris, 22-dic-2026), y nunca
// las de estas personas, a petición del despacho.
const OCULTAS = ['Samuel Pérez', 'Israel Pérez'];

const GoogleReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placeInfo, setPlaceInfo] = useState(null);
  const [expandedReviews, setExpandedReviews] = useState({});
  const [isMobile, setIsMobile] = useState(false);

  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 3,
    slidesToScroll: 1,
    initialSlide: 0,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true,
          dots: true
        }
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          initialSlide: 2
        }
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      }
    ]
  };

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || '';
        const response = await fetch(`${apiUrl}/api/reviews`);

        if (!response.ok) {
          throw new Error('Error al obtener las reseñas');
        }

        const data = await response.json();

        if (data.success) {
          const visibles = data.reviews.filter(r => (r.rating || 0) >= 4 && r.text && !OCULTAS.includes(r.author_name));
          if (!visibles.length) throw new Error('Sin reseñas para mostrar');
          setPlaceInfo(data.placeInfo);
          setReviews(visibles);
        } else {
          throw new Error(data.message || 'No se pudieron cargar las reseñas');
        }
      } catch (err) {
        console.error('Error fetching reviews:', err);
        setPlaceInfo(RESPALDO_INFO);
        setReviews(RESPALDO);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, []);

  // Detectar si es móvil
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);


  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<i key={`full-${i}`} className="fas fa-star"></i>);
    }
    if (hasHalfStar) {
      stars.push(<i key="half" className="fas fa-star-half-alt"></i>);
    }
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<i key={`empty-${i}`} className="far fa-star"></i>);
    }
    return stars;
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const toggleExpand = (index) => {
    setExpandedReviews(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const truncateText = (text, maxLength = 150) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).replace(/\s+\S*$/, '');
  };

  if (loading) {
    return (
      <section className="google-reviews">
        <div className="container">
          <div className="loading-state">
            <i className="fas fa-spinner fa-spin"></i>
            <p>Cargando reseñas...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="google-reviews">
      <div className="container">
        {/* Section Header */}
        <div className="reviews-header">
          <h2>Lo Que Dicen Nuestros Clientes</h2>
          {placeInfo && (
            <div className="overall-rating">
              <div className="rating-stars">
                {renderStars(placeInfo.rating)}
              </div>
              <div className="rating-info">
                <span className="rating-number">{placeInfo.rating}</span>
                <span className="rating-count">({placeInfo.totalReviews} reseñas)</span>
              </div>
            </div>
          )}
          <p>Testimonios reales de Google Business</p>
        </div>

        {/* Reviews - Slider para desktop, Scroll para móvil */}
        {!isMobile ? (
          <div className="slider-container">
            <Slider {...sliderSettings}>
              {reviews.map((review, index) => (
                <div key={index}>
                  <div className="review-card">
                    <div className="review-header">
                      <div className="reviewer-info">
                        <img
                          src={review.profile_photo_url}
                          alt={review.author_name}
                          className="reviewer-photo"
                        />
                        <div>
                          <h4>{review.author_name}</h4>
                          <p className="review-date">{formatDate(review.time)}</p>
                        </div>
                      </div>
                      <div className="review-rating">
                        {renderStars(review.rating)}
                      </div>
                    </div>
                    <div className="review-text">
                      <p>
                        {expandedReviews[index]
                          ? review.text
                          : truncateText(review.text)}
                        {review.text.length > 150 && (
                          <span
                            className="read-more"
                            onClick={() => toggleExpand(index)}
                          >
                            {expandedReviews[index] ? ' Ver menos' : '... Ver más'}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </Slider>
          </div>
        ) : (
          <div className="mobile-scroll-container">
            <div className="mobile-scroll-wrapper">
              {reviews.map((review, index) => (
                <div key={index} className="mobile-review-card">
                  <div className="review-card">
                    <div className="review-header">
                      <div className="reviewer-info">
                        <img
                          src={review.profile_photo_url}
                          alt={review.author_name}
                          className="reviewer-photo"
                        />
                        <div>
                          <h4>{review.author_name}</h4>
                          <p className="review-date">{formatDate(review.time)}</p>
                        </div>
                      </div>
                      <div className="review-rating">
                        {renderStars(review.rating)}
                      </div>
                    </div>
                    <div className="review-text">
                      <p>
                        {expandedReviews[index]
                          ? review.text
                          : truncateText(review.text)}
                        {review.text.length > 150 && (
                          <span
                            className="read-more"
                            onClick={() => toggleExpand(index)}
                          >
                            {expandedReviews[index] ? ' Ver menos' : '... Ver más'}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Google Link 
        <div className="reviews-footer">
          <a
            href="https://maps.app.goo.gl/Lwy1UBZ3mEJmUvYA8"
            target="_blank"
            rel="noopener noreferrer"
            className="google-link"
          >
            <i className="fab fa-google"></i>
            Ver todas las reseñas en Google
          </a>
        </div>*/}
      </div>
    </section>
  );
};

export default GoogleReviews;
