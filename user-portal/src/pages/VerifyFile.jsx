import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import { documentAPI } from '../services/api';

export default function VerifyFile() {
  console.log('VerifyFile component loaded');
  
  const [docId, setDocId] = useState('');
  const [file, setFile] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState(null);

  const onDrop = (accepted) => {
    console.log('File dropped:', accepted);
    if (accepted?.length) {
      const f = accepted[0];
      if (!f.type.includes('pdf')) return toast.error('Only PDF files are allowed');
      if (f.size > 20 * 1024 * 1024) return toast.error('Max size 20MB');
      setFile(f);
      toast.success('File selected');
    }
  };
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024,
  });

  async function handleVerify(e) {
    e.preventDefault();
    console.log('Verifying document:', { docId, file });
    if (!docId.trim()) return toast.error('Enter doc_id');
    if (!file) return toast.error('Select a PDF');
    try {
      setVerifying(true);
      const resp = await documentAPI.verifyByFile(docId.trim(), file);
      console.log('Verification response:', resp);
      setResult(resp);
      if (resp.is_valid) toast.success('Verified'); else toast.error('Invalid / Tampered');
    } catch (err) {
      console.error('Verification error:', err);
      toast.error(err?.response?.data?.error || 'Verification failed');
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div>
      <h2>Verify by File</h2>
      <p>Upload the student's PDF and enter the provided doc_id.</p>
      <form onSubmit={handleVerify} style={{ display: 'grid', gap: 12, marginTop: 12 }}>
        <label>
          Doc ID
          <input value={docId} onChange={(e) => setDocId(e.target.value)} placeholder="doc-xxxx" />
        </label>
        <div
          {...getRootProps()}
          style={{ padding: 20, border: '2px dashed #ccc', textAlign: 'center', cursor: 'pointer', background: isDragActive ? '#f5faff' : 'transparent' }}
        >
          <input {...getInputProps()} />
          {file ? (
            <div>
              <div>{file.name}</div>
              <div style={{ fontSize: 12, color: '#666' }}>{(file.size / 1024 / 1024).toFixed(2)} MB</div>
              <button type="button" onClick={() => setFile(null)}>Remove</button>
            </div>
          ) : (
            <div>Drag & drop a PDF here, or click to select</div>
          )}
        </div>
        <button type="submit" disabled={verifying || !file}>Verify</button>
      </form>

      {result && (
        <div style={{ marginTop: 16, padding: 12, border: result.is_valid ? '1px solid #c8e6c9' : '1px solid #ffcdd2', background: result.is_valid ? '#f1f8e9' : '#ffebee' }}>
          <div style={{ fontWeight: 600 }}>{result.is_valid ? 'Verified' : 'Invalid / Tampered'}</div>
          <div>Doc ID: <code>{result.document_id || docId}</code></div>
          {result.document_title && (
            <div style={{ marginTop: 8, fontSize: 14 }}>
              <div>Title: {result.document_title}</div>
              <div>Verification Method: {result.verification_method}</div>
              <div>Notification Created: {result.notification_created ? 'Yes' : 'No'}</div>
            </div>
          )}
          {!result.is_valid && (
            <div style={{ marginTop: 8, fontSize: 12, color: '#b71c1c' }}>
              <div>Stored Hash: {result.stored_hash}</div>
              <div>Calculated Hash: {result.calculated_hash}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
