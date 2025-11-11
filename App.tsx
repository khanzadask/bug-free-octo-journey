import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Item, ReceiveLog, DispatchLog, IssueLog, Tab } from './types';
import * as db from './services/db';
import { DashboardIcon, ReceiveIcon, DispatchIcon, IssueIcon, SearchIcon, StockIcon, LogsIcon, AdminIcon } from './components/icons';

import ReceiveTab from './components/ReceiveTab';
import DispatchTab from './components/DispatchTab';
import StockTab from './components/StockTab';
import SearchTab from './components/SearchTab';
import LogsTab from './components/LogsTab';
import AdminTab from './components/AdminTab';
import IssueTab from './components/IssueTab';


const LOCATIONS = [
  "Warehouse", "Corporate Office", "DMC", "WTC", "SAFA", "EMP", "PKGS", 
  "IWC-DML", "IWC-KINGSON", "IWC-LUCKYONE", "IWC-DMTR", "IWC-SIALKOT", "IWC-RAWALPINDI"
].sort();

const RECEIVE_AND_DISPATCH_FROM_LOCATIONS = ["Warehouse", "Corporate Office"];

// Dashboard Component
const DashboardTab: React.FC<{ items: Item[]; receiveLogs: ReceiveLog[], dispatchLogs: DispatchLog[], issueLogs: IssueLog[] }> = ({ items, receiveLogs, dispatchLogs, issueLogs }) => {
    const LOW_STOCK_THRESHOLD = 10;

    const { kpis, lowStockItems } = useMemo(() => {
        const totalStockPerItem = items.map(item => ({
            name: item.name,
            total: Object.values(item.stock).reduce((s, q) => s + q, 0)
        }));

        const lowStock = totalStockPerItem.filter(item => item.total > 0 && item.total <= LOW_STOCK_THRESHOLD);

        const totalStock = totalStockPerItem.reduce((sum, item) => sum + item.total, 0);
        const uniqueLocations = new Set<string>();
        items.forEach(item => Object.keys(item.stock).forEach(loc => {
            if (item.stock[loc] > 0) uniqueLocations.add(loc);
        }));
        
        return {
            kpis: {
                totalItems: items.length,
                totalStock: totalStock,
                locationsCount: uniqueLocations.size,
            },
            lowStockItems: lowStock,
        };
    }, [items]);

    const chartData = useMemo(() => {
        const monthlyData: { [key: string]: { received: number, stockOut: number } } = {};
        const today = new Date();
        for (let i = 11; i >= 0; i--) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            monthlyData[key] = { received: 0, stockOut: 0 };
        }

        receiveLogs.forEach(log => {
            const key = log.received_date.substring(0, 7);
            if (monthlyData[key]) monthlyData[key].received += log.quantity;
        });
        dispatchLogs.forEach(log => {
            const key = log.dispatch_date.substring(0, 7);
            if (monthlyData[key]) monthlyData[key].stockOut += log.quantity;
        });
        issueLogs.forEach(log => {
            const key = log.issue_date.substring(0, 7);
            if (monthlyData[key]) monthlyData[key].stockOut += log.quantity;
        });
        
        return Object.entries(monthlyData).map(([month, data]) => ({ month, ...data }));
    }, [receiveLogs, dispatchLogs, issueLogs]);
    
    const maxChartValue = Math.max(10, ...chartData.flatMap(d => [d.received, d.stockOut]));

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 text-center">
                    <h4 className="text-lg font-semibold text-gray-500">Total Unique Items</h4>
                    <p className="text-4xl font-bold text-blue-600 mt-2">{kpis.totalItems}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 text-center">
                    <h4 className="text-lg font-semibold text-gray-500">Total Stock Quantity</h4>
                    <p className="text-4xl font-bold text-blue-600 mt-2">{kpis.totalStock}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200 text-center">
                    <h4 className="text-lg font-semibold text-gray-500">Active Locations</h4>
                    <p className="text-4xl font-bold text-blue-600 mt-2">{kpis.locationsCount}</p>
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md border border-gray-200">
                    <h3 className="text-2xl font-bold text-blue-600 mb-4">Monthly Transactions (Last 12 Months)</h3>
                    <div className="flex space-x-2 h-64 items-end">
                        {chartData.map(({ month, received, stockOut }) => (
                            <div key={month} className="flex-1 flex flex-col items-center justify-end">
                                <div className="flex items-end w-full h-full space-x-1 justify-center">
                                    <div title={`Received: ${received}`} className="bg-green-400 w-1/2 rounded-t" style={{ height: `${(received / maxChartValue) * 100}%` }}></div>
                                    <div title={`Stock Out: ${stockOut}`} className="bg-red-400 w-1/2 rounded-t" style={{ height: `${(stockOut / maxChartValue) * 100}%` }}></div>
                                </div>
                                <div className="text-xs text-gray-500 mt-1">{new Date(month + '-02').toLocaleString('default', { month: 'short' })}</div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                    <h3 className="text-2xl font-bold text-blue-600 mb-4">Low Stock Items</h3>
                    {lowStockItems.length > 0 ? (
                        <ul className="space-y-2 max-h-64 overflow-y-auto">
                           {lowStockItems.map(item => (
                               <li key={item.name} className="flex justify-between items-center text-sm p-2 bg-yellow-50 rounded">
                                   <span className="font-medium text-gray-700">{item.name}</span>
                                   <span className="font-bold text-red-600">{item.total}</span>
                               </li>
                           ))}
                        </ul>
                    ) : (
                        <p className="text-gray-500 mt-4">No items are low on stock.</p>
                    )}
                </div>
            </div>
        </div>
    );
};


const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.Dashboard);
  const [items, setItems] = useState<Item[]>([]);
  const [receiveLogs, setReceiveLogs] = useState<ReceiveLog[]>([]);
  const [dispatchLogs, setDispatchLogs] = useState<DispatchLog[]>([]);
  const [issueLogs, setIssueLogs] = useState<IssueLog[]>([]);
  const [currentUser, setCurrentUser] = useState<string>('Admin');

  const loadData = useCallback(() => {
    setItems(db.getItems());
    setReceiveLogs(db.getReceiveLogs());
    setDispatchLogs(db.getDispatchLogs());
    setIssueLogs(db.getIssueLogs());
    console.log("Data reloaded");
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);
  
  const allLocations = useMemo(() => {
    const locations = new Set(LOCATIONS);
    items.forEach(item => Object.keys(item.stock).forEach(loc => locations.add(loc)));
    return Array.from(locations).sort();
  }, [items]);

  const handleReceive = (itemName: string, quantity: number, receivedDate: string, location: string) => {
    db.addReceive(itemName, quantity, receivedDate, location, currentUser);
    loadData();
  };
  
  const handleBulkReceive = (importedItems: any[]) => {
    importedItems.forEach(item => {
        const { item_name, quantity, received_date, location } = item;
        if(item_name && quantity && received_date && location) {
            db.addReceive(String(item_name), parseInt(quantity, 10), String(received_date), String(location), currentUser);
        }
    });
    loadData();
  };

  const handleDispatch = (itemName: string, quantity: number, dispatchDate: string, locationFrom: string, locationTo: string) => {
    db.addDispatch(itemName, quantity, dispatchDate, locationFrom, locationTo, currentUser);
    loadData();
  };

  const handleIssue = (itemName: string, quantity: number, issueDate: string, locationFrom: string, issuedTo: string) => {
    db.addIssue(itemName, quantity, issueDate, locationFrom, issuedTo, currentUser);
    loadData();
  };

  const handleBulkIssue = (importedItems: any[]) => {
    importedItems.forEach(item => {
        const { item_name, quantity, issue_date, location_from, issued_to } = item;
        if(item_name && quantity && issue_date && location_from && issued_to) {
            try {
                db.addIssue(String(item_name), parseInt(quantity, 10), String(issue_date), String(location_from), String(issued_to), currentUser);
            } catch (error) {
                console.error(`Failed to bulk issue item ${item_name}:`, (error as Error).message);
                // Optionally: alert the user about the specific error
                // alert(`Error processing ${item_name}: ${(error as Error).message}`);
            }
        }
    });
    loadData();
  };

  const handleWipe = () => {
    db.wipeDatabase();
    loadData();
    alert("Database has been wiped successfully.");
  };

  const handleBackup = () => {
    const dataStr = db.getBackupData();
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `inventory_backup_${new Date().toISOString().split('T')[0]}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleRestore = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const text = e.target?.result;
            if (typeof text !== 'string') throw new Error("File could not be read");
            db.restoreBackupData(text);
            loadData();
            alert("Data restored successfully.");
        } catch (error) {
            alert(`Error restoring data: ${(error as Error).message}`);
        }
    };
    reader.readAsText(file);
  };


  const TABS_CONFIG = {
    [Tab.Dashboard]: { icon: DashboardIcon, component: <DashboardTab items={items} receiveLogs={receiveLogs} dispatchLogs={dispatchLogs} issueLogs={issueLogs} /> },
    [Tab.Receive]: { icon: ReceiveIcon, component: <ReceiveTab onReceive={handleReceive} onBulkReceive={handleBulkReceive} locations={RECEIVE_AND_DISPATCH_FROM_LOCATIONS} /> },
    [Tab.Dispatch]: { icon: DispatchIcon, component: <DispatchTab items={items} onDispatch={handleDispatch} fromLocations={RECEIVE_AND_DISPATCH_FROM_LOCATIONS} toLocations={allLocations} /> },
    [Tab.Issue]: { icon: IssueIcon, component: <IssueTab items={items} onIssue={handleIssue} onBulkIssue={handleBulkIssue} locations={allLocations} /> },
    [Tab.Search]: { icon: SearchIcon, component: <SearchTab receiveLogs={receiveLogs} dispatchLogs={dispatchLogs} issueLogs={issueLogs} locations={allLocations} /> },
    [Tab.Stock]: { icon: StockIcon, component: <StockTab items={items} locations={allLocations} /> },
    [Tab.Logs]: { icon: LogsIcon, component: <LogsTab receiveLogs={receiveLogs} dispatchLogs={dispatchLogs} issueLogs={issueLogs} /> },
    [Tab.Admin]: { icon: AdminIcon, component: <AdminTab onWipe={handleWipe} onBackup={handleBackup} onRestore={handleRestore} /> },
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <h1 className="text-3xl font-bold text-blue-600">
              📦 Dynamic Inventory System
            </h1>
            <div className="flex items-center">
              <label htmlFor="user" className="text-sm font-medium text-gray-700 mr-2">User:</label>
              <input type="text" id="user" value={currentUser} onChange={(e) => setCurrentUser(e.target.value)} className="w-32 px-2 py-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" />
            </div>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="mb-6">
          <div className="sm:hidden">
            <select id="tabs" name="tabs" className="block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm" value={activeTab} onChange={(e) => setActiveTab(e.target.value as Tab)} >
              {Object.values(Tab).map((tab) => <option key={tab}>{tab}</option>)}
            </select>
          </div>
          <div className="hidden sm:block">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                {Object.values(Tab).map((tab) => {
                  const { icon: Icon } = TABS_CONFIG[tab];
                  return (
                    <button key={tab} onClick={() => setActiveTab(tab)} className={`${ activeTab === tab ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300' } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center transition-colors duration-200`} >
                      <Icon className="mr-2 h-5 w-5" />
                      {tab}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
        
        <div className="mt-8">
          {TABS_CONFIG[activeTab].component}
        </div>
      </main>
    </div>
  );
};

export default App;