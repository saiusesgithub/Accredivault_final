import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { documentAPI } from '../services/api';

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
      const resp = await documentAPI.verifyByHash({ doc_id: docId.trim(), file_hash: fileHash.trim() });
      setResult(resp);
      if (resp.is_valid) toast.success('Verified'); else toast.error('Invalid / Tampered');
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
              <div>Provided Hash: {result.provided_hash}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
