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
      if (resp.is_valid) toast.success('Document verified successfully!'); 
      else toast.error('Verification failed - document may be tampered');
    } catch (err) {
      console.error('Verification error:', err);
      toast.error(err?.response?.data?.error || 'Verification failed');
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Verify by File</h1>
        <p className="text-gray-600">Upload the original PDF document to verify its authenticity</p>
      </div>

      {/* Verification Form */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
        <form onSubmit={handleVerify} className="space-y-6">
          <div>
            <label htmlFor="docId" className="block text-sm font-medium text-gray-700 mb-2">
              Document ID
            </label>
            <input
              id="docId"
              type="text"
              value={docId}
              onChange={(e) => setDocId(e.target.value)}
              placeholder="e.g., doc-abc12345"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
              required
            />
            <p className="text-sm text-gray-500 mt-1">
              The document ID provided when the document was uploaded
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              PDF Document
            </label>
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-200 ${
                isDragActive
                  ? 'border-primary-400 bg-primary-50'
                  : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
              }`}
            >
              <input {...getInputProps()} />
              
              {file ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-center">
                    <div className="w-12 h-12 bg-success-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{file.name}</p>
                    <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFile(null);
                    }}
                    className="text-sm text-error-600 hover:text-error-700 font-medium"
                  >
                    Remove file
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-center">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {isDragActive ? 'Drop the PDF here' : 'Drag & drop a PDF here, or click to select'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">PDF files only, max 20MB</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={verifying || !file}
            className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {verifying ? (
              <div className="flex items-center justify-center space-x-2">
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Verifying...</span>
              </div>
            ) : (
              'Verify Document'
            )}
          </button>
        </form>
      </div>

      {/* Results */}
      {result && (
        <div className={`mt-8 rounded-lg p-6 animate-fade-in ${
          result.is_valid 
            ? 'bg-success-50 border border-success-200' 
            : 'bg-error-50 border border-error-200'
        }`}>
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                result.is_valid ? 'bg-success-100' : 'bg-error-100'
              }`}>
                {result.is_valid ? (
                  <svg className="w-5 h-5 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5 text-error-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </div>
            </div>
            <div className="flex-1">
              <h3 className={`text-lg font-semibold mb-2 ${
                result.is_valid ? 'text-success-800' : 'text-error-800'
              }`}>
                {result.is_valid ? 'Document Verified Successfully' : 'Verification Failed'}
              </h3>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-gray-700">Document ID:</span>
                  <code className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs font-mono">
                    {result.document_id || docId}
                  </code>
                </div>
                
                {result.document_title && (
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-700">Title:</span>
                    <span className="text-gray-600">{result.document_title}</span>
                  </div>
                )}
                
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-gray-700">Method:</span>
                  <span className="text-gray-600">{result.verification_method}</span>
                </div>
                
                {result.notification_created && (
                  <div className="text-warning-600 text-xs">
                    ⚠️ Verification failure notification sent to admin
                  </div>
                )}
              </div>

              {/* Hash Comparison Details */}
              {!result.is_valid && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-2">Hash Comparison Details:</h4>
                  <div className="space-y-2 text-xs font-mono">
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-600">Stored Hash:</span>
                      <code className="bg-white px-2 py-1 rounded border">
                        {result.stored_hash}
                      </code>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-600">Calculated Hash:</span>
                      <code className="bg-white px-2 py-1 rounded border">
                        {result.calculated_hash}
                      </code>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
