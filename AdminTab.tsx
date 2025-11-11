
import React, { useRef } from 'react';

interface AdminTabProps {
  onWipe: () => void;
  onBackup: () => void;
  onRestore: (file: File) => void;
}

const AdminTab: React.FC<AdminTabProps> = ({ onWipe, onBackup, onRestore }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleWipe = () => {
    if (window.confirm("Are you sure you want to wipe all data? This action cannot be undone.")) {
      onWipe();
    }
  };

  const handleRestoreClick = () => {
    fileInputRef.current?.click();
  }
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if(window.confirm("Are you sure you want to restore from this backup? This will overwrite all current data.")) {
        onRestore(file);
      }
    }
  };

  return (
    <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200 max-w-2xl mx-auto">
      <h3 className="text-2xl font-bold text-blue-600 mb-6">Admin Utilities</h3>
      <div className="space-y-6">
        <div className="p-4 border border-green-300 bg-green-50 rounded-md">
          <h4 className="font-semibold text-green-800">Backup & Restore</h4>
          <p className="text-sm text-green-700 mt-1">Download all application data to a JSON file or restore from a previous backup.</p>
          <div className="mt-3 space-x-2">
            <button 
              onClick={onBackup}
              className="bg-green-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-600 transition duration-150 ease-in-out"
            >
              Backup to JSON
            </button>
            <button 
              onClick={handleRestoreClick}
              className="bg-gray-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-600 transition duration-150 ease-in-out"
            >
              Restore from JSON
            </button>
            <input type="file" accept=".json" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
          </div>
        </div>
        <div className="p-4 border border-red-300 bg-red-50 rounded-md">
          <h4 className="font-semibold text-red-800">Wipe Database</h4>
          <p className="text-sm text-red-700 mt-1">Danger Zone: This will permanently delete all inventory data from your browser's local storage.</p>
          <button 
            onClick={handleWipe}
            className="mt-3 bg-red-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition duration-150 ease-in-out"
          >
            Wipe All Data
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminTab;
