import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Moon, Orbit, Shield, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { usePortfolio } from '../context/PortfolioContext';

const navLinks = [
  { label: '01 About', href: '#about' },
  { label: '02 Stack', href: '#tech' },
  { label: '03 Work', href: '#projects' },
  { label: '04 Skills', href: '#skills' },
  { label: '05 Contact', href: '#contact' },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { data } = usePortfolio();
  const [open, setOpen] = useState(false);

  const brand = data.profile.name?.trim() || 'ASTRAL // LAB';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 pt-5">
      <div className="max-w-7xl mx-auto obs-surface rounded-full px-5 sm:px-7 h-16 flex items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-3 font-display font-semibold tracking-tight text-sm sm:text-base">
          <span className="relative w-9 h-9 rounded-full bg-sky-400/15 border border-sky-400/40 flex items-center justify-center text-sky-300">
            <Orbit className="w-4 h-4 animate-orbit-slow" />
          </span>
          <span className="truncate max-w-[170px] sm:max-w-none">{brand}</span>
        </a>

        <nav className="hidden lg:flex items-center gap-7 font-mono text-xs tracking-wider uppercase">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-slate-300 light:text-slate-700 hover:text-sky-300 transition"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleTheme}
            className="w-9 h-9 rounded-full border border-slate-700/70 light:border-slate-300 flex items-center justify-center hover:border-sky-400/60 hover:text-sky-300 transition"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link
            to="/admin"
            className="hidden sm:inline-flex items-center gap-2 px-4 h-9 rounded-full obs-pill text-sky-200 light:text-sky-800 font-mono text-xs tracking-wide hover:bg-sky-400/20 transition"
          >
            <Shield className="w-3.5 h-3.5" />
            Admin Studio
          </Link>

          <button
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden w-9 h-9 rounded-full border border-slate-700/70 flex items-center justify-center"
            aria-label="Toggle menu"
          >
            {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden max-w-7xl mx-auto mt-2.5 obs-surface rounded-3xl p-4 flex flex-col gap-1.5">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="px-4 py-2.5 rounded-2xl hover:bg-sky-400/10 font-mono text-xs uppercase tracking-wider"
            >
              {item.label}
            </a>
          ))}
          <Link
            to="/admin"
            onClick={() => setOpen(false)}
            className="mt-1 px-4 py-2.5 rounded-2xl obs-pill text-sky-200 font-mono text-xs uppercase tracking-wider inline-flex items-center gap-2"
          >
            <Shield className="w-4 h-4" />
            Open Admin Studio
          </Link>
        </div>
      )}
    </header>
  );
}
