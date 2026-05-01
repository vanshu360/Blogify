import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import './LandingPage.css';

/* ─── Animation Variants ─── */
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.7, delay: i * 0.15, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

const stagger = {
  visible: { transition: { staggerChildren: 0.12 } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: 'easeOut' } },
};

/* ─── Scroll-triggered Section Wrapper ─── */
function AnimatedSection({ children, className, id }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.section
      ref={ref}
      className={className}
      id={id}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={stagger}
    >
      {children}
    </motion.section>
  );
}

/* ═══════════════════════════════════════
   LANDING PAGE
   ═══════════════════════════════════════ */
export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const heroRef = useRef(null);

  // Exit-intent popup
  const [showPopup, setShowPopup] = useState(false);
  const [popupDismissed, setPopupDismissed] = useState(false);
  const [popupEmail, setPopupEmail] = useState('');

  // Floating signup tooltip
  const [showTooltip, setShowTooltip] = useState(false);

  // CTA email
  const [ctaEmail, setCtaEmail] = useState('');

  // Exit-intent listener
  useEffect(() => {
    if (isAuthenticated || popupDismissed) return;
    const handler = (e) => {
      if (e.clientY <= 5 && !popupDismissed) {
        setShowPopup(true);
      }
    };
    document.addEventListener('mouseleave', handler);
    return () => document.removeEventListener('mouseleave', handler);
  }, [isAuthenticated, popupDismissed]);

  // Show floating tooltip after 4s
  useEffect(() => {
    if (isAuthenticated) return;
    const t = setTimeout(() => setShowTooltip(true), 4000);
    const t2 = setTimeout(() => setShowTooltip(false), 9000);
    return () => { clearTimeout(t); clearTimeout(t2); };
  }, [isAuthenticated]);

  const goRegister = (email = '') => {
    const params = email ? `?email=${encodeURIComponent(email)}` : '';
    navigate(`/register${params}`);
  };

  // Parallax for hero bg
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -80]);

  return (
    <div className="landing-page">

      {/* ── Scroll Progress Bar ── */}
      <div className="scroll-progress">
        <motion.div className="scroll-progress-bar" style={{ scaleX: scrollYProgress }} />
      </div>

      {/* ═══════════════════════════════
          SECTION 1 — HERO
          ═══════════════════════════════ */}
      <section className="landing-hero" ref={heroRef}>
        <motion.div className="landing-hero-bg" style={{ y: heroY }} />
        <motion.div
          className="landing-hero-content"
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          <motion.div variants={fadeUp} custom={0}>
            <div className="hero-badge">
              <span className="hero-badge-dot" />
              Open Platform — 100% Free Forever
            </div>
          </motion.div>

          <motion.h1 variants={fadeUp} custom={1}>
            <span className="hero-title-line">Write. Share.</span>
            <span className="hero-title-line hero-title-gradient">Inspire.</span>
          </motion.h1>

          <motion.p className="hero-sub" variants={fadeUp} custom={2}>
            Join a growing community of creators publishing stories that matter.
            No paywalls. No algorithms. No limits. Your voice, your platform, your rules.
          </motion.p>

          <motion.div className="hero-cta-group" variants={fadeUp} custom={3}>
            <button className="hero-cta-primary" onClick={() => goRegister()}>
              Launch Your Blog Now — It's Free
              <span>→</span>
            </button>
            <a href="#features" className="hero-cta-secondary">
              See How It Works
              <span>↓</span>
            </a>
          </motion.div>

          <motion.div className="hero-stats" variants={fadeUp} custom={4}>
            <div className="hero-stat">
              <span className="hero-stat-number">52+</span>
              <span className="hero-stat-label">Posts Published</span>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat">
              <span className="hero-stat-number">100+</span>
              <span className="hero-stat-label">Active Creators</span>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat">
              <span className="hero-stat-number">25+</span>
              <span className="hero-stat-label">Countries</span>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* ═══════════════════════════════
          SECTION 2 — FEATURES
          ═══════════════════════════════ */}
      <AnimatedSection className="landing-features" id="features">
        <motion.div className="section-header" variants={fadeUp}>
          <span className="section-tag">Features</span>
          <h2>Everything you need to share your story</h2>
          <p>Powerful tools, beautifully simple. No learning curve, no hidden fees.</p>
        </motion.div>

        <motion.div className="features-grid" variants={stagger}>
          {[
            { icon: '✏️', title: 'Easy Editor', desc: 'A distraction-free writing experience with rich formatting, image uploads, and auto-save. Just write.', cls: 'feature-icon-1' },
            { icon: '🌍', title: 'Global Reach', desc: 'Your articles are instantly accessible worldwide. Built-in SEO and social sharing to maximize your audience.', cls: 'feature-icon-2' },
            { icon: '🔒', title: 'Own Your Data', desc: 'Your content belongs to you. Export anytime. No vendor lock-in. Full creative control, always.', cls: 'feature-icon-3' },
            { icon: '💸', title: 'Zero Cost', desc: 'No subscriptions, no premium tiers, no hidden fees. Blogify is free forever for every creator.', cls: 'feature-icon-4' },
          ].map((f, i) => (
            <motion.div key={f.title} className="feature-card" variants={fadeUp} custom={i}>
              <div className={`feature-icon ${f.cls}`}>{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </AnimatedSection>

      {/* ═══════════════════════════════
          SECTION 3 — HOW IT WORKS
          ═══════════════════════════════ */}
      <AnimatedSection className="landing-how" id="how-it-works">
        <motion.div className="section-header" variants={fadeUp}>
          <span className="section-tag">How It Works</span>
          <h2>From zero to published in 3 steps</h2>
          <p>Getting started takes less than a minute. Seriously.</p>
        </motion.div>

        <motion.div className="how-steps" variants={stagger}>
          {[
            { num: '1', icon: '🚀', title: 'Create Your Account', desc: 'Sign up with just a username and email. No credit card. No strings attached.' },
            { num: '2', icon: '✍️', title: 'Write Your Story', desc: 'Use our beautiful editor to craft your article. Add images, format text, choose a category.' },
            { num: '3', icon: '📢', title: 'Publish & Share', desc: 'Hit publish and your article goes live instantly. Share with the world via a clean, unique URL.' },
          ].map((s, i) => (
            <motion.div key={s.num} className="how-step" variants={fadeUp} custom={i}>
              <div className="how-step-number">{s.num}</div>
              <div className="how-step-icon">{s.icon}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </AnimatedSection>

      {/* ═══════════════════════════════
          SECTION 4 — TESTIMONIALS
          ═══════════════════════════════ */}
      <AnimatedSection className="landing-testimonials" id="testimonials">
        <motion.div className="section-header" variants={fadeUp}>
          <span className="section-tag">Testimonials</span>
          <h2>Loved by creators worldwide</h2>
          <p>See what our community has to say about Blogify.</p>
        </motion.div>

        <motion.div className="testimonials-grid" variants={stagger}>
          {[
            {
              text: "Blogify changed how I share my ideas. The editor is butter-smooth, and I own everything I write. It's the platform I always wanted.",
              name: 'Sarah Chen', role: 'Tech Blogger', initial: 'S',
            },
            {
              text: "I moved from Medium to Blogify and never looked back. Zero paywalls, zero algorithm games. My audience grew 3x in two months.",
              name: 'James Okafor', role: 'Startup Founder', initial: 'J',
            },
            {
              text: "As a student, I needed a free, clean platform to build my portfolio. Blogify is exactly that — professional, fast, and genuinely free.",
              name: 'Priya Sharma', role: 'CS Student', initial: 'P',
            },
          ].map((t, i) => (
            <motion.div key={t.name} className="testimonial-card" variants={fadeUp} custom={i}>
              <div className="testimonial-stars">★★★★★</div>
              <p className="testimonial-text">"{t.text}"</p>
              <div className="testimonial-author">
                <div className="testimonial-avatar">{t.initial}</div>
                <div className="testimonial-info">
                  <h4>{t.name}</h4>
                  <p>{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </AnimatedSection>

      {/* ═══════════════════════════════
          SECTION 5 — FINAL CTA
          ═══════════════════════════════ */}
      <AnimatedSection className="landing-cta" id="signup">
        <div className="landing-cta-bg" />
        <motion.div className="landing-cta-content" variants={fadeUp}>
          <h2>Your Voice Matters — Start Today</h2>
          <p>
            Join a growing wave of creators who chose freedom over algorithms.
            Your first article is just 60 seconds away. No excuses — just write.
          </p>
          <form
            className="cta-email-form"
            onSubmit={(e) => { e.preventDefault(); goRegister(ctaEmail); }}
          >
            <input
              type="email"
              placeholder="Enter your email..."
              className="cta-email-input"
              value={ctaEmail}
              onChange={(e) => setCtaEmail(e.target.value)}
              id="cta-email"
            />
            <button type="submit" className="cta-submit-btn">
              Claim Your Free Blog →
            </button>
          </form>
          <p className="cta-trust">
            <span>✓</span> Free forever · <span>✓</span> No credit card · <span>✓</span> Full ownership
          </p>
        </motion.div>
      </AnimatedSection>

      {/* ═══════════════════════════════
          FLOATING SIGNUP BUTTON
          ═══════════════════════════════ */}
      {!isAuthenticated && (
        <motion.div
          className="floating-signup"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 2, type: 'spring', stiffness: 200 }}
        >
          {showTooltip && (
            <motion.div
              className="floating-signup-tooltip"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
            >
              Join free — takes 30s ✨
            </motion.div>
          )}
          <button
            className="floating-signup-btn"
            onClick={() => goRegister()}
            aria-label="Sign up"
            id="floating-signup"
          >
            ✦
          </button>
        </motion.div>
      )}

      {/* ═══════════════════════════════
          EXIT-INTENT POPUP
          ═══════════════════════════════ */}
      {showPopup && !popupDismissed && (
        <motion.div
          className="exit-popup-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => { setShowPopup(false); setPopupDismissed(true); }}
        >
          <motion.div
            className="exit-popup"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="exit-popup-close"
              onClick={() => { setShowPopup(false); setPopupDismissed(true); }}
            >
              ✕
            </button>
            <div className="exit-popup-emoji">✍️</div>
            <h2>Wait — don't leave yet!</h2>
            <p>Your story deserves to be told. Start your free blog in 30 seconds.</p>
            <form
              className="exit-popup-form"
              onSubmit={(e) => { e.preventDefault(); goRegister(popupEmail); }}
            >
              <input
                type="email"
                placeholder="your@email.com"
                value={popupEmail}
                onChange={(e) => setPopupEmail(e.target.value)}
                autoFocus
              />
              <button type="submit">Start Writing — Free Forever</button>
            </form>
            <button
              className="exit-popup-skip"
              onClick={() => { setShowPopup(false); setPopupDismissed(true); }}
            >
              No thanks, I'll pass
            </button>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
