import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
} from 'firebase/auth';
import {
  ArrowLeft,
  Award,
  Code2,
  Database,
  LogOut,
  Mail,
  Plus,
  Rocket,
  Save,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import {
  clearFirebaseConfig,
  getFirebaseServices,
  getSavedFirebaseConfig,
  resetFirebaseInstance,
  saveFirebaseConfig,
} from '../lib/firebase';
import {
  getLocalAdmin,
  setLocalAdmin,
  uploadAssetFile,
  verifyLocalAdmin,
} from '../lib/storage';

const TABS = [
  { id: 'profile', label: 'Profile & About', icon: User },
  { id: 'tech', label: 'Technologies', icon: Code2 },
  { id: 'projects', label: 'Projects', icon: Rocket },
  { id: 'skills', label: 'Skills', icon: Sparkles },
  { id: 'awards', label: 'Achievements & Certs', icon: Award },
  { id: 'contact', label: 'Contact & EmailJS', icon: Mail },
  { id: 'settings', label: 'Firebase & Security', icon: Settings },
];

export default function AdminDashboard() {
  const { data, source, updateData } = usePortfolio();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('profile');
  const [draft, setDraft] = useState(data);
  const [saving, setSaving] = useState(false);

  const fb = getFirebaseServices();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [localAdminExists, setLocalAdminExists] = useState(() => Boolean(getLocalAdmin()));
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  const [fbForm, setFbForm] = useState(() => {
    return (
      getSavedFirebaseConfig() || {
        apiKey: '',
        authDomain: '',
        projectId: '',
        storageBucket: '',
        messagingSenderId: '',
        appId: '',
      }
    );
  });

  const [credUpdate, setCredUpdate] = useState({ username: '', newPassword: '' });
  const [newTech, setNewTech] = useState({ name: '', category: '', level: 'Intermediate', description: '', iconUrl: '' });
  const [newSkill, setNewSkill] = useState({ name: '', category: '', level: 80, description: '' });
  const [newProject, setNewProject] = useState({
    title: '',
    category: '',
    status: 'Completed',
    techStack: '',
    description: '',
    imageUrl: '',
    githubUrl: '',
    liveUrl: '',
  });
  const [newAchievement, setNewAchievement] = useState({ title: '', issuer: '', date: '', description: '' });
  const [newCert, setNewCert] = useState({ title: '', issuer: '', date: '', url: '' });

  useEffect(() => {
    setDraft(data);
  }, [data]);

  useEffect(() => {
    if (fb) {
      const unsub = onAuthStateChanged(fb.auth, (user) => {
        setIsAuthenticated(Boolean(user));
        setAuthReady(true);
      });
      return () => unsub();
    } else {
      setIsAuthenticated(sessionStorage.getItem('space_portfolio_local_session') === '1');
      setAuthReady(true);
    }
  }, [fb]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      if (fb) {
        if (isRegisterMode) {
          await createUserWithEmailAndPassword(fb.auth, loginForm.username, loginForm.password);
          showToast('Firebase admin account created.', 'success');
        } else {
          await signInWithEmailAndPassword(fb.auth, loginForm.username, loginForm.password);
          showToast('Signed in to Admin Studio.', 'success');
        }
      } else if (!localAdminExists) {
        await setLocalAdmin(loginForm.username, loginForm.password);
        setLocalAdminExists(true);
        sessionStorage.setItem('space_portfolio_local_session', '1');
        setIsAuthenticated(true);
        showToast('Local admin created. Connect Firebase anytime in Settings.', 'success');
      } else {
        const ok = await verifyLocalAdmin(loginForm.username, loginForm.password);
        if (!ok) return showToast('Invalid credentials.', 'error');
        sessionStorage.setItem('space_portfolio_local_session', '1');
        setIsAuthenticated(true);
        showToast('Welcome back to Admin Studio.', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Authentication failed.', 'error');
    }
  };

  const handleLogout = async () => {
    if (fb) await signOut(fb.auth);
    else {
      sessionStorage.removeItem('space_portfolio_local_session');
      setIsAuthenticated(false);
    }
    showToast('Signed out.', 'info');
  };

  const handleSaveAll = async (next = draft) => {
    setSaving(true);
    try {
      const res = await updateData(next);
      showToast(
        res.savedTo === 'firebase' ? 'Published live to Firestore.' : 'Saved in Local Mode.',
        'success'
      );
    } catch (err) {
      showToast(err.message || 'Failed to save.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (file, onDone, folder) => {
    if (!file) return;
    try {
      const res = await uploadAssetFile(file, folder);
      onDone(res);
      showToast(`Uploaded ${file.name}`, 'success');
    } catch (err) {
      showToast(err.message || 'Upload failed.', 'error');
    }
  };

  const handleSaveFirebaseConfig = async (e) => {
    e.preventDefault();
    saveFirebaseConfig(fbForm);
    await resetFirebaseInstance();
    showToast('Firebase config saved. Reconnecting...', 'success');
    setTimeout(() => window.location.reload(), 600);
  };

  const handleDisconnectFirebase = async () => {
    clearFirebaseConfig();
    await resetFirebaseInstance();
    showToast('Disconnected Firebase.', 'info');
    setTimeout(() => window.location.reload(), 500);
  };

  const handleUpdateCredentials = async (e) => {
    e.preventDefault();
    if (!credUpdate.newPassword || credUpdate.newPassword.length < 6) {
      return showToast('Password must be at least 6 characters.', 'error');
    }
    try {
      if (fb && fb.auth.currentUser) {
        await updatePassword(fb.auth.currentUser, credUpdate.newPassword);
        showToast('Firebase password updated.', 'success');
      } else {
        const currentUsername = credUpdate.username || getLocalAdmin()?.username || 'admin';
        await setLocalAdmin(currentUsername, credUpdate.newPassword);
        showToast('Local credentials updated.', 'success');
      }
      setCredUpdate({ username: '', newPassword: '' });
    } catch (err) {
      showToast(err.message || 'Update failed.', 'error');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#02050d] flex items-center justify-center font-mono text-xs uppercase tracking-widest text-sky-300">
        Loading Admin Studio...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#02050d] text-slate-100 flex items-center justify-center px-4 py-12 relative overflow-hidden">
        <div className="fixed inset-0 space-grid pointer-events-none" />
        <div className="w-full max-w-md obs-surface rounded-[2rem] p-8 space-y-6 relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl obs-pill flex items-center justify-center text-sky-300">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold">
                  {fb ? (isRegisterMode ? 'Create Admin' : 'Studio Sign In') : localAdminExists ? 'Studio Sign In' : 'First-Time Setup'}
                </h1>
                <p className="font-mono text-[11px] text-slate-400">
                  {fb ? 'Firebase Auth' : 'Local Mode'}
                </p>
              </div>
            </div>
            <Link to="/" className="font-mono text-xs text-sky-300 hover:underline flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Site
            </Link>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <Field
              label={fb ? 'Admin Email' : 'Username'}
              type={fb ? 'email' : 'text'}
              value={loginForm.username}
              onChange={(v) => setLoginForm({ ...loginForm, username: v })}
              placeholder={fb ? 'you@gmail.com' : 'Choose username'}
              required
            />
            <Field
              label="Password"
              type="password"
              value={loginForm.password}
              onChange={(v) => setLoginForm({ ...loginForm, password: v })}
              placeholder="Minimum 6 characters"
              required
            />
            <button type="submit" className="btn-primary-obs w-full py-3.5 rounded-full text-sm font-semibold">
              {fb ? (isRegisterMode ? 'Create Account' : 'Sign In') : localAdminExists ? 'Unlock Studio' : 'Create Admin & Enter'}
            </button>
          </form>

          {fb && (
            <button
              onClick={() => setIsRegisterMode((v) => !v)}
              className="w-full text-center font-mono text-xs text-sky-300 hover:underline"
            >
              {isRegisterMode ? 'Already have an account? Sign in' : 'First time? Create Firebase admin'}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#02050d] text-slate-100">
      <header className="border-b border-slate-800/80 bg-[#050b18]/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-sky-300" />
            <span className="font-display font-bold text-sm sm:text-base">Admin Studio</span>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[10px] uppercase tracking-widest obs-pill text-sky-200">
              <Database className="w-3 h-3" />
              {source === 'firebase' ? 'Firestore Live' : 'Local Mode'}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-700/80 text-xs font-mono hover:border-sky-400/50 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> View Site
            </Link>
            <button
              onClick={() => handleSaveAll(draft)}
              disabled={saving}
              className="btn-primary-obs inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-bold disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Publish'}
            </button>
            <button
              onClick={handleLogout}
              className="p-2 rounded-full border border-slate-700/80 text-slate-400 hover:text-rose-400 transition"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3 flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium whitespace-nowrap transition ${
                  active
                    ? 'obs-pill text-sky-200'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/70'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </aside>

        <section className="lg:col-span-9 space-y-6">
          {activeTab === 'profile' && (
            <div className="obs-surface rounded-[2rem] p-7 sm:p-8 space-y-5">
              <h2 className="text-xl font-bold">Profile & About</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Full Name / Brand" value={draft.profile.name} onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, name: v } })} />
                <Field label="Headline" value={draft.profile.headline} onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, headline: v } })} />
                <Field label="Availability Badge" value={draft.profile.availability} onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, availability: v } })} />
                <Field label="Location" value={draft.profile.location} onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, location: v } })} />
              </div>
              <Field label="Hero Tagline" value={draft.profile.tagline} onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, tagline: v } })} />
              <TextArea label="About Me" rows={4} value={draft.profile.about} onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, about: v } })} />
              <TextArea label="Current Workflow" rows={3} value={draft.profile.currentWorkflow} onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, currentWorkflow: v } })} />
              <Field label="Ongoing Focus" value={draft.profile.ongoingFocus} onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, ongoingFocus: v } })} />
            </div>
          )}

          {activeTab === 'tech' && (
            <div className="space-y-6">
              <div className="obs-surface rounded-[2rem] p-7 sm:p-8 space-y-4">
                <h2 className="text-xl font-bold">Add Technology</h2>
                <div className="grid sm:grid-cols-3 gap-4">
                  <Field label="Name *" value={newTech.name} onChange={(v) => setNewTech({ ...newTech, name: v })} />
                  <Field label="Category" value={newTech.category} onChange={(v) => setNewTech({ ...newTech, category: v })} />
                  <Field label="Level" value={newTech.level} onChange={(v) => setNewTech({ ...newTech, level: v })} />
                </div>
                <Field label="Icon URL" value={newTech.iconUrl} onChange={(v) => setNewTech({ ...newTech, iconUrl: v })} />
                <Field label="Description" value={newTech.description} onChange={(v) => setNewTech({ ...newTech, description: v })} />
                <button
                  onClick={() => {
                    if (!newTech.name.trim()) return showToast('Technology name required.', 'error');
                    const next = { ...draft, technologies: [...draft.technologies, { ...newTech, id: `${Date.now()}` }] };
                    setDraft(next);
                    setNewTech({ name: '', category: '', level: 'Intermediate', description: '', iconUrl: '' });
                    handleSaveAll(next);
                  }}
                  className="btn-primary-obs inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold"
                >
                  <Plus className="w-4 h-4" /> Add Technology
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {draft.technologies.map((tech) => (
                  <div key={tech.id} className="obs-surface rounded-2xl p-5 flex justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{tech.name}</h3>
                      <p className="font-mono text-xs text-sky-300">{tech.category} · {tech.level}</p>
                      <p className="text-xs text-slate-400 mt-1">{tech.description}</p>
                    </div>
                    <button
                      onClick={() => {
                        const next = { ...draft, technologies: draft.technologies.filter((t) => t.id !== tech.id) };
                        setDraft(next);
                        handleSaveAll(next);
                      }}
                      className="text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="obs-surface rounded-[2rem] p-7 sm:p-8 space-y-4">
                <h2 className="text-xl font-bold">Add Project</h2>
                <div className="grid sm:grid-cols-3 gap-4">
                  <Field label="Title *" value={newProject.title} onChange={(v) => setNewProject({ ...newProject, title: v })} />
                  <Field label="Category" value={newProject.category} onChange={(v) => setNewProject({ ...newProject, category: v })} />
                  <Field label="Status" value={newProject.status} onChange={(v) => setNewProject({ ...newProject, status: v })} />
                </div>
                <Field label="Tech Stack (comma-separated)" value={newProject.techStack} onChange={(v) => setNewProject({ ...newProject, techStack: v })} />
                <TextArea label="Description *" rows={3} value={newProject.description} onChange={(v) => setNewProject({ ...newProject, description: v })} />
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="GitHub URL" value={newProject.githubUrl} onChange={(v) => setNewProject({ ...newProject, githubUrl: v })} />
                  <Field label="Live URL" value={newProject.liveUrl} onChange={(v) => setNewProject({ ...newProject, liveUrl: v })} />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex-1 min-w-[220px]">
                    <Field label="Thumbnail URL" value={newProject.imageUrl} onChange={(v) => setNewProject({ ...newProject, imageUrl: v })} />
                  </div>
                  <label className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-700 text-xs font-mono cursor-pointer hover:border-sky-400/60">
                    <Upload className="w-4 h-4 text-sky-300" /> Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUpload(e.target.files?.[0], (res) => setNewProject({ ...newProject, imageUrl: res.url }), 'projects')}
                    />
                  </label>
                </div>
                <button
                  onClick={() => {
                    if (!newProject.title.trim()) return showToast('Project title required.', 'error');
                    const next = { ...draft, projects: [...draft.projects, { ...newProject, id: `${Date.now()}` }] };
                    setDraft(next);
                    setNewProject({ title: '', category: '', status: 'Completed', techStack: '', description: '', imageUrl: '', githubUrl: '', liveUrl: '' });
                    handleSaveAll(next);
                  }}
                  className="btn-primary-obs inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold"
                >
                  <Plus className="w-4 h-4" /> Publish Project
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {draft.projects.map((p) => (
                  <div key={p.id} className="obs-surface rounded-2xl p-5 flex justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{p.title}</h3>
                      <p className="font-mono text-xs text-sky-300">{p.category} · {p.status}</p>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{p.description}</p>
                    </div>
                    <button
                      onClick={() => {
                        const next = { ...draft, projects: draft.projects.filter((i) => i.id !== p.id) };
                        setDraft(next);
                        handleSaveAll(next);
                      }}
                      className="text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'skills' && (
            <div className="space-y-6">
              <div className="obs-surface rounded-[2rem] p-7 sm:p-8 space-y-4">
                <h2 className="text-xl font-bold">Add Skill</h2>
                <div className="grid sm:grid-cols-3 gap-4">
                  <Field label="Name *" value={newSkill.name} onChange={(v) => setNewSkill({ ...newSkill, name: v })} />
                  <Field label="Category" value={newSkill.category} onChange={(v) => setNewSkill({ ...newSkill, category: v })} />
                  <Field label="Level (0–100)" type="number" value={newSkill.level} onChange={(v) => setNewSkill({ ...newSkill, level: v })} />
                </div>
                <Field label="Description" value={newSkill.description} onChange={(v) => setNewSkill({ ...newSkill, description: v })} />
                <button
                  onClick={() => {
                    if (!newSkill.name.trim()) return showToast('Skill name required.', 'error');
                    const next = { ...draft, skills: [...draft.skills, { ...newSkill, id: `${Date.now()}` }] };
                    setDraft(next);
                    setNewSkill({ name: '', category: '', level: 80, description: '' });
                    handleSaveAll(next);
                  }}
                  className="btn-primary-obs inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold"
                >
                  <Plus className="w-4 h-4" /> Add Skill
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {draft.skills.map((s) => (
                  <div key={s.id} className="obs-surface rounded-2xl p-5 flex justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{s.name} — {s.level}%</h3>
                      <p className="font-mono text-xs text-sky-300">{s.category}</p>
                    </div>
                    <button
                      onClick={() => {
                        const next = { ...draft, skills: draft.skills.filter((i) => i.id !== s.id) };
                        setDraft(next);
                        handleSaveAll(next);
                      }}
                      className="text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'awards' && (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="obs-surface rounded-[2rem] p-7 space-y-4">
                <h2 className="text-lg font-bold">Achievements</h2>
                <Field label="Title *" value={newAchievement.title} onChange={(v) => setNewAchievement({ ...newAchievement, title: v })} />
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Issuer" value={newAchievement.issuer} onChange={(v) => setNewAchievement({ ...newAchievement, issuer: v })} />
                  <Field label="Date" value={newAchievement.date} onChange={(v) => setNewAchievement({ ...newAchievement, date: v })} />
                </div>
                <button
                  onClick={() => {
                    if (!newAchievement.title.trim()) return;
                    const next = { ...draft, achievements: [...draft.achievements, { ...newAchievement, id: `${Date.now()}` }] };
                    setDraft(next);
                    setNewAchievement({ title: '', issuer: '', date: '', description: '' });
                    handleSaveAll(next);
                  }}
                  className="btn-primary-obs inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
                <div className="space-y-2 pt-2">
                  {draft.achievements.map((a) => (
                    <div key={a.id} className="flex justify-between items-center text-sm bg-slate-950/50 rounded-xl px-3.5 py-2.5">
                      <span>{a.title}</span>
                      <button
                        onClick={() => {
                          const next = { ...draft, achievements: draft.achievements.filter((i) => i.id !== a.id) };
                          setDraft(next);
                          handleSaveAll(next);
                        }}
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="obs-surface rounded-[2rem] p-7 space-y-4">
                <h2 className="text-lg font-bold">Certifications</h2>
                <Field label="Title *" value={newCert.title} onChange={(v) => setNewCert({ ...newCert, title: v })} />
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Issuer" value={newCert.issuer} onChange={(v) => setNewCert({ ...newCert, issuer: v })} />
                  <Field label="Date" value={newCert.date} onChange={(v) => setNewCert({ ...newCert, date: v })} />
                </div>
                <Field label="URL" value={newCert.url} onChange={(v) => setNewCert({ ...newCert, url: v })} />
                <button
                  onClick={() => {
                    if (!newCert.title.trim()) return;
                    const next = { ...draft, certifications: [...draft.certifications, { ...newCert, id: `${Date.now()}` }] };
                    setDraft(next);
                    setNewCert({ title: '', issuer: '', date: '', url: '' });
                    handleSaveAll(next);
                  }}
                  className="btn-primary-obs inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
                <div className="space-y-2 pt-2">
                  {draft.certifications.map((c) => (
                    <div key={c.id} className="flex justify-between items-center text-sm bg-slate-950/50 rounded-xl px-3.5 py-2.5">
                      <span>{c.title}</span>
                      <button
                        onClick={() => {
                          const next = { ...draft, certifications: draft.certifications.filter((i) => i.id !== c.id) };
                          setDraft(next);
                          handleSaveAll(next);
                        }}
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-6">
              <div className="obs-surface rounded-[2rem] p-7 sm:p-8 space-y-4">
                <h2 className="text-xl font-bold">Contact & Resume</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Email" value={draft.contact.email} onChange={(v) => setDraft({ ...draft, contact: { ...draft.contact, email: v } })} />
                  <Field label="Mobile" value={draft.contact.mobile} onChange={(v) => setDraft({ ...draft, contact: { ...draft.contact, mobile: v } })} />
                  <Field label="WhatsApp" value={draft.contact.whatsapp} onChange={(v) => setDraft({ ...draft, contact: { ...draft.contact, whatsapp: v } })} />
                  <Field label="GitHub" value={draft.contact.github} onChange={(v) => setDraft({ ...draft, contact: { ...draft.contact, github: v } })} />
                  <Field label="LinkedIn" value={draft.contact.linkedin} onChange={(v) => setDraft({ ...draft, contact: { ...draft.contact, linkedin: v } })} />
                  <Field label="Website" value={draft.contact.website} onChange={(v) => setDraft({ ...draft, contact: { ...draft.contact, website: v } })} />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex-1 min-w-[220px]">
                    <Field label="Resume URL or Upload" value={draft.contact.resumeUrl} onChange={(v) => setDraft({ ...draft, contact: { ...draft.contact, resumeUrl: v } })} />
                  </div>
                  <label className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-700 text-xs font-mono cursor-pointer hover:border-sky-400/60">
                    <Upload className="w-4 h-4 text-sky-300" /> Upload PDF
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="hidden"
                      onChange={(e) =>
                        handleUpload(
                          e.target.files?.[0],
                          (res) => setDraft({ ...draft, contact: { ...draft.contact, resumeUrl: res.url, resumeFileName: res.fileName } }),
                          'resume'
                        )
                      }
                    />
                  </label>
                </div>
              </div>

              <div className="obs-surface rounded-[2rem] p-7 sm:p-8 space-y-4">
                <h2 className="text-xl font-bold">EmailJS Settings</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Public Key" value={draft.emailjs.publicKey} onChange={(v) => setDraft({ ...draft, emailjs: { ...draft.emailjs, publicKey: v } })} />
                  <Field label="Service ID" value={draft.emailjs.serviceId} onChange={(v) => setDraft({ ...draft, emailjs: { ...draft.emailjs, serviceId: v } })} />
                  <Field label="Template ID" value={draft.emailjs.templateId} onChange={(v) => setDraft({ ...draft, emailjs: { ...draft.emailjs, templateId: v } })} />
                  <Field label="Recipient Gmail" value={draft.emailjs.recipientEmail} onChange={(v) => setDraft({ ...draft, emailjs: { ...draft.emailjs, recipientEmail: v } })} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <form onSubmit={handleSaveFirebaseConfig} className="obs-surface rounded-[2rem] p-7 sm:p-8 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h2 className="text-xl font-bold">Firebase Cloud Setup</h2>
                  {fb && (
                    <button type="button" onClick={handleDisconnectFirebase} className="text-xs text-rose-400 hover:underline">
                      Disconnect
                    </button>
                  )}
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="apiKey" value={fbForm.apiKey} onChange={(v) => setFbForm({ ...fbForm, apiKey: v })} required />
                  <Field label="authDomain" value={fbForm.authDomain} onChange={(v) => setFbForm({ ...fbForm, authDomain: v })} required />
                  <Field label="projectId" value={fbForm.projectId} onChange={(v) => setFbForm({ ...fbForm, projectId: v })} required />
                  <Field label="storageBucket" value={fbForm.storageBucket} onChange={(v) => setFbForm({ ...fbForm, storageBucket: v })} />
                  <Field label="messagingSenderId" value={fbForm.messagingSenderId} onChange={(v) => setFbForm({ ...fbForm, messagingSenderId: v })} />
                  <Field label="appId" value={fbForm.appId} onChange={(v) => setFbForm({ ...fbForm, appId: v })} required />
                </div>
                <button type="submit" className="btn-primary-obs inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold">
                  <Database className="w-4 h-4" /> Save & Connect
                </button>
              </form>

              <form onSubmit={handleUpdateCredentials} className="obs-surface rounded-[2rem] p-7 sm:p-8 space-y-4">
                <h2 className="text-xl font-bold">Update Credentials</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {!fb && (
                    <Field label="New Username" value={credUpdate.username} onChange={(v) => setCredUpdate({ ...credUpdate, username: v })} placeholder="Leave blank to keep" />
                  )}
                  <Field label="New Password (min 6 chars)" type="password" value={credUpdate.newPassword} onChange={(v) => setCredUpdate({ ...credUpdate, newPassword: v })} />
                </div>
                <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full obs-pill text-sky-200 text-sm font-semibold">
                  <Shield className="w-4 h-4" /> Update Password
                </button>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder = '', type = 'text', required = false }) {
  return (
    <div>
      <label className="font-mono text-[11px] uppercase tracking-wider text-slate-400 block mb-1.5">{label}</label>
      <input
        required={required}
        type={type}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 rounded-2xl bg-slate-950/65 border border-slate-700/70 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400 transition"
      />
    </div>
  );
}

function TextArea({ label, value, onChange, placeholder = '', rows = 3 }) {
  return (
    <div>
      <label className="font-mono text-[11px] uppercase tracking-wider text-slate-400 block mb-1.5">{label}</label>
      <textarea
        rows={rows}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 rounded-2xl bg-slate-950/65 border border-slate-700/70 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400 transition resize-none"
      />
    </div>
  );
}
