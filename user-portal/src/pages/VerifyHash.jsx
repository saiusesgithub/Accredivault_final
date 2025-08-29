import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { verifyAPI } from '../services/api';

export default function VerifyHash() {
  const [docId, setDocId] = useState('');
  const [fileHash, setFileHash] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState(null);

  async function handleVerify(e) {
    e.preventDefault();
    if (!docId.trim()) return toast.error('Enter doc_id');
    if (!fileHash.trim()) return toast.error('Enter file hash');
    try {
      setVerifying(true);
      const resp = await verifyAPI.byHash({ doc_id: docId.trim(), file_hash: fileHash.trim() });
      setResult(resp);
      if (resp.valid) toast.success('Verified'); else toast.error('Invalid / Tampered');
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.error || 'Verification failed');
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div>
      <h2>Verify by Hash</h2>
      <p>Enter the document ID and the hash printed/embedded in the PDF.</p>
      <form onSubmit={handleVerify} style={{ display: 'grid', gap: 12, marginTop: 12 }}>
        <label>
          Doc ID
          <input value={docId} onChange={(e) => setDocId(e.target.value)} placeholder="doc-xxxx" />
        </label>
        <label>
          File Hash (SHA-256)
          <input value={fileHash} onChange={(e) => setFileHash(e.target.value)} placeholder="64-hex sha256" />
        </label>
        <button type="submit" disabled={verifying}>Verify</button>
      </form>

      {result && (
        <div style={{ marginTop: 16, padding: 12, border: result.valid ? '1px solid #c8e6c9' : '1px solid #ffcdd2', background: result.valid ? '#f1f8e9' : '#ffebee' }}>
          <div style={{ fontWeight: 600 }}>{result.valid ? 'Verified' : 'Invalid / Tampered'}</div>
          <div>Doc ID: <code>{docId}</code></div>
          {result.doc && (
            <div style={{ marginTop: 8, fontSize: 14 }}>
              <div>Title: {result.doc.title}</div>
              <div>Owner: {result.doc.owner}</div>
              <div>Status: {result.doc.status}</div>
              <div>Uploaded at: {new Date(result.doc.uploaded_at || result.doc.created_at).toLocaleString()}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
