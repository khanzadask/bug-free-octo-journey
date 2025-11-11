import React, { useState, useMemo } from 'react';
import { ReceiveLog, DispatchLog, IssueLog } from '../types';
import DataTable from './DataTable';
import { exportToCSV } from '../utils/csv';

interface SearchTabProps {
  receiveLogs: ReceiveLog[];
  dispatchLogs: DispatchLog[];
  issueLogs: IssueLog[];
  locations: string[];
}

const SearchTab: React.FC<SearchTabProps> = ({ receiveLogs, dispatchLogs, issueLogs, locations }) => {
  const [query, setQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [location, setLocation] = useState('');

  const clearFilters = () => {
    setQuery('');
    setDateFrom('');
    setDateTo('');
    setLocation('');
  };

  const filteredReceiveLogs = useMemo(() => {
    return receiveLogs.filter(log => {
      const logDate = new Date(log.received_date);
      if (query && !log.item_name.toLowerCase().includes(query.toLowerCase())) return false;
      if (dateFrom && logDate < new Date(dateFrom)) return false;
      if (dateTo && logDate > new Date(dateTo)) return false;
      if (location && log.location !== location) return false;
      return true;
    });
  }, [query, dateFrom, dateTo, location, receiveLogs]);

  const filteredDispatchLogs = useMemo(() => {
    return dispatchLogs.filter(log => {
      const logDate = new Date(log.dispatch_date);
      if (query && !log.item_name.toLowerCase().includes(query.toLowerCase())) return false;
      if (dateFrom && logDate < new Date(dateFrom)) return false;
      if (dateTo && logDate > new Date(dateTo)) return false;
      if (location && (log.location_from !== location && log.location_to !== location)) return false;
      return true;
    });
  }, [query, dateFrom, dateTo, location, dispatchLogs]);
  
  const filteredIssueLogs = useMemo(() => {
    return issueLogs.filter(log => {
      const logDate = new Date(log.issue_date);
      if (query && !log.item_name.toLowerCase().includes(query.toLowerCase())) return false;
      if (dateFrom && logDate < new Date(dateFrom)) return false;
      if (dateTo && logDate > new Date(dateTo)) return false;
      if (location && log.location_from !== location) return false;
      return true;
    });
  }, [query, dateFrom, dateTo, location, issueLogs]);

  const receiveHeaders = ["Item Name", "Quantity", "Received Date", "Location", "User", "Created At"];
  const dispatchHeaders = ["Item Name", "Quantity", "Dispatch Date", "From", "To", "User", "Created At"];
  const issueHeaders = ["Item Name", "Quantity", "Issue Date", "From", "Issued To", "User", "Created At"];
  
  const receiveData = filteredReceiveLogs.map(({id, ...rest}) => rest);
  const dispatchData = filteredDispatchLogs.map(({id, ...rest}) => rest);
  const issueData = filteredIssueLogs.map(({id, ...rest}) => rest);

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h3 className="text-2xl font-bold text-blue-600 mb-4">Advanced Log Search</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <input type="text" placeholder="Item Name contains..." value={query} onChange={(e) => setQuery(e.target.value)} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
          <select value={location} onChange={e => setLocation(e.target.value)} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
            <option value="">Any Location</option>
            {locations.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
          <input type="date" title="Date from" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
          <input type="date" title="Date to" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
          <button onClick={clearFilters} className="bg-gray-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-600 transition duration-150 ease-in-out">
            Clear Filters
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <div className="flex justify-between items-center mb-4">
            <h4 className="text-xl font-semibold text-gray-800">Receive Logs ({filteredReceiveLogs.length})</h4>
            <button onClick={() => exportToCSV(receiveData, "filtered_receive_logs.csv")} className="bg-green-600 text-white font-bold py-1 px-3 text-sm rounded-lg hover:bg-green-700">Export CSV</button>
        </div>
        <DataTable headers={receiveHeaders} data={receiveData} />
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <div className="flex justify-between items-center mb-4">
            <h4 className="text-xl font-semibold text-gray-800">Dispatch Logs ({filteredDispatchLogs.length})</h4>
            <button onClick={() => exportToCSV(dispatchData, "filtered_dispatch_logs.csv")} className="bg-green-600 text-white font-bold py-1 px-3 text-sm rounded-lg hover:bg-green-700">Export CSV</button>
        </div>
        <DataTable headers={dispatchHeaders} data={dispatchData} />
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <div className="flex justify-between items-center mb-4">
            <h4 className="text-xl font-semibold text-gray-800">Issue Logs ({filteredIssueLogs.length})</h4>
            <button onClick={() => exportToCSV(issueData, "filtered_issue_logs.csv")} className="bg-green-600 text-white font-bold py-1 px-3 text-sm rounded-lg hover:bg-green-700">Export CSV</button>
        </div>
        <DataTable headers={issueHeaders} data={issueData} />
      </div>
    </div>
  );
};

export default SearchTab;
