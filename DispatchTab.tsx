import React, { useState, useEffect } from 'react';
import { Item } from '../types';

interface DispatchTabProps {
  items: Item[];
  onDispatch: (itemName: string, quantity: number, dispatchDate: string, locationFrom: string, locationTo: string) => void;
  fromLocations: string[];
  toLocations: string[];
}

const DispatchTab: React.FC<DispatchTabProps> = ({ items, onDispatch, fromLocations, toLocations }) => {
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [dispatchDate, setDispatchDate] = useState(new Date().toISOString().split('T')[0]);
  const [locationFrom, setLocationFrom] = useState(fromLocations[0] || 'Warehouse');
  const [locationTo, setLocationTo] = useState(toLocations.find(l => l !== fromLocations[0]) || toLocations[0] || 'Corporate Office');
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

  useEffect(() => {
    // Ensure the default 'to' location is not the same as the default 'from' location
    if (locationFrom === locationTo) {
      setLocationTo(toLocations.find(l => l !== locationFrom) || toLocations[0] || '');
    }
  }, [locationFrom, locationTo, toLocations]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!itemName.trim() || quantity <= 0) {
      setMessage({ type: 'error', text: 'Please fill in item name and quantity.' });
      return;
    }
    if (locationFrom === locationTo) {
      setMessage({ type: 'error', text: 'From and To locations cannot be the same.' });
      return;
    }
    try {
      onDispatch(itemName.trim(), quantity, dispatchDate, locationFrom, locationTo);
      setMessage({ type: 'success', text: 'Dispatch recorded.' });
      setItemName('');
      setQuantity(1);
    } catch (error) {
      setMessage({ type: 'error', text: (error as Error).message });
    }
  };

  return (
    <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200 max-w-4xl mx-auto">
      <h3 className="text-2xl font-bold text-blue-600 mb-6">Dispatch Item (Stock Transfer)</h3>
      {message && (
        <div className={`p-4 mb-4 rounded-md text-white ${message.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
          {message.text}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="d_item_name" className="block text-sm font-medium text-gray-700">Item Name</label>
          <input 
            type="text" 
            id="d_item_name" 
            list="item-list"
            value={itemName} 
            onChange={(e) => setItemName(e.target.value)} 
            className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            <datalist id="item-list">
                {items.map(item => <option key={item.id} value={item.name} />)}
            </datalist>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="location_from" className="block text-sm font-medium text-gray-700">From</label>
            <select id="location_from" value={locationFrom} onChange={(e) => setLocationFrom(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
              {fromLocations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="location_to" className="block text-sm font-medium text-gray-700">To</label>
            <select id="location_to" value={locationTo} onChange={(e) => setLocationTo(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
              {toLocations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
            </select>
          </div>
        </div>

        <div>
            <label htmlFor="d_quantity" className="block text-sm font-medium text-gray-700">Quantity to Dispatch</label>
            <div className="mt-1 relative rounded-md shadow-sm">
                <input type="number" id="d_quantity" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value))} min="1" step="1" className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className={`sm:text-sm ${quantity > availableStock ? 'text-red-500' : 'text-gray-500'}`}>
                        Available: {availableStock}
                    </span>
                </div>
            </div>
        </div>
        
        <div>
          <label htmlFor="d_dispatch_date" className="block text-sm font-medium text-gray-700">Dispatch Date</label>
          <input type="date" id="d_dispatch_date" value={dispatchDate} onChange={(e) => setDispatchDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
        </div>
        
        <button type="submit" className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out">
          Save Dispatch
        </button>
      </form>
    </div>
  );
};

export default DispatchTab;