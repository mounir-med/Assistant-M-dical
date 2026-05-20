"use client";

import React from 'react';
import { Search, Brain, FileText, CheckCircle2, Loader2 } from 'lucide-react';

interface AgentStatusProps {
  currentStep: 'retrieval' | 'analysis' | 'report' | 'validation' | 'idle' | 'complete';
}

export default function AgentStatus({ currentStep }: AgentStatusProps) {
  const steps = [
    { id: 'retrieval', label: 'RAG Context', icon: Search },
    { id: 'analysis', label: 'Clinique', icon: Brain },
    { id: 'report', label: 'Rapport', icon: FileText },
    { id: 'validation', label: 'Validation', icon: CheckCircle2 },
  ];

  const getStatus = (stepId: string) => {
    const order = ['retrieval', 'analysis', 'report', 'validation'];
    const currentIndex = order.indexOf(currentStep);
    const stepIndex = order.indexOf(stepId);

    if (currentStep === 'complete') return 'completed';
    if (currentStep === 'idle') return 'pending';
    if (stepIndex < currentIndex) return 'completed';
    if (stepId === currentStep) return 'active';
    return 'pending';
  };

  return (
    <div style={styles.container} className="medical-card">
      <div style={styles.header}>
        <h3 style={styles.title}>Statut de l'Orchestration</h3>
        <div style={styles.badge}>{currentStep === 'idle' ? 'Prêt' : currentStep === 'complete' ? 'Analyse Terminée' : 'Traitement en cours...'}</div>
      </div>
      
      <div style={styles.stepsWrapper}>
        {steps.map((step, index) => {
          const status = getStatus(step.id);
          const Icon = step.icon;

          return (
            <div key={step.id} style={styles.stepItem}>
              <div style={{
                ...styles.iconWrapper,
                background: status === 'active' ? 'var(--medical-gradient)' : status === 'completed' ? 'var(--secondary)' : '#f1f5f9',
                color: status === 'pending' ? 'var(--muted)' : 'white',
                boxShadow: status === 'active' ? '0 0 15px rgba(14, 165, 233, 0.4)' : 'none'
              }} className={status === 'active' ? 'pulse-soft' : ''}>
                {status === 'active' ? <Loader2 size={18} className="spin" /> : <Icon size={18} />}
              </div>
              <div style={styles.stepLabel}>
                <span style={{
                  ...styles.labelTitle,
                  color: status === 'active' ? 'var(--primary)' : status === 'completed' ? 'var(--secondary)' : 'var(--muted)'
                }}>{step.label}</span>
              </div>
              {index < steps.length - 1 && <div style={{
                ...styles.connector,
                background: status === 'completed' ? 'var(--secondary)' : 'var(--border)'
              }}></div>}
            </div>
          );
        })}
      </div>
      <style jsx>{`
        .spin { animation: spin 2s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '24px',
    width: '100%',
    marginBottom: '20px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  title: {
    fontSize: '14px',
    fontWeight: '800',
    color: 'var(--foreground)',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  badge: {
    fontSize: '11px',
    fontWeight: '700',
    padding: '4px 12px',
    borderRadius: '20px',
    backgroundColor: '#eff6ff',
    color: 'var(--primary)',
  },
  stepsWrapper: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'relative',
  },
  stepItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    flex: 1,
    zIndex: 1,
    position: 'relative',
  },
  iconWrapper: {
    width: '44px',
    height: '44px',
    borderRadius: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  },
  stepLabel: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  labelTitle: {
    fontSize: '12px',
    fontWeight: '700',
  },
  connector: {
    position: 'absolute',
    top: '22px',
    left: 'calc(50% + 22px)',
    width: 'calc(100% - 44px)',
    height: '2px',
    zIndex: -1,
    transition: 'all 0.5s ease',
  }
};
