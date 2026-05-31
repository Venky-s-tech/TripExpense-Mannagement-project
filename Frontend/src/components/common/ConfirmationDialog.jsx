import React from 'react';
import Modal from './Modal';
import Button from './Button';
import { AlertTriangle } from 'lucide-react';

const ConfirmationDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message = 'This action cannot be undone. Please confirm to proceed.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger', // primary, danger, success
  loading = false
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="flex flex-col items-center text-center gap-4 animate-fade-in">
        <div className={`p-3 rounded-full border-4 ${
          variant === 'danger' 
            ? 'bg-red-50 border-red-100 text-red-500' 
            : variant === 'success'
              ? 'bg-emerald-50 border-emerald-100 text-emerald-500'
              : 'bg-brand-50 border-brand-100 text-brand-500'
        }`}>
          <AlertTriangle className="w-8 h-8" />
        </div>
        
        <div>
          <p className="text-sm text-slate-500 leading-relaxed">
            {message}
          </p>
        </div>

        <div className="flex items-center gap-3 w-full mt-2">
          <Button
            variant="secondary"
            onClick={onClose}
            className="flex-1"
            disabled={loading}
          >
            {cancelText}
          </Button>
          <Button
            variant={variant}
            onClick={onConfirm}
            loading={loading}
            className="flex-1"
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmationDialog;
// Note: We need a slight CSS adjustment for Button sizes in secondary
