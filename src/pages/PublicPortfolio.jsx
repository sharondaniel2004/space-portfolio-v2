import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import emailjs from '@emailjs/browser';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectCoverflow, Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import 'swiper/css/effect-coverflow';
import {
  ArrowUpRight,
  Award,
  Code2,
  Compass,
  Download,
  ExternalLink,
  Github,
  Layers,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Rocket,
  Send,
  Shield,
  Sparkles,
  Trophy,
  Workflow,
} from 'lucide-react';
import SpaceCanvas from '../components/SpaceCanvas';
import Navbar from '../components/Navbar';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';

gsap.registerPlugin(ScrollTrigger);

function SectionHeader({ index, eyebrow, title, subtitle }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 light:border-slate-300/80 pb-6">
      <div className="space-y-2">
        <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-sky-400">
          <span>{index}</span>
          <span className="h-px w-8 bg-sky-400/50" />
          <span>{eyebrow}</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-bold tracking-tight">{title}</h2>
      </div>
      {subtitle && (
        <p className="text-sm text-slate-400 light:text-slate-600 max-w-md">{subtitle}</p>
      )}
    </div>
  );
}

function EmptyObservatoryCard({ title, subtitle }) {
  return (
    <div className="obs-surface rounded-[2rem] p-10 sm:p-14 text-center flex flex-col items-center gap-5">
      <div className="relative w-20 h-20 rounded-full border border-sky-400/30 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border border-dashed border-sky-400/40 animate-orbit-slow" />
        <Compass className="w-8 h-8 text-sky-300" />
      </div>
      <div className="space-y-1.5 max-w-lg">
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="text-sm text-slate-400 light:text-slate-600 leading-relaxed">{subtitle}</p>
      </div>
      <Link
        to="/admin"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full obs-pill font-mono text-xs uppercase tracking-wider text-sky-200 light:text-sky-800 hover:bg-sky-400/20 transition"
      >
        Configure in Admin Studio <ArrowUpRight className="w-4 h-4" />
      </Link>
    </div>
  );
}

export default function PublicPortfolio() {
  const { data } = usePortfolio();
  const { showToast } = useToast();
  const containerRef = useRef(null);

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    mobile: '',
    subject: '',
    message: '',
  });
  const [sending, setSending] = useState(false);

  const hasProfile = Boolean(data.profile.name || data.profile.headline || data.profile.about);

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
      });

      gsap.utils.toArray('.obs-section').forEach((sec) => {
        gsap.from(sec, {
          y: 36,
          opacity: 0,
          duration: 0.75,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sec,
            start: 'top 85%',
            once: true,
          },
        });
      });
    }, containerRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    const { publicKey, serviceId, templateId, recipientEmail } = data.emailjs || {};

    if (!publicKey || !serviceId || !templateId) {
      showToast(
        'EmailJS is not configured yet. Add your keys in Admin Studio → Contact & EmailJS.',
        'error'
      );
      return;
    }

    setSending(true);
    try {
      await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: formState.name,
          from_email: formState.email,
          mobile: formState.mobile || 'N/A',
          subject: formState.subject,
          message: formState.message,
          to_email: recipientEmail || data.contact.email || '',
        },
        { publicKey }
      );
      showToast('Transmission received! Your message has been sent.', 'success');
      setFormState({ name: '', email: '', mobile: '', subject: '', message: '' });
    } catch (err) {
      console.error(err);
      showToast('Transmission failed. Check your EmailJS settings in Admin Studio.', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div id="top" ref={containerRef} className="min-h-screen relative overflow-x-hidden">
      <SpaceCanvas />

      {/* Atmospheric nebula gradients + telemetry grid */}
      <div
        className="fixed inset-0 -z-20 bg-[radial-gradient(ellipse_65%_55%_at_12%_12%,rgba(56,189,248,0.16),transparent_60%),radial-gradient(ellipse_60%_50%_at_85%_25%,rgba(99,102,241,0.14),transparent_60%),linear-gradient(to_bottom,#02050d,#050b18,#02050d)] light:bg-[radial-gradient(ellipse_65%_55%_at_12%_12%,rgba(2,132,199,0.12),transparent_60%),linear-gradient(to_bottom,#f8fafc,#eef2ff,#f8fafc)] pointer-events-none"
        aria-hidden="true"
      />
      <div className="fixed inset-0 -z-10 space-grid pointer-events-none" aria-hidden="true" />

      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-36 pb-24 space-y-32">
        {/* HERO: ASYMMETRIC EDITORIAL OBSERVATORY */}
        <section className="min-h-[78vh] flex flex-col justify-between gap-12">
          <div className="max-w-3xl space-y-7">
            <div className="hero-stagger inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full obs-pill font-mono text-[11px] uppercase tracking-[0.2em] text-sky-200 light:text-sky-800">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{data.profile.availability || 'Observatory Ready // Zero Hardcoded Data'}</span>
            </div>

            <h1 className="hero-stagger text-5xl sm:text-7xl lg:text-[5.25rem] font-bold tracking-tight leading-[0.98]">
              {hasProfile ? (
                <>
                  <span className="block text-transparent bg-clip-text bg-gradient-to-r from-white via-sky-200 to-sky-400 light:from-slate-950 light:via-sky-800 light:to-blue-700">
                    {data.profile.name || 'Portfolio Owner'}
                  </span>
                  {data.profile.headline && (
                    <span className="block font-editorial italic font-normal text-4xl sm:text-6xl lg:text-[4.35rem] mt-3 text-sky-200/90 light:text-slate-700">
                      {data.profile.headline}
                    </span>
                  )}
                </>
              ) : (
                <>
                  Craft a{' '}
                  <span className="font-editorial italic font-normal text-sky-300 light:text-sky-700">
                    celestial
                  </span>{' '}
                  portfolio in minutes.
                </>
              )}
            </h1>

            <p className="hero-stagger text-base sm:text-lg text-slate-300/90 light:text-slate-600 max-w-2xl leading-relaxed">
              {data.profile.tagline ||
                'A reusable 3D portfolio architecture designed for students and creators. Open Admin Studio to publish your identity, projects, skills, resume, and live contact routing without touching code.'}
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#projects"
                className="btn-primary-obs inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full font-semibold text-sm"
              >
                Explore Work <ArrowUpRight className="w-4 h-4" />
              </a>

              {data.contact.resumeUrl ? (
                <a
                  href={data.contact.resumeUrl}
                  download={data.contact.resumeFileName || 'resume.pdf'}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full obs-surface text-sm font-semibold hover:border-sky-400/50 transition"
                >
                  <Download className="w-4 h-4 text-sky-300" />
                  Resume
                </a>
              ) : (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full obs-surface text-sm font-semibold hover:border-sky-400/50 transition"
                >
                  <Shield className="w-4 h-4 text-sky-300" />
                  Open Admin Studio
                </Link>
              )}
            </div>
          </div>

          {/* Telemetry Strip */}
          <div className="hero-stagger grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-slate-800/70 light:border-slate-300/80 font-mono text-xs">
            <div className="obs-surface rounded-2xl px-4 py-3.5">
              <span className="text-slate-400 block text-[10px] uppercase tracking-widest">Projects</span>
              <span className="text-xl font-bold text-sky-300 mt-0.5 block">
                {String(data.projects.length).padStart(2, '0')}
              </span>
            </div>
            <div className="obs-surface rounded-2xl px-4 py-3.5">
              <span className="text-slate-400 block text-[10px] uppercase tracking-widest">Tech Stack</span>
              <span className="text-xl font-bold text-sky-300 mt-0.5 block">
                {String(data.technologies.length).padStart(2, '0')}
              </span>
            </div>
            <div className="obs-surface rounded-2xl px-4 py-3.5">
              <span className="text-slate-400 block text-[10px] uppercase tracking-widest">Skills</span>
              <span className="text-xl font-bold text-sky-300 mt-0.5 block">
                {String(data.skills.length).padStart(2, '0')}
              </span>
            </div>
            <div className="obs-surface rounded-2xl px-4 py-3.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-slate-400 block text-[10px] uppercase tracking-widest">Sector</span>
                <span className="text-sm font-semibold truncate block mt-1">
                  {data.profile.location || 'Unconfigured'}
                </span>
              </div>
              <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
            </div>
          </div>
        </section>

        {/* 01 // ABOUT & WORKFLOW */}
        <section id="about" className="obs-section space-y-8 scroll-mt-28">
          <SectionHeader
            index="01"
            eyebrow="Dossier"
            title="About & Workflow"
            subtitle="Background, engineering rhythm, and active builds configured directly from the dashboard."
          />

          {hasProfile ? (
            <div className="grid lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 obs-surface rounded-[2rem] p-8 sm:p-10 space-y-5">
                <span className="font-mono text-xs uppercase tracking-widest text-sky-400">
                  Biography
                </span>
                <p className="text-base sm:text-lg text-slate-200 light:text-slate-800 leading-relaxed whitespace-pre-line">
                  {data.profile.about || data.profile.summary}
                </p>
                {data.profile.summary && data.profile.about && (
                  <p className="text-sm text-slate-400 pt-4 border-t border-slate-800/80">
                    {data.profile.summary}
                  </p>
                )}
              </div>

              <div className="lg:col-span-5 flex flex-col gap-6">
                <div className="obs-surface rounded-[2rem] p-7 space-y-3 flex-1">
                  <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-widest text-sky-300">
                    <Workflow className="w-4 h-4" />
                    <span>Development Workflow</span>
                  </div>
                  <p className="text-sm text-slate-300 light:text-slate-700 leading-relaxed">
                    {data.profile.currentWorkflow || 'No workflow configured yet.'}
                  </p>
                </div>

                <div className="obs-surface rounded-[2rem] p-7 space-y-2">
                  <span className="font-mono text-xs uppercase tracking-widest text-indigo-300 light:text-indigo-700">
                    Active Mission
                  </span>
                  <p className="text-base font-semibold">
                    {data.profile.ongoingFocus || 'Ready for your next build.'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <EmptyObservatoryCard
              title="Profile Dossier Empty"
              subtitle="Add your name, headline, About Me bio, location, and workflow in Admin Studio → Profile & About."
            />
          )}
        </section>

        {/* 02 // TECHNOLOGY STACK */}
        <section id="tech" className="obs-section space-y-8 scroll-mt-28">
          <SectionHeader
            index="02"
            eyebrow="Instruments"
            title="Technology Stack"
            subtitle="Interactive carousel of languages, frameworks, and cloud tools."
          />

          {data.technologies.length > 0 ? (
            <Swiper
              modules={[Autoplay, Pagination]}
              spaceBetween={20}
              slidesPerView={1}
              breakpoints={{ 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
              autoplay={{ delay: 3400, disableOnInteraction: false }}
              pagination={{ clickable: true }}
              className="pb-14"
            >
              {data.technologies.map((tech, idx) => (
                <SwiperSlide key={tech.id}>
                  <div className="obs-surface rounded-[1.75rem] p-7 h-full flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-sky-400/10 border border-sky-400/30 flex items-center justify-center overflow-hidden">
                        {tech.iconUrl ? (
                          <img src={tech.iconUrl} alt={tech.name} className="w-6 h-6 object-contain" />
                        ) : (
                          <Code2 className="w-5 h-5 text-sky-300" />
                        )}
                      </div>
                      <span className="font-mono text-xs text-slate-400">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-widest text-sky-400">
                        {tech.category || 'Core'}
                      </span>
                      <h3 className="text-xl font-bold mt-1">{tech.name}</h3>
                    </div>

                    <p className="text-sm text-slate-400 light:text-slate-600 leading-relaxed flex-1">
                      {tech.description || 'Configured in Admin Studio.'}
                    </p>

                    <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between font-mono text-xs">
                      <span className="text-slate-400">Tier</span>
                      <span className="text-sky-300">{tech.level || 'Intermediate'}</span>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            <EmptyObservatoryCard
              title="No Technologies Added"
              subtitle="Populate your stack in Admin Studio → Technologies to activate the carousel."
            />
          )}
        </section>

        {/* 03 // PROJECTS COVERFLOW */}
        <section id="projects" className="obs-section space-y-8 scroll-mt-28">
          <SectionHeader
            index="03"
            eyebrow="Archive"
            title="Selected Projects"
            subtitle="Swipe or click through shipped work, repositories, and live deployments."
          />

          {data.projects.length > 0 ? (
            <Swiper
              modules={[EffectCoverflow, Navigation, Pagination]}
              effect="coverflow"
              grabCursor
              centeredSlides
              slidesPerView={1}
              breakpoints={{ 768: { slidesPerView: 1.65 }, 1100: { slidesPerView: 2.1 } }}
              coverflowEffect={{ rotate: 10, stretch: 0, depth: 120, modifier: 1.2, slideShadows: false }}
              navigation
              pagination={{ clickable: true }}
              className="pb-14"
            >
              {data.projects.map((project) => (
                <SwiperSlide key={project.id}>
                  <article className="obs-surface rounded-[2rem] overflow-hidden flex flex-col h-full">
                    <div className="h-56 relative bg-gradient-to-br from-slate-900 via-sky-950/70 to-indigo-950/60 overflow-hidden">
                      {project.imageUrl ? (
                        <img
                          src={project.imageUrl}
                          alt={project.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Rocket className="w-12 h-12 text-sky-400/50" />
                        </div>
                      )}
                      {project.status && (
                        <span className="absolute top-4 left-4 px-3 py-1 rounded-full font-mono text-[10px] uppercase tracking-widest bg-slate-950/80 border border-sky-400/40 text-sky-200 backdrop-blur">
                          {project.status}
                        </span>
                      )}
                    </div>

                    <div className="p-7 flex flex-col gap-3.5 flex-1">
                      <span className="font-mono text-[11px] uppercase tracking-widest text-sky-400">
                        {project.category || 'Project'}
                      </span>
                      <h3 className="text-2xl font-bold">{project.title}</h3>
                      <p className="text-sm text-slate-300/85 light:text-slate-600 leading-relaxed flex-1">
                        {project.description}
                      </p>

                      {project.techStack && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {project.techStack
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean)
                            .map((tag) => (
                              <span
                                key={tag}
                                className="px-2.5 py-1 rounded-full font-mono text-[10px] bg-sky-400/10 text-sky-200 light:text-sky-800 border border-sky-400/25"
                              >
                                {tag}
                              </span>
                            ))}
                        </div>
                      )}

                      <div className="flex items-center gap-5 pt-4 mt-2 border-t border-slate-800/80 font-mono text-xs">
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-slate-300 hover:text-sky-300 transition"
                          >
                            <Github className="w-4 h-4" /> Source
                          </a>
                        )}
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-sky-300 hover:underline"
                          >
                            <ExternalLink className="w-4 h-4" /> Live Deployment
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            <EmptyObservatoryCard
              title="No Projects Published"
              subtitle="Add projects with thumbnails, live URLs, and GitHub links inside Admin Studio → Projects."
            />
          )}
        </section>

        {/* 04 // SKILLS */}
        <section id="skills" className="obs-section space-y-8 scroll-mt-28">
          <SectionHeader
            index="04"
            eyebrow="Capabilities"
            title="Core Skills"
            subtitle="Proficiency telemetry across engineering, design, and problem-solving."
          />

          {data.skills.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.skills.map((skill) => {
                const pct = Math.min(100, Math.max(0, Number(skill.level) || 0));
                return (
                  <div key={skill.id} className="obs-surface rounded-[1.5rem] p-6 space-y-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-widest text-sky-400">
                          {skill.category || 'General'}
                        </span>
                        <h3 className="text-lg font-semibold mt-0.5">{skill.name}</h3>
                      </div>
                      <span className="font-mono text-sm font-semibold text-sky-300">{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    {skill.description && (
                      <p className="text-xs text-slate-400 leading-relaxed">{skill.description}</p>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyObservatoryCard
              title="Skills Matrix Empty"
              subtitle="Add skills and proficiency levels in Admin Studio → Skills."
            />
          )}
        </section>

        {/* ACHIEVEMENTS & CERTIFICATIONS */}
        {(data.achievements.length > 0 || data.certifications.length > 0) && (
          <section className="obs-section grid md:grid-cols-2 gap-6">
            <div className="obs-surface rounded-[2rem] p-8 space-y-5">
              <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-widest text-sky-300">
                <Trophy className="w-4 h-4" />
                <span>Achievements</span>
              </div>
              <ul className="space-y-4">
                {data.achievements.map((item) => (
                  <li key={item.id} className="border-l border-sky-400/50 pl-4">
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="font-mono text-xs text-slate-400 mt-0.5">
                      {[item.issuer, item.date].filter(Boolean).join(' • ')}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="obs-surface rounded-[2rem] p-8 space-y-5">
              <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-widest text-indigo-300">
                <Award className="w-4 h-4" />
                <span>Certifications</span>
              </div>
              <ul className="space-y-4">
                {data.certifications.map((item) => (
                  <li key={item.id} className="border-l border-indigo-400/50 pl-4">
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="font-mono text-xs text-slate-400 mt-0.5">
                      {[item.issuer, item.date].filter(Boolean).join(' • ')}
                    </p>
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs text-sky-300 hover:underline mt-1"
                      >
                        Verify <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* 05 // CONTACT */}
        <section id="contact" className="obs-section space-y-8 scroll-mt-28">
          <SectionHeader
            index="05"
            eyebrow="Comms"
            title="Start a Conversation"
            subtitle="Messages route directly to the configured inbox via EmailJS."
          />

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 obs-surface rounded-[2rem] p-8 space-y-6">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-sky-300">
                <Layers className="w-4 h-4" />
                <span>Coordinates</span>
              </div>

              <div className="space-y-4 text-sm">
                {data.contact.email && (
                  <a href={`mailto:${data.contact.email}`} className="flex items-center gap-3 hover:text-sky-300 transition">
                    <Mail className="w-4 h-4 text-sky-400 shrink-0" />
                    <span className="truncate">{data.contact.email}</span>
                  </a>
                )}
                {data.contact.mobile && (
                  <a href={`tel:${data.contact.mobile}`} className="flex items-center gap-3 hover:text-sky-300 transition">
                    <Phone className="w-4 h-4 text-sky-400 shrink-0" />
                    <span>{data.contact.mobile}</span>
                  </a>
                )}
                {data.contact.whatsapp && (
                  <a
                    href={`https://wa.me/${data.contact.whatsapp.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 hover:text-sky-300 transition"
                  >
                    <MessageCircle className="w-4 h-4 text-sky-400 shrink-0" />
                    <span>WhatsApp</span>
                  </a>
                )}
                {data.contact.github && (
                  <a href={data.contact.github} target="_blank" rel="noreferrer" className="flex items-center gap-3 hover:text-sky-300 transition">
                    <Github className="w-4 h-4 text-sky-400 shrink-0" />
                    <span>GitHub</span>
                  </a>
                )}
                {data.contact.linkedin && (
                  <a href={data.contact.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-3 hover:text-sky-300 transition">
                    <Linkedin className="w-4 h-4 text-sky-400 shrink-0" />
                    <span>LinkedIn</span>
                  </a>
                )}
              </div>

              {!data.contact.email && !data.contact.github && !data.contact.linkedin && (
                <p className="text-xs text-slate-400 border-t border-slate-800/80 pt-4">
                  Add your contact links and EmailJS credentials inside Admin Studio → Contact & EmailJS.
                </p>
              )}
            </div>

            <form onSubmit={handleContactSubmit} className="lg:col-span-7 obs-surface rounded-[2rem] p-8 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="Your name *"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950/65 light:bg-white border border-slate-700/70 light:border-slate-300 text-sm focus:outline-none focus:border-sky-400 transition"
                />
                <input
                  required
                  type="email"
                  value={formState.email}
                  onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                  placeholder="Email address *"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950/65 light:bg-white border border-slate-700/70 light:border-slate-300 text-sm focus:outline-none focus:border-sky-400 transition"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  value={formState.mobile}
                  onChange={(e) => setFormState({ ...formState, mobile: e.target.value })}
                  placeholder="Mobile (optional)"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950/65 light:bg-white border border-slate-700/70 light:border-slate-300 text-sm focus:outline-none focus:border-sky-400 transition"
                />
                <input
                  required
                  value={formState.subject}
                  onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                  placeholder="Subject *"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950/65 light:bg-white border border-slate-700/70 light:border-slate-300 text-sm focus:outline-none focus:border-sky-400 transition"
                />
              </div>

              <textarea
                required
                rows={4}
                value={formState.message}
                onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                placeholder="Write your message *"
                className="w-full px-4 py-3 rounded-2xl bg-slate-950/65 light:bg-white border border-slate-700/70 light:border-slate-300 text-sm focus:outline-none focus:border-sky-400 transition resize-none"
              />

              <button
                type="submit"
                disabled={sending}
                className="btn-primary-obs inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-sm font-semibold disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {sending ? 'Transmitting...' : 'Send Transmission'}
              </button>
            </form>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 py-8 px-4 text-center font-mono text-xs text-slate-500">
        {data.profile.name ? `© ${new Date().getFullYear()} ${data.profile.name}` : 'ASTRAL // OBSERVATORY'} · THREE.JS · GSAP · LENIS · FIREBASE
      </footer>
    </div>
  );
}
