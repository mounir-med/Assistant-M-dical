"use client";

import React, { useState, useEffect, useRef } from 'react';
import Sidebar from '@/components/Sidebar';
import AgentStatus from '@/components/AgentStatus';
import DocumentsView from '@/components/DocumentsView';
import CriticalAnalysisView from '@/components/CriticalAnalysisView';
import SettingsView from '@/components/SettingsView';
import { Send, User, Bot, Download, Image as ImageIcon, Globe, Paperclip, ChevronRight, AlertCircle, CheckCircle2, Settings, Folder, X, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import jsPDF from 'jspdf';

interface Message {
  role: 'user' | 'assistant';
  content: any; // Peut être string ou objet structuré
  status?: string;
  audit?: any;
}

export default function Home() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<'retrieval' | 'analysis' | 'report' | 'validation' | 'idle' | 'complete'>('idle');
  const [healthStatus, setHealthStatus] = useState('Checking...');
  const [availableFiles, setAvailableFiles] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState<string>('');
  const [showFileSelector, setShowFileSelector] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

  useEffect(() => { scrollToBottom(); }, [messages]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [healthRes, filesRes] = await Promise.all([
          fetch('http://localhost:8000/api/health'),
          fetch('http://localhost:8000/api/files')
        ]);
        const healthData = await healthRes.json();
        const filesData = await filesRes.json();
        setHealthStatus(healthData.status);
        setAvailableFiles(filesData.files || []);
      } catch (error) {
        setHealthStatus('Offline');
      }
    };
    fetchData();
  }, [currentView]);

  const exportToPDF = (report: any) => {
    const doc = new jsPDF();
    const primaryColor = [14, 165, 233]; // Bleu Médical
    const secondaryColor = [100, 116, 139]; // Gris Muted

    // --- EN-TÊTE PROFESSIONNEL ---
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, 210, 45, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.text("MED-AGENT PRO", 20, 25);
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text("RAPPORT D'EXPERTISE MÉDICALE", 20, 32);
    doc.text(`Date : ${new Date().toLocaleString('fr-FR')}`, 150, 25);

    // --- CORPS DU RAPPORT ---
    let y = 60;
    
    const drawSection = (title: string, content: any, isList = false) => {
      // Titre en Bleu Médical
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text(title.toUpperCase(), 20, y);
      y += 8;

      // Contenu en Gris Muted
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);

      if (isList) {
        content.forEach((item: string) => {
          doc.text(`• ${item}`, 25, y);
          y += 7;
        });
      } else {
        const lines = doc.splitTextToSize(content || "N/A", 170);
        doc.text(lines, 20, y);
        y += (lines.length * 6);
      }
      y += 12;
    };

    drawSection("Résumé Clinique", report.summary);
    drawSection("Symptômes Identifiés", report.symptoms || [], true);
    drawSection("Analyse Médicale", report.clinical_analysis || report.detailed_analysis);
    
    if (y > 220) { doc.addPage(); y = 30; }
    drawSection("Recommandations", report.recommendations || [], true);

    // --- ZONE DE VALIDATION MÉDICALE ---
    y += 10;
    doc.setDrawColor(200, 200, 200);
    doc.line(20, y, 190, y);
    y += 15;
    doc.setTextColor(40, 40, 40);
    doc.setFont("helvetica", "bold");
    doc.text("VALIDATION MÉDICALE", 20, y);
    y += 10;
    doc.setFont("helvetica", "italic");
    doc.setFontSize(10);
    doc.text("Document validé électroniquement par l'expert en charge.", 20, y);
    
    // Cadre de signature
    doc.rect(140, y - 5, 50, 25);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("Cachet / Signature", 145, y + 25);

    doc.save(`Rapport_PRO_${Date.now()}.pdf`);
  };

  const handleValidateReport = async (msgIdx: number) => {
    const { value: doctorName } = await Swal.fire({
      title: 'Validation Médicale',
      input: 'text',
      inputLabel: 'Nom du Médecin Validateur',
      inputPlaceholder: 'Dr. Jean Dupont',
      showCancelButton: true,
      confirmButtonText: 'Valider le Rapport',
      confirmButtonColor: 'var(--secondary)'
    });

    if (doctorName) {
      setMessages(prev => prev.map((msg, i) => 
        i === msgIdx ? { ...msg, status: `✅ Validé par ${doctorName}` } : msg
      ));
      
      Swal.fire({
        title: 'Rapport Validé',
        text: 'Le diagnostic a été officiellement approuvé.',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false
      });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('file', file);
    setIsLoading(true);
    setCurrentStep('retrieval');
    try {
      const res = await fetch('http://localhost:8000/api/upload', { method: 'POST', body: formData });
      if (res.ok) {
        setAvailableFiles(prev => [...prev, file.name]);
        setSelectedFile(file.name);
        setMessages(prev => [...prev, { role: 'assistant', content: `✅ Fichier "${file.name}" chargé avec succès.` }]);
      }
    } catch (error) {
      console.error("Upload failed", error);
    } finally {
      setIsLoading(false);
      setCurrentStep('idle');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);
    setCurrentStep('retrieval');
    
    try {
      const url = `http://localhost:8000/api/ask-stream?question=${encodeURIComponent(currentInput)}&document_filter=${encodeURIComponent(selectedFile)}`;
      const response = await fetch(url);
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) return;

      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || ''; // Garde la ligne incomplète

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.substring(6));
              if (data.node && data.node !== 'final') {
                setCurrentStep(data.node);
                // Mise à jour optionnelle du statut de santé si l'agent renvoie des infos
                if (data.status) setHealthStatus(`Agent ${data.node} actif...`);
              } else if (data.node === 'final') {
                setCurrentStep('complete');
                setMessages(prev => [...prev, { role: 'assistant', content: data.output, status: data.validation, audit: data.audit }]);
              }
            } catch (e) {
              console.error("Erreur de parsing SSE:", e, line);
            }
          }
        }
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Erreur serveur." }]);
    } finally {
      setIsLoading(false);
      setTimeout(() => setCurrentStep('idle'), 5000);
    }
  };

  const renderAssistantMessage = (msg: Message, idx: number) => {
    let content = msg.content;
    const isImageMode = selectedFile && (selectedFile.toLowerCase().endsWith('.jpg') || selectedFile.toLowerCase().endsWith('.png') || selectedFile.toLowerCase().endsWith('.jpeg'));
    
    // Tentative de parsing intelligente
    if (typeof content === 'string' && content.trim().startsWith('{')) {
      try {
        content = JSON.parse(content);
      } catch (e) {
        try {
          const jsonString = content.replace(/'([^']+)':/g, '"$1":').replace(/: '([^']*)'/g, ': "$1"').replace(/, '([^']*)'/g, ', "$1"'); 
          content = JSON.parse(jsonString);
        } catch (e2) {}
      }
    }
    
    // Si on est en mode image, on préfère l'affichage texte simple sauf si l'utilisateur veut vraiment le rapport
    // Ici on suit la demande : "quand je choisi l'image ia doit oublie symptoms, clinical_analysis..."
    if (isImageMode) {
      const textResponse = typeof content === 'object' ? (content.clinical_analysis || content.detailed_analysis || content.summary || JSON.stringify(content)) : content;
      return <p style={styles.text}>{String(textResponse)}</p>;
    }

    if (typeof content === 'object' && content !== null) {
      if (content.summary || content.clinical_analysis || content.detailed_analysis) {
        // Affichage Rapport Structuré pour les documents
        return (
          <div style={styles.structuredReport} className="animate-slide-up">
            <div style={styles.reportHeader}>
              <div style={styles.reportBadge}>Rapport Médical Officiel</div>
              <div style={{display: 'flex', gap: '8px'}}>
                <button onClick={() => exportToPDF(content)} style={styles.downloadBtn}><Download size={14} /> PDF</button>
                <button onClick={() => handleValidateReport(idx)} style={{...styles.downloadBtn, backgroundColor: 'var(--secondary)'}}><CheckCircle2 size={14} /> Valider</button>
                {msg.status && <div style={{...styles.auditBadge, backgroundColor: msg.status.includes('Validé') ? '#f0fdf4' : '#fef2f2', color: msg.status.includes('Validé') ? '#16a34a' : '#dc2626'}}>{msg.status}</div>}
              </div>
            </div>
            <div style={styles.reportSection}><h4 style={styles.sectionTitle}>Résumé Clinique</h4><p style={styles.reportText}>{content.summary || "Synthèse non disponible"}</p></div>
            <div style={styles.reportGrid}>
              <div style={styles.reportSection}><h4 style={styles.sectionTitle}>Symptômes</h4><ul style={styles.reportList}>{content.symptoms?.length > 0 ? content.symptoms.map((s:any, i:any) => <li key={i}>{s}</li>) : <li>Aucun symptôme listé</li>}</ul></div>
              <div style={styles.reportSection}><h4 style={styles.sectionTitle}>Recommandations</h4><ul style={styles.reportList}>{content.recommendations?.length > 0 ? content.recommendations.map((r:any, i:any) => <li key={i}>{r}</li>) : <li>Suivi standard</li>}</ul></div>
            </div>
            <div style={styles.reportSection}><h4 style={styles.sectionTitle}>Analyse Détaillée</h4><p style={styles.reportText}>{content.clinical_analysis || content.detailed_analysis || "Analyse non disponible"}</p></div>
          </div>
        );
      }
      return <pre style={{fontSize: '12px', whiteSpace: 'pre-wrap'}}>{JSON.stringify(content, null, 2)}</pre>;
    }
    return <p style={styles.text}>{String(content)}</p>;
  };

  return (
    <div style={styles.layout}>
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      <main style={styles.main}>
        <header style={styles.header} className="glass">
          <div style={styles.headerTitle}>
            <h2 style={styles.title}>{currentView === 'dashboard' ? 'Diagnostic Intelligent' : currentView === 'documents' ? 'Base Documentaire' : currentView === 'critical' ? 'Surveillance' : 'Paramètres'}</h2>
            <div style={styles.healthLine}><div style={{...styles.dot, backgroundColor: healthStatus.includes('Opérationnel') ? 'var(--secondary)' : '#f59e0b'}}></div><span>{healthStatus}</span></div>
          </div>
          <div style={styles.headerActions}><button style={styles.iconBtn}><Globe size={18} /></button><button style={styles.iconBtn}><Settings size={18} /></button></div>
        </header>
        <div style={styles.content}>
          <div style={styles.mainColumn}>
            {currentView === 'dashboard' ? (
              <>
                <AgentStatus currentStep={currentStep} />
                <div style={styles.chatSection}>
                  {messages.length === 0 ? (
                    <div style={styles.welcomeState}>
                      <div style={styles.welcomeIcon}><Bot size={40} color="white" /></div>
                      <h3 style={styles.welcomeTitle}>Assistant Multi-Agents Prêt</h3>
                      <p style={styles.welcomeSub}>Posez une question ou analysez un dossier clinique.</p>
                    </div>
                  ) : (
                    <div style={styles.messageList}>
                      <AnimatePresence>
                        {messages.map((msg, idx) => (
                          <motion.div 
                            key={idx} 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                            style={{...styles.messageWrapper, justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start'}}
                          >
                            <div style={{...styles.messageContainer, flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'}}>
                              <div style={{...styles.avatar, background: msg.role === 'user' ? 'var(--medical-gradient)' : 'white', border: msg.role === 'user' ? 'none' : '1px solid var(--border)', boxShadow: msg.role === 'user' ? '0 4px 12px rgba(14, 165, 233, 0.3)' : 'none'}}>
                                {msg.role === 'user' ? <User size={18} color="white" /> : <Bot size={18} color="var(--primary)" />}
                              </div>
                              <div style={{
                                ...styles.messageBubble, 
                                backgroundColor: msg.role === 'user' ? 'var(--primary)' : 'white', 
                                color: msg.role === 'user' ? 'white' : 'var(--foreground)', 
                                borderRadius: msg.role === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px', 
                                boxShadow: msg.role === 'user' ? '0 4px 12px rgba(14, 165, 233, 0.1)' : 'var(--shadow)',
                                border: msg.role === 'user' ? 'none' : '1px solid var(--border)'
                              }}>
                                {msg.role === 'user' ? <p style={styles.text}>{msg.content}</p> : renderAssistantMessage(msg, idx)}
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                      {isLoading && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={styles.loaderWrapper}>
                          <div className="dot-flashing"></div>
                          <span style={{fontSize: '12px', color: 'var(--muted)', fontWeight: '600'}}>Agent Médical analyse...</span>
                        </motion.div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>
              </>
            ) : currentView === 'documents' ? <DocumentsView /> : currentView === 'critical' ? <CriticalAnalysisView /> : <SettingsView />}
          </div>
          <div style={styles.inputArea} className="glass">
            {selectedFile && (<div style={styles.fileBadge} className="animate-slide-up"><ImageIcon size={14} /><span>Focus : {selectedFile}</span><button onClick={() => setSelectedFile('')} style={styles.removeBtn}><X size={14} /></button></div>)}
            {showFileSelector && (<div style={styles.fileDropdown} className="animate-slide-up"><div style={styles.dropdownHeader}>Serveur</div>{availableFiles.map((f, i) => (<button key={i} onClick={() => { setSelectedFile(f); setShowFileSelector(false); }} style={styles.dropdownItem}><Folder size={14} color="var(--primary)" /><span>{f}</span></button>))}</div>)}
            <form onSubmit={handleSubmit} style={styles.inputForm}>
              <div style={styles.actionButtons}><label style={styles.attachBtn} title="Upload"><input type="file" style={{display: 'none'}} onChange={handleFileUpload} /><Paperclip size={20} /></label><button type="button" onClick={() => setShowFileSelector(!showFileSelector)} style={styles.attachBtn} title="Server"><Folder size={20} /></button></div>
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Message..." style={styles.input} disabled={isLoading} />
              <button type="submit" style={styles.sendBtn} disabled={isLoading || !input.trim()}><Send size={20} /></button>
            </form>
          </div>
        </div>
      </main>
      <style jsx>{`
        .dot-flashing { position: relative; width: 6px; height: 6px; border-radius: 5px; background-color: var(--primary); animation: dot-flashing 1s infinite linear alternate; }
        @keyframes dot-flashing { 0% { opacity: 1; } 100% { opacity: 0.2; } }
      `}</style>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  layout: { display: 'flex', minHeight: '100vh' },
  main: { marginLeft: '260px', flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', position: 'relative' },
  header: { height: '80px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', position: 'sticky', top: 0, zIndex: 50 },
  headerTitle: { display: 'flex', flexDirection: 'column' },
  title: { fontSize: '20px', fontWeight: '800', letterSpacing: '-0.5px' },
  healthLine: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--muted)', fontWeight: '600' },
  dot: { width: '8px', height: '8px', borderRadius: '50%' },
  headerActions: { display: 'flex', gap: '12px' },
  iconBtn: { padding: '10px', borderRadius: '12px', border: '1px solid var(--border)', color: 'var(--muted)', cursor: 'pointer', background: 'white' },
  content: { flex: 1, display: 'flex', flexDirection: 'column', padding: '32px 40px', gap: '24px', overflowY: 'auto' },
  chatSection: { flex: 1, display: 'flex', flexDirection: 'column' },
  welcomeState: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px', textAlign: 'center' },
  welcomeIcon: { width: '80px', height: '80px', borderRadius: '24px', background: 'var(--medical-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 12px 24px rgba(14, 165, 233, 0.3)' },
  welcomeTitle: { fontSize: '28px', fontWeight: '800', color: 'var(--foreground)' },
  welcomeSub: { fontSize: '16px', color: 'var(--muted)', maxWidth: '400px' },
  quickActions: { display: 'flex', gap: '12px', marginTop: '12px' },
  quickBtn: { padding: '10px 20px', borderRadius: '20px', border: '1px solid var(--border)', background: 'white', fontSize: '13px', fontWeight: '600', color: 'var(--muted)', cursor: 'pointer' },
  messageList: { display: 'flex', flexDirection: 'column', gap: '32px', paddingBottom: '100px' },
  messageWrapper: { display: 'flex', width: '100%' },
  messageContainer: { display: 'flex', gap: '16px', maxWidth: '85%' },
  avatar: { width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  messageBubble: { padding: '20px', fontSize: '15px', lineHeight: '1.6' },
  text: { margin: 0 },
  downloadBtn: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: '800', backgroundColor: 'var(--primary)', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '20px', cursor: 'pointer', transition: 'transform 0.2s' },
  loaderWrapper: { display: 'flex', alignItems: 'center', gap: '12px', paddingLeft: '56px' },
  inputArea: { position: 'absolute', bottom: '32px', left: '40px', right: '40px', padding: '12px', borderRadius: '24px', border: '1px solid var(--border)', boxShadow: 'var(--shadow-xl)', display: 'flex', flexDirection: 'column', gap: '8px' },
  fileBadge: { alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(14, 165, 233, 0.1)', color: 'var(--primary)', padding: '6px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: '700', border: '1px solid rgba(14, 165, 233, 0.2)' },
  removeBtn: { background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '14px', marginLeft: '4px', fontWeight: 'bold' },
  inputForm: { display: 'flex', alignItems: 'center', gap: '16px', position: 'relative' },
  actionButtons: { display: 'flex', gap: '8px' },
  attachBtn: { color: 'var(--muted)', cursor: 'pointer', padding: '8px', border: 'none', background: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px', transition: 'background 0.2s' },
  fileDropdown: { position: 'absolute', bottom: '80px', left: '0', background: 'white', border: '1px solid var(--border)', borderRadius: '16px', boxShadow: 'var(--shadow-lg)', width: '300px', maxHeight: '400px', overflowY: 'auto', zIndex: 100, padding: '12px' },
  dropdownHeader: { fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', color: 'var(--muted)', padding: '0 8px 8px 8px', borderBottom: '1px solid var(--border)', marginBottom: '8px' },
  dropdownItem: { display: 'flex', alignItems: 'center', gap: '12px', width: '100%', padding: '10px 12px', border: 'none', background: 'none', cursor: 'pointer', borderRadius: '8px', fontSize: '13px', color: 'var(--foreground)', transition: 'background 0.2s', borderBottom: '1px solid #f8fafc' },
  dropdownEmpty: { padding: '20px', textAlign: 'center', fontSize: '13px', color: 'var(--muted)' },
  input: { flex: 1, border: 'none', padding: '12px 0', fontSize: '15px', outline: 'none', background: 'transparent', fontWeight: '500' },
  sendBtn: { background: 'var(--medical-gradient)', color: 'white', padding: '12px', borderRadius: '16px', border: 'none', cursor: 'pointer', boxShadow: '0 4px 12px rgba(14, 165, 233, 0.3)' },
  structuredReport: { display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', minWidth: '500px' },
  reportHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' },
  reportBadge: { fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', color: 'var(--primary)', letterSpacing: '1px' },
  auditBadge: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: '700', padding: '4px 10px', borderRadius: '20px' },
  reportSection: { display: 'flex', flexDirection: 'column', gap: '8px' },
  sectionTitle: { fontSize: '13px', fontWeight: '800', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px' },
  reportText: { fontSize: '15px', color: 'var(--foreground)', margin: 0 },
  reportGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' },
  reportList: { paddingLeft: '20px', margin: 0, fontSize: '14px', color: 'var(--foreground)' },
  citationSection: { marginTop: '12px', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' },
  citationCard: { marginBottom: '12px', paddingLeft: '12px', borderLeft: '3px solid var(--primary)' },
  dashboardGrid: { display: 'grid', gridTemplateColumns: '1fr 320px', gap: '32px', height: 'calc(100vh - 120px)' },
  mainColumn: { display: 'flex', flexDirection: 'column', overflowY: 'auto', paddingRight: '12px' },
  sidePanel: { display: 'flex', flexDirection: 'column', gap: '24px' },
  contextCard: { padding: '24px', borderRadius: '24px', border: '1px solid var(--border)', backgroundColor: 'white' },
  panelTitle: { fontSize: '13px', fontWeight: '800', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '20px' },
  patientInfo: { display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid var(--border)' },
  patientAvatar: { width: '48px', height: '48px', borderRadius: '16px', background: 'var(--medical-gradient)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '18px' },
  vitalsGrid: { display: 'flex', flexDirection: 'column', gap: '16px' },
  vitalItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  vitalLabel: { fontSize: '13px', color: 'var(--muted)', fontWeight: '500' },
  vitalValue: { fontSize: '14px', fontWeight: '800', color: 'var(--foreground)' },
  vitalStatus: { fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', padding: '2px 8px', borderRadius: '4px', backgroundColor: '#f8fafc' },
  alertItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '14px', borderRadius: '16px', backgroundColor: '#fff7ed', border: '1px solid #ffedd5' },
};
