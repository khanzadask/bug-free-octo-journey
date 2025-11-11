import React from 'react';
import { ReceiveLog, DispatchLog, IssueLog } from '../types';
import DataTable from './DataTable';

interface LogsTabProps {
  receiveLogs: ReceiveLog[];
  dispatchLogs: DispatchLog[];
  issueLogs: IssueLog[];
}

const LogsTab: React.FC<LogsTabProps> = ({ receiveLogs, dispatchLogs, issueLogs }) => {
    
  const receiveHeaders = ["Item Name", "Quantity", "Received Date", "Location", "User", "Created At"];
  const dispatchHeaders = ["Item Name", "Quantity", "Dispatch Date", "From", "To", "User", "Created At"];
  const issueHeaders = ["Item Name", "Quantity", "Issue Date", "From", "Issued To", "User", "Created At"];

  const receiveData = receiveLogs.map(({id, ...rest}) => ({
    item_name: rest.item_name,
    quantity: rest.quantity,
    received_date: rest.received_date,
    location: rest.location,
    user: rest.user,
    created_at: rest.created_at,
  }));
  const dispatchData = dispatchLogs.map(({id, ...rest}) => ({
    item_name: rest.item_name,
    quantity: rest.quantity,
    dispatch_date: rest.dispatch_date,
    location_from: rest.location_from,
    location_to: rest.location_to,
    user: rest.user,
    created_at: rest.created_at,
  }));
  const issueData = issueLogs.map(({id, ...rest}) => ({
    item_name: rest.item_name,
    quantity: rest.quantity,
    issue_date: rest.issue_date,
    location_from: rest.location_from,
    issued_to: rest.issued_to,
    user: rest.user,
    created_at: rest.created_at,
  }));

  return (
    <div className="space-y-8">
      <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
        <h3 className="text-2xl font-bold text-blue-600 mb-6">Receive Logs</h3>
        <DataTable headers={receiveHeaders} data={receiveData} />
      </div>

      <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
        <h3 className="text-2xl font-bold text-blue-600 mb-6">Dispatch Logs</h3>
        <DataTable headers={dispatchHeaders} data={dispatchData} />
      </div>
      
      <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
        <h3 className="text-2xl font-bold text-blue-600 mb-6">Issue Logs</h3>
        <DataTable headers={issueHeaders} data={issueData} />
      </div>
    </div>
  );
};

export default LogsTab;
