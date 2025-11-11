
import React from 'react';

interface DataTableProps {
  headers: string[];
  data: any[];
}

const DataTable: React.FC<DataTableProps> = ({ headers, data }) => {
  const keys = data.length > 0 ? Object.keys(data[0]) : [];

  return (
    <div className="overflow-x-auto rounded-lg shadow-md border border-gray-200 bg-white">
      <table className="w-full text-sm text-left text-gray-600">
        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
          <tr>
            {headers.map((header, index) => (
              <th key={index} scope="col" className="px-6 py-3">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((row, rowIndex) => (
              <tr key={rowIndex} className="bg-white border-b hover:bg-gray-50">
                {keys.map((key, cellIndex) => (
                  <td key={cellIndex} className="px-6 py-4">
                    {row[key]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={headers.length} className="px-6 py-4 text-center text-gray-500">
                No data available.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
