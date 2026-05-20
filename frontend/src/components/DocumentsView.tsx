"use client";

import React, { useState, useEffect } from 'react';
import { Upload, FileText, CheckCircle2, Loader2, Trash2, Search, AlertCircle } from 'lucide-react';

import Swal from 'sweetalert2';

export default function DocumentsView() {
  const [files, setFiles] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fetchFiles = async () => {
    try {
      setError(null);
      const res = await fetch('http://localhost:8000/api/files');
      if (!res.ok) throw new Error("Erreur serveur");
      const data = await res.json();
      setFiles(data.files || []);
    } catch (error) {
      console.error("Failed to fetch files", error);
      setError("Impossible de contacter le serveur (http://localhost:8000). Vérifiez qu'app.py est bien lancé.");
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const handleDelete = async (filename: string) => {
    const result = await Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: `Vous allez supprimer le fichier "${filename}". Cette action est irréversible.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Oui, supprimer !',
      cancelButtonText: 'Annuler',
      background: '#ffffff',
    });

    if (result.isConfirmed) {
      try {
        const res = await fetch(`http://localhost:8000/api/delete/${encodeURIComponent(filename)}`, {
          method: 'DELETE',
        });
        if (res.ok) {
          await Swal.fire({
            title: 'Supprimé !',
            text: 'Le fichier a été retiré avec succès.',
            icon: 'success',
            timer: 2000,
            showConfirmButton: false
          });
          fetchFiles();
        } else {
          Swal.fire('Erreur', 'Impossible de supprimer le fichier sur le serveur.', 'error');
        }
      } catch (error) {
        Swal.fire('Erreur', 'Problème de connexion avec le serveur.', 'error');
      }
    }
  };

  const handleShowDetails = (filename: string) => {
    Swal.fire({
      title: 'Détails du Document',
      html: `
        <div style="text-align: left; font-size: 14px;">
          <p><b>Nom:</b> ${filename}</p>
          <p><b>Statut:</b> Indexé dans la base RAG</p>
          <p><b>Emplacement:</b> /data/${filename}</p>
          <p><b>Prêt:</b> Oui</p>
        </div>
      `,
      icon: 'info',
      confirmButtonText: 'Fermer',
      confirmButtonColor: 'var(--primary)'
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append('file', file);
    setIsUploading(true);
    setUploadStatus(`Indexation de ${file.name}...`);
    try {
      const res = await fetch('http://localhost:8000/api/upload', { method: 'POST', body: formData });
      if (res.ok) {
        setUploadStatus('Terminé avec succès !');
        Swal.fire({ title: 'Succès', text: `Le fichier ${file.name} a été indexé.`, icon: 'success', timer: 2000, showConfirmButton: false });
        fetchFiles();
        setTimeout(() => { setIsUploading(false); setUploadStatus(''); }, 3000);
      } else {
        setUploadStatus('Erreur lors de l\'indexation');
      }
    } catch (error) {
      setUploadStatus('Erreur de connexion');
    }
  };

  const filteredFiles = files.filter(f => f.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div style={styles.container} className="fade-in">
      <div style={styles.header}>
        <h2 style={styles.title}>Gestion des Documents Médicaux</h2>
        <p style={styles.subtitle}>Uploadez vos PDF ou TXT pour les indexer dans la base de connaissances locale.</p>
      </div>

      <div style={styles.uploadCard}>
        <label style={styles.dropZone}>
          <input type="file" onChange={handleFileUpload} style={{ display: 'none' }} accept=".pdf,.txt,.jpg,.png" disabled={isUploading} />
          {isUploading ? (
            <div style={styles.uploadProgress}>
              <Loader2 size={40} className="spin" style={{ color: 'var(--primary)' }} />
              <p style={styles.uploadText}>{uploadStatus}</p>
            </div>
          ) : (
            <>
              <Upload size={40} color="var(--primary)" />
              <p style={styles.uploadText}>Cliquez pour uploader un document (PDF, TXT, JPG, PNG)</p>
              <p style={styles.uploadHint}>Les documents et images seront indexés pour l'analyse médicale.</p>
            </>
          )}
        </label>
      </div>

      <div style={styles.filesList}>
        <div style={styles.listHeader}>
          <h3 style={styles.listTitle}>Documents Indexés ({filteredFiles.length})</h3>
          <div style={styles.searchBar}>
            <Search size={16} color="var(--muted)" />
            <input 
              placeholder="Rechercher par nom..." 
              style={styles.searchInput} 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {error && (<div style={styles.errorAlert}><AlertCircle size={20} /><p>{error}</p></div>)}

        <div style={styles.grid}>
          {filteredFiles.map((file, idx) => (
            <div key={idx} style={styles.fileItem}>
              <div style={styles.fileIcon}><FileText size={24} color="var(--primary)" /></div>
              <div style={styles.fileInfo}>
                <p style={styles.fileName}>{file}</p>
                <p style={styles.fileMeta}>Prêt pour analyse</p>
              </div>
              <div style={{display: 'flex', gap: '8px'}}>
                <button onClick={() => handleShowDetails(file)} style={{...styles.deleteBtn, color: 'var(--primary)', backgroundColor: 'rgba(14, 165, 233, 0.1)'}} title="Détails">
                  <AlertCircle size={16} />
                </button>
                <button onClick={() => handleDelete(file)} style={styles.deleteBtn} title="Supprimer">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
          {filteredFiles.length === 0 && !isUploading && (
            <div style={styles.emptyState}><p>Aucun document trouvé.</p></div>
          )}
        </div>
      </div>
      <style jsx>{` @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } `}</style>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '32px',
  },
  header: {
    marginBottom: '8px',
  },
  title: {
    fontSize: '24px',
    fontWeight: '700',
    color: 'var(--foreground)',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '14px',
    color: 'var(--muted)',
  },
  uploadCard: {
    backgroundColor: 'var(--card)',
    borderRadius: 'var(--radius)',
    border: '2px dashed var(--border)',
    padding: '40px',
    textAlign: 'center',
    transition: 'all 0.2s',
  },
  dropZone: {
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
  },
  uploadText: {
    fontSize: '16px',
    fontWeight: '600',
    color: 'var(--foreground)',
  },
  uploadHint: {
    fontSize: '12px',
    color: 'var(--muted)',
  },
  uploadProgress: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
  },
  filesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  listHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listTitle: {
    fontSize: '18px',
    fontWeight: '700',
  },
  searchBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'white',
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid var(--border)',
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    fontSize: '14px',
    width: '200px',
  },
  errorAlert: {
    backgroundColor: '#fef2f2',
    border: '1px solid #fee2e2',
    color: '#991b1b',
    padding: '12px 16px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontSize: '14px',
    marginBottom: '16px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '16px',
  },
  fileItem: {
    backgroundColor: 'white',
    padding: '16px',
    borderRadius: 'var(--radius)',
    border: '1px solid var(--border)',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    boxShadow: 'var(--shadow)',
    transition: 'transform 0.2s',
  },
  fileIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '10px',
    backgroundColor: 'var(--muted-background)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileInfo: {
    flex: 1,
    overflow: 'hidden',
  },
  fileName: {
    fontSize: '14px',
    fontWeight: '600',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  fileMeta: {
    fontSize: '11px',
    color: 'var(--secondary)',
    fontWeight: '500',
  },
  deleteBtn: {
    color: '#ef4444',
    padding: '8px',
    borderRadius: '8px',
    transition: 'background 0.2s',
  },
  emptyState: {
    gridColumn: '1 / -1',
    textAlign: 'center',
    padding: '40px',
    color: 'var(--muted)',
  }
};
