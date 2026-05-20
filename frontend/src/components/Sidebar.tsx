"use client";

import React from 'react';
import { LayoutDashboard, ShieldAlert, Activity, Settings, Plus, FileText } from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

export default function Sidebar({ currentView, onViewChange }: SidebarProps) {
  return (
    <aside style={styles.sidebar} className="glass">
      <div style={styles.logoContainer}>
        <div style={styles.logoIcon}>
          <Activity size={24} color="white" />
        </div>
        <div style={styles.logoTexts}>
          <h1 style={styles.logoText}>MedAgent</h1>
          <span style={styles.logoSub}>Intelligence Artificielle</span>
        </div>
      </div>

      <button className="btn-primary" style={styles.newChatBtn} onClick={() => onViewChange('dashboard')}>
        <Plus size={18} />
        <span>Nouveau Cas</span>
      </button>

      <nav style={styles.nav}>
        <div style={styles.navSection}>
          <p style={styles.sectionTitle}>Analyse</p>
          <button 
            onClick={() => onViewChange('dashboard')} 
            style={{...styles.navLink, ...(currentView === 'dashboard' ? styles.activeLink : {})}}
          >
            <LayoutDashboard size={18} />
            <span>Diagnostic</span>
          </button>
          <button 
            onClick={() => onViewChange('documents')} 
            style={{...styles.navLink, ...(currentView === 'documents' ? styles.activeLink : {})}}
          >
            <FileText size={18} />
            <span>Documents</span>
          </button>
          <button 
            onClick={() => onViewChange('critical')} 
            style={{...styles.navLink, ...(currentView === 'critical' ? styles.activeLink : {})}}
          >
            <ShieldAlert size={18} />
            <span>Surveillance</span>
          </button>
        </div>

        <div style={styles.navSection}>
          <p style={styles.sectionTitle}>Configuration</p>
          <button 
            onClick={() => onViewChange('settings')} 
            style={{...styles.navLink, ...(currentView === 'settings' ? styles.activeLink : {})}}
          >
            <Settings size={18} />
            <span>Paramètres</span>
          </button>
        </div>
      </nav>

      <div style={styles.statusCard}>
        <div style={styles.statusHeader}>
          <div className="pulse-soft" style={styles.pulseDot}></div>
          <span style={styles.statusTitle}>Local Host</span>
        </div>
        <div style={styles.statusBadge}>Ollama Active</div>
      </div>
    </aside>
  );
}

const styles: Record<string, React.CSSProperties> = {
  sidebar: {
    width: '260px',
    height: '100vh',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    padding: '32px 20px',
    position: 'fixed',
    left: 0,
    top: 0,
    zIndex: 100,
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    marginBottom: '40px',
  },
  logoIcon: {
    width: '42px',
    height: '42px',
    borderRadius: '12px',
    background: 'var(--medical-gradient)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8px 16px rgba(14, 165, 233, 0.2)',
  },
  logoTexts: { display: 'flex', flexDirection: 'column' },
  logoText: {
    fontSize: '22px',
    fontWeight: '800',
    color: 'var(--foreground)',
    letterSpacing: '-1px',
    lineHeight: 1,
  },
  logoSub: { fontSize: '10px', color: 'var(--muted)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px' },
  newChatBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    marginBottom: '40px',
    border: 'none',
    cursor: 'pointer',
  },
  nav: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '32px',
  },
  navSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  sectionTitle: {
    fontSize: '11px',
    fontWeight: '700',
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: '1.5px',
    marginBottom: '8px',
    paddingLeft: '12px',
  },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    padding: '12px 16px',
    borderRadius: '12px',
    color: 'var(--muted)',
    fontWeight: '600',
    fontSize: '14px',
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
  },
  activeLink: {
    backgroundColor: '#eff6ff',
    color: 'var(--primary)',
  },
  statusCard: {
    marginTop: 'auto',
    padding: '20px',
    borderRadius: '16px',
    backgroundColor: 'rgba(14, 165, 233, 0.05)',
    border: '1px solid rgba(14, 165, 233, 0.1)',
  },
  statusHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '12px',
  },
  pulseDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    backgroundColor: 'var(--secondary)',
    boxShadow: '0 0 0 4px rgba(16, 185, 129, 0.2)',
  },
  statusTitle: {
    fontSize: '14px',
    fontWeight: '700',
    color: 'var(--foreground)',
  },
  statusBadge: {
    fontSize: '11px',
    fontWeight: '700',
    color: 'var(--primary)',
    backgroundColor: 'rgba(14, 165, 233, 0.1)',
    padding: '4px 10px',
    borderRadius: '20px',
    display: 'inline-block',
  },
};
