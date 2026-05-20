"use client";

import React, { useState, useEffect } from 'react';
import { ShieldAlert, AlertTriangle, CheckCircle2, Search, Filter, ArrowRight } from 'lucide-react';

export default function CriticalAnalysisView() {
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('Tous');

  useEffect(() => {
    const fetchSurveillance = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/surveillance');
        const data = await res.json();
        setAnalyses(data.analyses || []);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSurveillance();
  }, []);

  const filteredAnalyses = analyses.filter(a => {
    if (filter === 'Tous') return true;
    return a.status === filter;
  });

  if (isLoading) return (
    <div style={{display: 'flex', justifyContent: 'center', padding: '100px'}}>
      <div className="spin" style={{width: '40px', height: '40px', border: '4px solid #f3f3f3', borderTop: '4px solid var(--primary)', borderRadius: '50%'}}></div>
    </div>
  );

  return (
    <div style={styles.container} className="fade-in">
      <div style={styles.header}>
        <h2 style={styles.title}>Analyses Critiques & Surveillance</h2>
        <p style={styles.subtitle}>Audit automatique des dossiers présents dans le répertoire de données.</p>
      </div>

      <div style={styles.statsRow}>
        <div style={styles.statCard}>
          <p style={styles.statLabel}>Score moyen de confiance</p>
          <p style={styles.statValue}>{(analyses.reduce((acc, curr) => acc + curr.score, 0) / (analyses.length || 1)).toFixed(1)}%</p>
          <span style={styles.statTrend}>Calculé sur {analyses.length} dossiers</span>
        </div>
        <div style={styles.statCard}>
          <p style={styles.statLabel}>Dossiers Critiques</p>
          <p style={{...styles.statValue, color: '#ef4444'}}>{analyses.filter(a => a.status === 'Critique').length}</p>
          <span style={styles.statTrend}>Nécessitent une attention</span>
        </div>
        <div style={styles.statCard}>
          <p style={styles.statLabel}>Dossiers Validés</p>
          <p style={{...styles.statValue, color: '#22c55e'}}>{analyses.filter(a => a.status === 'Validé').length}</p>
          <span style={styles.statTrend}>Prêts pour archivage</span>
        </div>
      </div>

      <div style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <h3 style={styles.tableTitle}>Audit de la base de données ({filteredAnalyses.length})</h3>
          <div style={styles.tableActions}>
            <select 
              value={filter} 
              onChange={(e) => setFilter(e.target.value)}
              style={styles.filterBtn}
            >
              <option value="Tous">Tous les statuts</option>
              <option value="Critique">Critique</option>
              <option value="Validé">Validé</option>
            </select>
          </div>
        </div>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Nom du Fichier</th>
              <th style={styles.th}>Dernier Audit</th>
              <th style={styles.th}>Priorité</th>
              <th style={styles.th}>Confiance RAG</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAnalyses.map((item) => (
              <tr key={item.id} style={styles.tr}>
                <td style={styles.td}>
                  <div style={styles.patientCell}>
                    <ShieldAlert size={16} color={item.status === 'Critique' ? '#ef4444' : '#10b981'} />
                    {item.patient}
                  </div>
                </td>
                <td style={styles.td}>{item.date}</td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.statusBadge,
                    backgroundColor: item.status === 'Critique' ? '#fef2f2' : '#f0fdf4',
                    color: item.status === 'Critique' ? '#991b1b' : '#166534',
                  }}>
                    {item.status}
                  </span>
                </td>
                <td style={styles.td}>
                  <div style={styles.scoreBar}>
                    <div style={{...styles.scoreFill, width: `${item.score}%`, backgroundColor: item.score > 90 ? '#10b981' : '#f59e0b'}}></div>
                    <span style={styles.scoreText}>{item.score}%</span>
                  </div>
                </td>
                <td style={styles.td}>
                  <button style={styles.actionBtn} onClick={() => alert(`Détails de l'audit pour ${item.patient}`)}>Détails <ArrowRight size={14} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { display: 'flex', flexDirection: 'column', gap: '32px' },
  header: { marginBottom: '8px' },
  title: { fontSize: '24px', fontWeight: '700', marginBottom: '8px' },
  subtitle: { fontSize: '14px', color: 'var(--muted)' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' },
  statCard: { backgroundColor: 'white', padding: '24px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', boxShadow: 'var(--shadow)' },
  statLabel: { fontSize: '12px', color: 'var(--muted)', fontWeight: '600', textTransform: 'uppercase', marginBottom: '8px' },
  statValue: { fontSize: '28px', fontWeight: '800', marginBottom: '4px' },
  statTrend: { fontSize: '11px', color: 'var(--secondary)', fontWeight: '500' },
  tableCard: { backgroundColor: 'white', borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow)' },
  tableHeader: { padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  tableTitle: { fontSize: '16px', fontWeight: '700' },
  tableActions: { display: 'flex', gap: '12px' },
  filterBtn: { display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '16px', fontSize: '12px', color: 'var(--muted)', fontWeight: '600', borderBottom: '1px solid var(--border)' },
  tr: { borderBottom: '1px solid var(--border)', transition: 'background 0.2s' },
  td: { padding: '16px', fontSize: '14px' },
  patientCell: { display: 'flex', alignItems: 'center', gap: '12px', fontWeight: '600' },
  statusBadge: { padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700' },
  scoreBar: { width: '100px', height: '6px', backgroundColor: 'var(--muted-background)', borderRadius: '3px', position: 'relative' },
  scoreFill: { height: '100%', borderRadius: '3px' },
  scoreText: { position: 'absolute', top: '-15px', right: 0, fontSize: '10px', fontWeight: '700' },
  actionBtn: { display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--primary)', fontWeight: '600', fontSize: '13px' }
};
