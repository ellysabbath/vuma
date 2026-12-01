
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';

// ==================== SPINNER LOADING ====================
const PublicationsLoader = () => {
  return (
    <div style={styles.loadingContainer}>
      <div className="publications-spinner" />
      <p style={styles.loadingText}>Loading publications...</p>
      <p style={styles.loadingSubtext}>
        Please wait while we fetch the latest publications.
      </p>

      <style>{`
        .publications-spinner {
          width: 48px;
          height: 48px;
          border: 4px solid #e2e8f0;
          border-top: 4px solid #0B3B2F;
          border-right: 4px solid #F9C74F;
          border-radius: 50%;
          animation: publicationsSpin 0.8s linear infinite;
        }

        @keyframes publicationsSpin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .publications-spinner {
            animation-duration: 2s;
          }
        }
      `}</style>
    </div>
  );
};
// ==================== END SPINNER LOADING ====================

const Publications = () => {
  const navigate = useNavigate();

  const [publications, setPublications] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const API_BASE_URL = 'https://vuma.pythonanywhere.com/api';

  // ==================== FETCH PUBLICATIONS ====================
  const fetchPublications = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `${API_BASE_URL}/publications/by-status/?status=published`
      );

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data = await response.json();

      if (data.success && Array.isArray(data.data)) {
        setPublications(data.data);
      } else {
        setError('Failed to load publications');
      }
    } catch (error) {
      console.error('Error fetching publications:', error);

      setError(
        'Network error. Please check your connection.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ==================== INITIALIZATION ====================
  useEffect(() => {
    AOS.init({
      duration: 800,
      once: true,
    });

    void fetchPublications();
  }, [fetchPublications]);

  // ==================== FILTER PUBLICATIONS ====================
  const filteredPublications = publications
    .filter((pub) => {
      const matchesType =
        filter === 'all' || pub.type === filter;

      const searchLower = searchTerm.toLowerCase();

      const matchesSearch =
        (pub.title || '').toLowerCase().includes(searchLower) ||
        (pub.author_publisher || '').toLowerCase().includes(searchLower) ||
        (pub.short_description || '').toLowerCase().includes(searchLower);

      return matchesType && matchesSearch;
    })
    .sort((a, b) => {
      const dateA = new Date(
        a.published_date || a.created_at || 0
      ).getTime();

      const dateB = new Date(
        b.published_date || b.created_at || 0
      ).getTime();

      return dateB - dateA;
    });

  // ==================== NAVIGATION ====================
  const handleBack = () => {
    navigate('/');
  };

  const handleViewPublication = (id) => {
    navigate(`/publications/${id}`);
  };

  // ==================== PUBLICATION TYPE COLORS ====================
  const getTypeColor = (type) => {
    const colors = {
      journal: '#2563eb',
      conference: '#7c3aed',
      book: '#dc2626',
      book_chapter: '#059669',
      thesis: '#d97706',
      report: '#0891b2',
      other: '#6b7280',
    };

    return colors[type] || '#6b7280';
  };

  // ==================== PUBLICATION TYPE LABELS ====================
  const getTypeLabel = (type) => {
    const labels = {
      journal: 'Journal',
      conference: 'Conference',
      book: 'Book',
      book_chapter: 'Book Chapter',
      thesis: 'Thesis',
      report: 'Report',
      other: 'Other',
    };

    return labels[type] || type;
  };

  // ==================== ERROR STATE ====================
  if (error) {
    return (
      <div style={styles.errorPage}>
        <div style={styles.errorContent}>
          <i
            className="fas fa-exclamation-circle"
            style={styles.errorIcon}
          />

          <p style={styles.errorMessage}>
            {error}
          </p>

          <button
            onClick={fetchPublications}
            style={styles.retryButton}
          >
            <i className="fas fa-redo-alt" style={{ marginRight: 6 }} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <style>
        {`
          @keyframes fadeInDown {
            from {
              opacity: 0;
              transform: translateY(-10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes pulseGlow {
            0%, 100% {
              text-shadow: 0 0 15px rgba(249, 199, 79, 0.15);
            }
            50% {
              text-shadow: 0 0 30px rgba(249, 199, 79, 0.3);
            }
          }

          .title-animate {
            animation: fadeInDown 0.6s ease-out;
          }

          .title-glow {
            animation: pulseGlow 3s ease-in-out infinite;
          }

          .title-underline {
            position: relative;
            display: inline-block;
          }

          .title-underline::after {
            content: '';
            position: absolute;
            bottom: -4px;
            left: 0;
            width: 0;
            height: 3px;
            background: linear-gradient(90deg, #F9C74F, #0B3B2F, #F9C74F);
            border-radius: 2px;
            animation: underlineGrow 0.8s ease-out forwards;
            animation-delay: 0.2s;
          }

          @keyframes underlineGrow {
            from { width: 0; }
            to { width: 100%; }
          }

          .search-input:focus {
            border-color: #F9C74F !important;
            box-shadow: 0 0 0 3px rgba(249, 199, 79, 0.15) !important;
          }

          .filter-btn:hover {
            background-color: #f8fafc;
          }

          .filter-btn.active {
            background-color: #0B3B2F !important;
            color: #ffffff !important;
            border-color: #0B3B2F !important;
            box-shadow: 0 2px 8px rgba(11, 59, 47, 0.25) !important;
          }

          .publication-card {
            transition: all 0.3s ease;
            cursor: pointer;
          }

          .publication-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08) !important;
            border-color: #F9C74F !important;
          }

          .publication-card:hover .view-arrow {
            transform: translateX(6px);
            opacity: 1;
          }

          .publication-card:active {
            transform: scale(0.98);
          }

          .clear-btn:hover {
            color: #0B3B2F !important;
          }

          .view-link:hover {
            color: #0B3B2F !important;
            text-decoration: underline !important;
          }

          .back-arrow:hover {
            transform: translateX(-4px);
            color: #F9C74F !important;
          }

          .pub-title {
            font-size: 1.05rem;
            font-weight: 700;
            color: #0B3B2F;
            margin-bottom: 6px;
            line-height: 1.4;
            word-break: break-word;
            overflow-wrap: anywhere;
            white-space: normal;
          }

          .pub-short-desc {
            font-size: 0.85rem;
            color: #334155;
            margin-bottom: 8px;
            line-height: 1.55;
            white-space: normal;
            overflow-wrap: anywhere;
          }

          .pub-long-desc {
            font-size: 0.8rem;
            color: #64748b;
            margin-bottom: 8px;
            line-height: 1.5;
            display: -webkit-box;
            -webkit-line-clamp: 3;
            -webkit-box-orient: vertical;
            overflow: hidden;
            text-overflow: ellipsis;
            position: relative;
          }

          .pub-long-desc::after {
            content: '';
            position: absolute;
            bottom: 0;
            right: 0;
            width: 40px;
            height: 1.5em;
            background: linear-gradient(to right, transparent, #ffffff 70%);
            pointer-events: none;
          }

          .read-more-hint {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            font-size: 0.75rem;
            color: #F9C74F;
            font-weight: 600;
            margin-bottom: 8px;
          }

          @media (min-width: 768px) {
            .controls-row {
              flex-direction: row !important;
              align-items: center !important;
            }

            .search-wrapper {
              flex: 1 !important;
            }

            .card-layout {
              flex-direction: row !important;
              align-items: flex-start !important;
              justify-content: space-between !important;
            }

            .card-actions {
              margin-top: 0 !important;
              margin-left: 16px !important;
              flex-shrink: 0 !important;
            }
          }

          @media (max-width: 480px) {
            .filter-group {
              justify-content: center !important;
            }

            .filter-btn {
              font-size: 0.7rem !important;
              padding: 4px 12px !important;
            }

            .pub-title {
              font-size: 0.98rem !important;
            }

            .pub-short-desc {
              font-size: 0.8rem !important;
            }

            .pub-long-desc {
              font-size: 0.75rem !important;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .title-animate,
            .title-glow,
            .publication-card {
              animation: none !important;
              transition: none !important;
            }
          }
        `}
      </style>

      {/* ==================== HEADER ==================== */}
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div className="title-animate" style={styles.titleWrapper}>

            <button
              type="button"
              onClick={handleBack}
              className="back-arrow"
              style={styles.backArrow}
              aria-label="Go back home"
            >
              <i className="fas fa-arrow-left" />
            </button>

            <h1 style={styles.title}>
              <span style={styles.titleIcon}>
                <i
                  className="fas fa-book-open"
                  style={{ color: '#F9C74F' }}
                />
              </span>

              <span className="title-glow" style={styles.titleText}>
                VUMA Publications
              </span>
            </h1>

            <div
              className="title-underline"
              style={styles.underline}
            />
          </div>

          <p style={styles.subtitle}>
            <span style={styles.subtitleIcon}>✦</span>
            Advancing youth about Leadership, environment and Innovation
            <span style={styles.subtitleIcon}>✦</span>
          </p>

          <div style={styles.statsBadge}>
            <span style={styles.statsBadgeNumber}>
              {loading ? '—' : publications.length}
            </span>

            <span style={styles.statsBadgeText}>
              Published Publications
            </span>
          </div>
        </div>
      </header>

      <div style={styles.container}>

        {/* ==================== SEARCH AND FILTERS ==================== */}
        <div className="controls-row" style={styles.controls}>

          <div className="search-wrapper" style={styles.searchWrapper}>
            <input
              type="text"
              placeholder="Search by title, author, or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
              style={styles.searchInput}
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="clear-btn"
                style={styles.clearBtn}
                aria-label="Clear search"
              >
                <i className="fas fa-times" />
              </button>
            )}
          </div>

          <div className="filter-group" style={styles.filterGroup}>
            {[
              { value: 'all', label: 'All' },
              { value: 'journal', label: 'Journals' },
              { value: 'conference', label: 'Conferences' },
              { value: 'book', label: 'Books' },
              { value: 'other', label: 'Other' },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`filter-btn ${filter === item.value ? 'active' : ''}`}
                style={styles.filterBtn}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* ==================== RESULTS STATISTICS ==================== */}
        <div style={styles.resultsStats}>
          {loading ? (
            <>
              <span style={styles.resultsCount}>—</span>
              <span style={styles.resultsLabel}>
                loading publications...
              </span>
            </>
          ) : (
            <>
              <span style={styles.resultsCount}>
                {filteredPublications.length}
              </span>

              <span style={styles.resultsLabel}>
                {filteredPublications.length === 1
                  ? 'publication'
                  : 'publications'} found
              </span>

              {filter !== 'all' && (
                <span style={styles.resultsFilter}>
                  • Filter: <strong>{getTypeLabel(filter)}</strong>
                </span>
              )}

              {searchTerm && (
                <span style={styles.resultsFilter}>
                  • Search: <strong>"{searchTerm}"</strong>
                </span>
              )}
            </>
          )}
        </div>

        {/* ==================== SPINNER OR PUBLICATIONS ==================== */}
        {loading ? (
          <PublicationsLoader />
        ) : filteredPublications.length === 0 ? (
          <div style={styles.noResults}>
            <div style={styles.noResultsIcon}>
              <i
                className="fas fa-search"
                style={{ color: '#94a3b8' }}
              />
            </div>

            <h3 style={styles.noResultsTitle}>
              No publications found
            </h3>

            <p style={styles.noResultsText}>
              Try adjusting your search or filter criteria.
            </p>
          </div>
        ) : (
          <div style={styles.list}>
            {filteredPublications.map((pub, idx) => {
              const hasLongDesc =
                pub.long_description &&
                pub.long_description.trim().length > 0;

              return (
                <div
                  key={pub.id}
                  data-aos="fade-up"
                  data-aos-delay={idx * 50}
                  className="publication-card"
                  style={styles.card}
                  onClick={() => handleViewPublication(pub.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleViewPublication(pub.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <div className="card-layout" style={styles.cardLayout}>

                    <div style={styles.cardLeft}>

                      {/* FULL TITLE */}
                      <h2 className="pub-title">
                        {pub.title}
                      </h2>

                      {/* AUTHOR */}
                      {pub.author_publisher && (
                        <p style={styles.pubAuthors}>
                          <span style={styles.label}>
                            <i
                              className="fas fa-user-edit"
                              style={{
                                marginRight: 4,
                                color: '#F9C74F',
                              }}
                            />
                            By:
                          </span>{' '}
                          {pub.author_publisher}
                        </p>
                      )}

                      {/* SHORT DESCRIPTION */}
                      {pub.short_description && (
                        <p className="pub-short-desc">
                          {pub.short_description}
                        </p>
                      )}

                      {/* LONG DESCRIPTION PREVIEW */}
                      {hasLongDesc && (
                        <>
                          <p className="pub-long-desc">
                            {pub.long_description}
                          </p>

                          <span className="read-more-hint">
                            <i className="fas fa-arrow-right" />
                            Read full details
                          </span>
                        </>
                      )}

                      {/* PUBLICATION META */}
                      <div style={styles.pubMeta}>
                        <span
                          style={{
                            background: `${getTypeColor(pub.type)}15`,
                            color: getTypeColor(pub.type),
                            padding: '0.125rem 0.5rem',
                            borderRadius: '12px',
                            fontSize: '0.688rem',
                            fontWeight: 500,
                            display: 'inline-block',
                            marginRight: '0.5rem',
                          }}
                        >
                          {getTypeLabel(pub.type)}
                        </span>

                        {pub.published_date && (
                          <span
                            style={{
                              fontSize: '0.7rem',
                              color: '#64748b',
                            }}
                          >
                            <i
                              className="far fa-calendar-alt"
                              style={{ marginRight: 4 }}
                            />

                            {new Date(
                              pub.published_date
                            ).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* VIEW DETAILS */}
                    <div
                      className="card-actions"
                      style={styles.cardRight}
                    >
                      <span className="view-link" style={styles.viewLink}>
                        View Details{' '}
                        <i
                          className="fas fa-arrow-right view-arrow"
                          style={styles.viewArrow}
                        />
                      </span>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ==================== FOOTER ==================== */}
        <footer style={styles.footer}>
          <div style={styles.footerContent}>
            <span>
              © {new Date().getFullYear()} — Vuma org Publications
            </span>

            <span style={styles.footerDot}>•</span>

            <span>
              {loading ? '—' : publications.length} publications
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
};

// ==================== STYLES ====================
const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    paddingTop: '70px',
  },

  loadingContainer: {
    minHeight: '280px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    padding: '40px 20px',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
  },

  loadingText: {
    fontSize: '1rem',
    fontWeight: '700',
    color: '#0B3B2F',
    margin: 0,
  },

  loadingSubtext: {
    fontSize: '0.8rem',
    color: '#64748b',
    textAlign: 'center',
    margin: 0,
  },

  errorPage: {
    paddingTop: '70px',
    minHeight: '100vh',
    background: '#f8fafc',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
  },

  errorContent: {
    textAlign: 'center',
  },

  errorIcon: {
    fontSize: '2rem',
    color: '#ef4444',
  },

  errorMessage: {
    marginTop: '0.75rem',
    fontSize: '0.875rem',
    color: '#64748b',
  },

  retryButton: {
    marginTop: '0.75rem',
    background: '#F9C74F',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    cursor: 'pointer',
    fontSize: '0.813rem',
    fontWeight: 600,
  },

  header: {
    background:
      'linear-gradient(135deg, #0B3B2F 0%, #1a5c48 50%, #0B3B2F 100%)',
    padding: '24px 20px 20px',
    position: 'relative',
    overflow: 'hidden',
    borderBottom: '4px solid #F9C74F',
  },

  headerContent: {
    maxWidth: '1152px',
    margin: '0 auto',
    textAlign: 'center',
    position: 'relative',
    zIndex: 2,
  },

  titleWrapper: {
    marginBottom: '4px',
    position: 'relative',
  },

  title: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    flexWrap: 'wrap',
    margin: 0,
  },

  titleIcon: {
    fontSize: '1.8rem',
    lineHeight: 1,
  },

  titleText: {
    fontSize: '2rem',
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: '-0.02em',
    background: 'linear-gradient(135deg, #F9C74F, #f8b500, #F9C74F)',
    backgroundSize: '200% 200%',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },

  underline: {
    height: '3px',
    width: '60px',
    margin: '4px auto 0',
    background: 'linear-gradient(90deg, #F9C74F, #0B3B2F, #F9C74F)',
    borderRadius: '2px',
  },

  subtitle: {
    fontSize: '0.85rem',
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: '6px',
    maxWidth: '500px',
    marginLeft: 'auto',
    marginRight: 'auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    flexWrap: 'wrap',
  },

  subtitleIcon: {
    fontSize: '0.8rem',
    color: '#F9C74F',
  },

  statsBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    marginTop: '8px',
    padding: '4px 14px',
    backgroundColor: 'rgba(249, 199, 79, 0.15)',
    backdropFilter: 'blur(10px)',
    borderRadius: '9999px',
    border: '1px solid rgba(249, 199, 79, 0.2)',
  },

  statsBadgeNumber: {
    fontSize: '1rem',
    fontWeight: '700',
    color: '#F9C74F',
  },

  statsBadgeText: {
    fontSize: '0.7rem',
    color: '#e2e8f0',
    fontWeight: '500',
  },

  backArrow: {
    position: 'absolute',
    left: '0',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'white',
    fontSize: '1.5rem',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    padding: '8px 12px',
    borderRadius: '8px',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    border: 'none',
  },

  container: {
    maxWidth: '1152px',
    margin: '0 auto',
    padding: '24px 20px 32px',
  },

  controls: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginBottom: '16px',
  },

  searchWrapper: {
    position: 'relative',
    width: '100%',
  },

  searchInput: {
    width: '100%',
    padding: '10px 40px 10px 16px',
    fontSize: '0.9rem',
    border: '2px solid #e2e8f0',
    borderRadius: '10px',
    outline: 'none',
    transition: 'all 0.3s ease',
    boxSizing: 'border-box',
    backgroundColor: '#ffffff',
    color: '#1e293b',
  },

  clearBtn: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    fontSize: '0.9rem',
    color: '#94a3b8',
    cursor: 'pointer',
    padding: '2px 6px',
    transition: 'color 0.2s',
  },

  filterGroup: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
  },

  filterBtn: {
    padding: '6px 16px',
    fontSize: '0.75rem',
    fontWeight: '600',
    border: '2px solid #e2e8f0',
    borderRadius: '9999px',
    backgroundColor: '#ffffff',
    color: '#475569',
    cursor: 'pointer',
    transition: 'all 0.25s ease',
  },

  resultsStats: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 14px',
    backgroundColor: '#f1f5f9',
    borderRadius: '8px',
    marginBottom: '16px',
    fontSize: '0.8rem',
    color: '#475569',
  },

  resultsCount: {
    fontWeight: '700',
    fontSize: '1rem',
    color: '#0B3B2F',
  },

  resultsLabel: {
    fontWeight: '500',
  },

  resultsFilter: {
    color: '#64748b',
  },

  noResults: {
    textAlign: 'center',
    padding: '40px 20px',
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '2px dashed #e2e8f0',
  },

  noResultsIcon: {
    fontSize: '2.5rem',
    marginBottom: '8px',
  },

  noResultsTitle: {
    fontSize: '1.1rem',
    fontWeight: '600',
    color: '#0B3B2F',
    marginBottom: '4px',
  },

  noResultsText: {
    color: '#64748b',
    fontSize: '0.85rem',
  },

  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },

  card: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '2px solid #e2e8f0',
    padding: '18px 20px',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
  },

  cardLayout: {
    display: 'flex',
    flexDirection: 'column',
  },

  cardLeft: {
    flex: 1,
    minWidth: 0,
  },

  cardRight: {
    marginTop: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: '10px',
    flexWrap: 'wrap',
  },

  pubAuthors: {
    fontSize: '0.8rem',
    color: '#475569',
    marginBottom: '6px',
  },

  pubMeta: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '4px',
    marginTop: '4px',
  },

  label: {
    fontWeight: '600',
    color: '#0B3B2F',
  },

  viewLink: {
    color: '#0B3B2F',
    fontSize: '0.8rem',
    fontWeight: '600',
    textDecoration: 'none',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    gap: '0.3rem',
  },

  viewArrow: {
    transition: 'transform 0.3s ease',
    opacity: 0.6,
    fontSize: '0.7rem',
  },

  footer: {
    marginTop: '32px',
    paddingTop: '16px',
    borderTop: '2px solid #e2e8f0',
  },

  footerContent: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.75rem',
    color: '#94a3b8',
  },

  footerDot: {
    color: '#cbd5e1',
  },
};

export default Publications;
