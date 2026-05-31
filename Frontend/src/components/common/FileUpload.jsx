import React, { useState } from 'react';
import { useField } from 'formik';
import { Upload, FileText, CheckCircle, Trash2, Download } from 'lucide-react';

const FileUpload = ({ label, accept = '.pdf,.png,.jpg,.jpeg', maxSizeMb = 5, ...props }) => {
  const [field, meta, helpers] = useField(props.name);
  const [fileName, setFileName] = useState(field.value ? 'Attached_Bill_Receipt.pdf' : '');
  const [fileSize, setFileSize] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [error, setError] = useState('');

  const hasError = (meta.touched && meta.error) || error;

  const processFile = (file) => {
    setError('');
    
    if (!file) return;

    // Check size limit
    const sizeInMb = file.size / (1024 * 1024);
    if (sizeInMb > maxSizeMb) {
      const errMsg = `File exceeds the maximum size limit of ${maxSizeMb}MB.`;
      setError(errMsg);
      helpers.setError(errMsg);
      return;
    }

    // Check allowed extensions
    const ext = file.name.split('.').pop().toLowerCase();
    const allowed = accept.replace(/\./g, '').split(',');
    if (!allowed.includes(ext)) {
      const errMsg = `Invalid file format. Allowed formats: ${accept}`;
      setError(errMsg);
      helpers.setError(errMsg);
      return;
    }

    // Capture details for mockup preview
    setFileName(file.name);
    setFileSize((file.size / 1024).toFixed(1) + ' KB');
    
    const fakeUrl = URL.createObjectURL(file);
    setFileUrl(fakeUrl);
    
    // Save to Formik state (we'll save the filename or fake url)
    helpers.setValue(file.name);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    processFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    processFile(file);
  };

  const clearFile = () => {
    setFileName('');
    setFileSize('');
    setFileUrl('');
    setError('');
    helpers.setValue('');
  };

  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium text-slate-700 mb-1">
          {label} {props.required && <span className="text-red-500">*</span>}
        </label>
      )}

      {!fileName ? (
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-lg p-5 text-center cursor-pointer transition-all duration-200
            ${hasError 
              ? 'border-red-300 bg-red-50/20 hover:bg-red-50/40' 
              : 'border-slate-200 hover:border-brand-400 bg-slate-50/50 hover:bg-slate-50'
            }`}
        >
          <input
            type="file"
            accept={accept}
            onChange={handleFileChange}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center justify-center gap-1.5">
            <div className="p-2.5 bg-white rounded-full shadow-sm text-slate-400 border border-slate-100">
              <Upload className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-slate-600">
              Click to upload or drag & drop
            </p>
            <p className="text-xs text-slate-400">
              {accept.toUpperCase().replace(/\./g, ' ')} up to {maxSizeMb}MB
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-white/70 backdrop-blur-sm shadow-sm animate-fade-in">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 bg-brand-50 text-brand-500 rounded-md border border-brand-100 flex-shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-700 truncate">{fileName}</p>
              <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                {fileSize || 'N/A'} <CheckCircle className="w-3.5 h-3.5 text-green-500 inline" /> Approved Size & Format
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5">
            {fileUrl && (
              <a
                href={fileUrl}
                download={fileName}
                className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-700 rounded-md transition-colors"
                title="Download Receipt"
              >
                <Download className="w-4 h-4" />
              </a>
            )}
            <button
              type="button"
              onClick={clearFile}
              className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-md transition-colors"
              title="Delete Attachment"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {hasError && (
        <div className="mt-1 text-xs text-red-500 flex items-center gap-1 animate-fade-in">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500" />
          {meta.error || error}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
