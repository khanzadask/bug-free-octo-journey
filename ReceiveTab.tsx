import React, { useState } from 'react';
import { parseCSV } from '../utils/csv';

interface ReceiveTabProps {
  onReceive: (itemName: string, quantity: number, receivedDate: string, location: string) => void;
  onBulkReceive: (items: any[]) => void;
  locations: string[];
}

const ReceiveTab: React.FC<ReceiveTabProps> = ({ onReceive, onBulkReceive, locations }) => {
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [receivedDate, setReceivedDate] = useState(new Date().toISOString().split('T')[0]);
  const [location, setLocation] = useState(locations[0] || 'Warehouse');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || quantity <= 0) {
      setMessage({ type: 'error', text: 'Please fill in item name and quantity.' });
      return;
    }
    try {
      onReceive(itemName.trim(), quantity, receivedDate, location);
      setMessage({ type: 'success', text: 'Item received & stock updated.' });
      setItemName('');
      setQuantity(1);
    } catch (error) {
      setMessage({ type: 'error', text: (error as Error).message });
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        setMessage(null);
        const data = await parseCSV(e.target.files[0]);
        onBulkReceive(data);
        setMessage({ type: 'success', text: 'Bulk import complete.' });
      } catch (error) {
        setMessage({ type: 'error', text: `Failed to parse file: ${(error as Error).message}` });
      }
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div className="md:col-span-2 bg-white p-8 rounded-lg shadow-md border border-gray-200">
        <h3 className="text-2xl font-bold text-blue-600 mb-6">Receive Item</h3>
        {message && (
          <div className={`p-4 mb-4 rounded-md text-white ${message.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
            {message.text}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="item_name" className="block text-sm font-medium text-gray-700">Item Name</label>
              <input type="text" id="item_name" value={itemName} onChange={(e) => setItemName(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">Quantity</label>
              <input type="number" id="quantity" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value))} min="1" step="1" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="received_date" className="block text-sm font-medium text-gray-700">Received Date</label>
              <input type="date" id="received_date" value={receivedDate} onChange={(e) => setReceivedDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
            <div>
              <label htmlFor="location" className="block text-sm font-medium text-gray-700">Location</label>
              <select id="location" value={location} onChange={(e) => setLocation(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out">
            Save Receive
          </button>
        </form>
      </div>
      <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
        <h3 className="text-2xl font-bold text-blue-600 mb-6">Bulk Import</h3>
        <p className="text-sm text-gray-600 mb-4">Upload a CSV file with columns: item_name, quantity, received_date, location.</p>
        <input type="file" accept=".csv" onChange={handleFileChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
      </div>
    </div>
  );
};

export default ReceiveTab;