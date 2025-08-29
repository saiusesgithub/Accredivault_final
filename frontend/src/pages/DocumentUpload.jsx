import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import { saveAs } from 'file-saver';
import { documentAPI } from '../services/api';
import { stampPdfWithHash } from '../services/pdfStamp';

export default function DocumentUpload() {
  const [formData, setFormData] = useState({ title: '', owner: '', file: null });
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);

  const onDrop = (accepted) => {
    if (accepted?.length) {
      const f = accepted[0];
      if (!f.type.includes('pdf')) return toast.error('Only PDF files are allowed');
      if (f.size > 10 * 1024 * 1024) return toast.error('Max size 10MB');
      setFormData((p) => ({ ...p, file: f }));
      toast.success('File selected');
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  });

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.title.trim()) return toast.error('Enter title');
    if (!formData.owner.trim()) return toast.error('Enter owner');
    if (!formData.file) return toast.error('Select a file');

    try {
      setUploading(true);
      setProgress(0);
      const fd = new FormData();
      fd.append('title', formData.title);
      fd.append('owner', formData.owner);
      fd.append('file', formData.file);

      const timer = setInterval(() => setProgress((p) => (p >= 90 ? 90 : p + 10)), 200);
      const resp = await documentAPI.upload(fd);
      clearInterval(timer);
      setProgress(100);

      toast.success('Uploaded');
      const docId = resp?.doc_id || resp?.manifest?.doc_id;
      const fileHash = resp?.manifest?.file_hash || resp?.hash;
      if (docId && fileHash) {
        const stamped = await stampPdfWithHash(formData.file, { docId, fileHash });
        const name = formData.file.name.replace(/\.pdf$/i, '') + `__AccrediVault_${docId}.pdf`;
        saveAs(stamped, name);
        setResult({ docId, fileHash });
        toast.success('Stamped PDF downloaded');
      } else {
        toast.error('Missing doc_id or hash');
      }
      setFormData({ title: '', owner: '', file: null });
      setTimeout(() => setProgress(0), 1500);
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <h2>Upload Document</h2>
      <p>PDF only, max 10MB. Admin-only.</p>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12, marginTop: 12 }}>
        <label>
          Title
          <input value={formData.title} onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))} placeholder="Document title" />
        </label>
        <label>
          Owner
          <input value={formData.owner} onChange={(e) => setFormData((p) => ({ ...p, owner: e.target.value }))} placeholder="Owner name" />
        </label>

        <div
          {...getRootProps()}
          style={{
            padding: 20, border: '2px dashed #ccc', textAlign: 'center', cursor: 'pointer',
            background: isDragActive ? '#f5faff' : 'transparent',
          }}
        >
          <input {...getInputProps()} />
          {formData.file ? (
            <div>
              <div>{formData.file.name}</div>
              <div style={{ fontSize: 12, color: '#666' }}>{(formData.file.size / 1024 / 1024).toFixed(2)} MB</div>
              <button type="button" onClick={() => setFormData((p) => ({ ...p, file: null }))}>Remove</button>
            </div>
          ) : (
            <div>Drag & drop a PDF here, or click to select</div>
          )}
        </div>

        {uploading && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#666' }}>
              <span>Uploading…</span><span>{progress}%</span>
            </div>
            <div style={{ background: '#eee', height: 6 }}>
              <div style={{ width: `${progress}%`, background: '#3b82f6', height: 6, transition: 'width 200ms' }} />
            </div>
          </div>
        )}

        <button type="submit" disabled={uploading || !formData.file}>Upload</button>
      </form>

      {result && (
        <div style={{ marginTop: 16, padding: 12, border: '1px solid #c8e6c9', background: '#f1f8e9' }}>
          <div style={{ fontWeight: 600 }}>Document details</div>
          <div>Doc ID: <code>{result.docId}</code></div>
          <div>SHA-256: <code style={{ wordBreak: 'break-all' }}>{result.fileHash}</code></div>
          <div style={{ fontSize: 12, color: '#2e7d32' }}>Stamped PDF was downloaded.</div>
        </div>
      )}
    </div>
  );
}


