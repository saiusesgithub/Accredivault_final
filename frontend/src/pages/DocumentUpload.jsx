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
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload Document</h1>
        <p className="text-gray-600">Upload and secure your PDF documents with blockchain verification</p>
      </div>

      {/* Upload Form */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title Field */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Document Title
            </label>
            <input
              id="title"
              type="text"
              value={formData.title}
              onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
              placeholder="Enter document title"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
              required
            />
          </div>

          {/* Owner Field */}
          <div>
            <label htmlFor="owner" className="block text-sm font-medium text-gray-700 mb-2">
              Document Owner
            </label>
            <input
              id="owner"
              type="text"
              value={formData.owner}
              onChange={(e) => setFormData((p) => ({ ...p, owner: e.target.value }))}
              placeholder="Enter owner name"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
              required
            />
          </div>

          {/* File Upload Area */}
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
              
              {formData.file ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-center">
                    <div className="w-12 h-12 bg-success-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{formData.file.name}</p>
                    <p className="text-xs text-gray-500">{(formData.file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFormData((p) => ({ ...p, file: null }));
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
                    <p className="text-xs text-gray-500 mt-1">PDF files only, max 10MB</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Uploading document...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary-600 h-2 rounded-full transition-all duration-200 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={uploading || !formData.file}
            className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {uploading ? (
              <div className="flex items-center justify-center space-x-2">
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Uploading...</span>
              </div>
            ) : (
              'Upload Document'
            )}
          </button>
        </form>
      </div>

      {/* Success Result */}
      {result && (
        <div className="mt-8 bg-success-50 border border-success-200 rounded-lg p-6 animate-fade-in">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-success-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-success-800 mb-2">Document Uploaded Successfully</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-gray-700">Document ID:</span>
                  <code className="bg-success-100 text-success-800 px-2 py-1 rounded text-xs font-mono">{result.docId}</code>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="font-medium text-gray-700">SHA-256 Hash:</span>
                  <code className="bg-success-100 text-success-800 px-2 py-1 rounded text-xs font-mono break-all">{result.fileHash}</code>
                </div>
                <p className="text-success-700 mt-3">
                  ✓ Stamped PDF has been downloaded to your device
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


