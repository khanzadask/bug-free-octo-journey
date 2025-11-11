
import React, { useMemo } from 'react';
import { Item } from '../types';
import DataTable from './DataTable';
import { exportToCSV } from '../utils/csv';

interface StockTabProps {
  items: Item[];
  locations: string[];
}

const StockTab: React.FC<StockTabProps> = ({ items, locations }) => {
  const { stockData, headers } = useMemo(() => {
    const sortedLocations = [...locations].sort();
    
    const data = items.map(item => {
      const row: { [key: string]: string | number } = {
        'Item Name': item.name,
      };
      
      let total = 0;
      sortedLocations.forEach(loc => {
        const quantity = item.stock[loc] || 0;
        row[loc] = quantity;
        total += quantity;
      });
      row['Total'] = total;
      row['Last Received'] = item.last_received;

      return row;
    }).sort((a,b) => (a['Item Name'] as string).localeCompare(b['Item Name'] as string));
    
    const tableHeaders = ['Item Name', ...sortedLocations, 'Total', 'Last Received'];
    return { stockData: data, headers: tableHeaders };
  }, [items, locations]);


  return (
    <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-bold text-blue-600">Stock Summary by Location</h3>
        <button 
          onClick={() => exportToCSV(stockData, 'stock_summary.csv')}
          className="bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition duration-150 ease-in-out"
        >
          Export to CSV
        </button>
      </div>
      <DataTable headers={headers} data={stockData} />
    </div>
  );
};

export default StockTab;
