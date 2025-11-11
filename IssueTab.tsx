import React, { useState, useEffect } from 'react';
import { Item } from '../types';
import { parseCSV } from '../utils/csv';

interface IssueTabProps {
  items: Item[];
  onIssue: (itemName: string, quantity: number, issueDate: string, locationFrom: string, issuedTo: string) => void;
  onBulkIssue: (items: any[]) => void;
  locations: string[];
}

const IssueTab: React.FC<IssueTabProps> = ({ items, onIssue, onBulkIssue, locations }) => {
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [locationFrom, setLocationFrom] = useState(locations[0] || 'Warehouse');
  const [issuedTo, setIssuedTo] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [availableStock, setAvailableStock] = useState(0);

  useEffect(() => {
    const selectedItem = items.find(i => i.name.toLowerCase() === itemName.toLowerCase());
    if (selectedItem) {
      setAvailableStock(selectedItem.stock[locationFrom] || 0);
    } else {
      setAvailableStock(0);
    }
  }, [itemName, locationFrom, items]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!itemName.trim() || quantity <= 0 || !issuedTo.trim()) {
      setMessage({ type: 'error', text: 'Please fill in all fields: Item Name, Quantity, and Issued To.' });
      return;
    }
    try {
      onIssue(itemName.trim(), quantity, issueDate, locationFrom, issuedTo.trim());
      setMessage({ type: 'success', text: 'Item issue recorded successfully.' });
      setItemName('');
      setQuantity(1);
      setIssuedTo('');
    } catch (error) {
      setMessage({ type: 'error', text: (error as Error).message });
    }
  };
  
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        setMessage(null);
        const data = await parseCSV(e.target.files[0]);
        onBulkIssue(data);
        setMessage({ type: 'success', text: 'Bulk issue import complete.' });
      } catch (error) {
        setMessage({ type: 'error', text: `Failed to parse file: ${(error as Error).message}` });
      }
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div className="md:col-span-2 bg-white p-8 rounded-lg shadow-md border border-gray-200">
        <h3 className="text-2xl font-bold text-blue-600 mb-6">Issue Item from Stock</h3>
        {message && (
          <div className={`p-4 mb-4 rounded-md text-white ${message.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
            {message.text}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                  <label htmlFor="i_item_name" className="block text-sm font-medium text-gray-700">Item Name</label>
                  <input 
                      type="text" 
                      id="i_item_name" 
                      list="item-list"
                      value={itemName} 
                      onChange={(e) => setItemName(e.target.value)} 
                      className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                  <datalist id="item-list">
                      {items.map(item => <option key={item.id} value={item.name} />)}
                  </datalist>
              </div>
              <div>
                  <label htmlFor="i_location_from" className="block text-sm font-medium text-gray-700">From Location</label>
                  <select id="i_location_from" value={locationFrom} onChange={(e) => setLocationFrom(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                  {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                  </select>
              </div>
          </div>
          
          <div>
              <label htmlFor="i_quantity" className="block text-sm font-medium text-gray-700">Quantity to Issue</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                  <input type="number" id="i_quantity" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value))} min="1" step="1" className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <span className={`sm:text-sm ${quantity > availableStock ? 'text-red-500' : 'text-gray-500'}`}>
                          Available: {availableStock}
                      </span>
                  </div>
              </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                  <label htmlFor="issued_to" className="block text-sm font-medium text-gray-700">Issued To (CM No./Name)</label>
                  <input type="text" id="issued_to" value={issuedTo} onChange={(e) => setIssuedTo(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
              </div>
              <div>
                  <label htmlFor="i_issue_date" className="block text-sm font-medium text-gray-700">Issue Date</label>
                  <input type="date" id="i_issue_date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
              </div>
          </div>
          
          <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out">
            Record Issue
          </button>
        </form>
      </div>
      <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
        <h3 className="text-2xl font-bold text-blue-600 mb-6">Bulk Import</h3>
        <p className="text-sm text-gray-600 mb-4">Upload a CSV file with columns: item_name, quantity, issue_date, location_from, issued_to.</p>
        <input type="file" accept=".csv" onChange={handleFileChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
      </div>
    </div>
  );
};

export default IssueTab;
