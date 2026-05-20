"use client";

import React, { useState } from 'react';
import { Settings, Server, Cpu, Database, Save, Globe, Lock, Shield } from 'lucide-react';

export default function SettingsView() {
  const [config, setConfig] = useState({
    ollamaUrl: 'http://localhost:11434',
    model: 'llama3',
    temperature: 0.2,
    agentSteps: true,
    localLogging: true
  });

  return (
    <div style={styles.container} className="fade-in">
      <div style={styles.header}>
        <h2 style={styles.title}>Paramètres Système</h2>
        <p style={styles.subtitle}>Configurez votre infrastructure locale et les préférences de l'IA.</p>
      </div>

      <div style={styles.grid}>
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <Server size={20} color="var(--primary)" />
            <h3 style={styles.sectionTitle}>Connexion Ollama</h3>
          </div>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>URL du Serveur</label>
            <input 
              style={styles.input} 
              value={config.ollamaUrl}
              onChange={(e) => setConfig({...config, ollamaUrl: e.target.value})}
            />
            <p style={styles.fieldHint}>Par défaut: http://localhost:11434</p>
          </div>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Modèle de Langage</label>
            <select 
              style={styles.select}
              value={config.model}
              onChange={(e) => setConfig({...config, model: e.target.value})}
            >
              <option value="llama3">Llama 3 (8B)</option>
              <option value="mistral">Mistral (7B)</option>
              <option value="medllama">MedLlama (Spécialisé)</option>
            </select>
          </div>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <Cpu size={20} color="var(--primary)" />
            <h3 style={styles.sectionTitle}>Configuration Agents</h3>
          </div>
          <div style={styles.toggleRow}>
            <div style={styles.toggleInfo}>
              <p style={styles.toggleLabel}>Validation par Agent Supérieur</p>
              <p style={styles.toggleHint}>Active une étape finale de vérification critique.</p>
            </div>
            <input type="checkbox" checked={config.agentSteps} onChange={() => {}} />
          </div>
          <div style={styles.toggleRow}>
            <div style={styles.toggleInfo}>
              <p style={styles.toggleLabel}>Journalisation locale</p>
              <p style={styles.toggleHint}>Stocke les audits dans le dossier /logs.</p>
            </div>
            <input type="checkbox" checked={config.localLogging} onChange={() => {}} />
          </div>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <Database size={20} color="var(--primary)" />
            <h3 style={styles.sectionTitle}>Base de Connaissances</h3>
          </div>
          <p style={styles.text}>Vecteur Database: <strong>ChromaDB</strong></p>
          <p style={styles.text}>Localisation: <code>./chroma_db</code></p>
          <button style={styles.secondaryBtn}>Réindexer toute la base</button>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <Shield size={20} color="var(--primary)" />
            <h3 style={styles.sectionTitle}>Confidentialité</h3>
          </div>
          <div style={styles.privacyBadge}>
            <Lock size={16} />
            <span>Mode 100% Hors-ligne</span>
          </div>
          <p style={styles.fieldHint}>Aucune donnée n'est envoyée à des serveurs tiers.</p>
        </div>
      </div>

      <div style={styles.footer}>
        <button style={styles.saveBtn}>
          <Save size={18} />
          Sauvegarder les changements
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { display: 'flex', flexDirection: 'column', gap: '32px' },
  header: { marginBottom: '8px' },
  title: { fontSize: '24px', fontWeight: '700', marginBottom: '8px' },
  subtitle: { fontSize: '14px', color: 'var(--muted)' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' },
  section: { backgroundColor: 'white', padding: '24px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '20px' },
  sectionHeader: { display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '16px', borderBottom: '1px solid var(--border)' },
  sectionTitle: { fontSize: '16px', fontWeight: '700' },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
  label: { fontSize: '13px', fontWeight: '600', color: 'var(--foreground)' },
  input: { padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', outline: 'none' },
  select: { padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px', backgroundColor: 'white' },
  fieldHint: { fontSize: '12px', color: 'var(--muted)' },
  toggleRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  toggleInfo: { flex: 1 },
  toggleLabel: { fontSize: '14px', fontWeight: '600' },
  toggleHint: { fontSize: '12px', color: 'var(--muted)' },
  text: { fontSize: '14px', color: 'var(--muted)' },
  secondaryBtn: { marginTop: '8px', padding: '10px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '13px', fontWeight: '600' },
  privacyBadge: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#f0fdf4', color: '#166534', padding: '8px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', width: 'fit-content' },
  footer: { marginTop: '16px', borderTop: '1px solid var(--border)', paddingTop: '24px', display: 'flex', justifyContent: 'flex-end' },
  saveBtn: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'var(--primary)', color: 'white', padding: '12px 24px', borderRadius: 'var(--radius)', fontWeight: '600', boxShadow: 'var(--shadow)' }
};
