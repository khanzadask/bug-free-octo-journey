import { Item, ReceiveLog, DispatchLog, IssueLog } from '../types';

const DB_KEYS = {
  ITEMS: 'inventory_items',
  RECEIVE_LOGS: 'inventory_receive_logs',
  DISPATCH_LOGS: 'inventory_dispatch_logs',
  ISSUE_LOGS: 'inventory_issue_logs',
};

const getFromStorage = <T,>(key: string): T[] => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error(`Error reading from localStorage key "${key}":`, error);
    return [];
  }
};

const saveToStorage = <T,>(key: string, data: T[]): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error writing to localStorage key "${key}":`, error);
  }
};

export const getItems = (): Item[] => getFromStorage<Item>(DB_KEYS.ITEMS);
export const getReceiveLogs = (): ReceiveLog[] => getFromStorage<ReceiveLog>(DB_KEYS.RECEIVE_LOGS);
export const getDispatchLogs = (): DispatchLog[] => getFromStorage<DispatchLog>(DB_KEYS.DISPATCH_LOGS);
export const getIssueLogs = (): IssueLog[] => getFromStorage<IssueLog>(DB_KEYS.ISSUE_LOGS);

export const addReceive = (
  item_name: string,
  quantity: number,
  received_date: string,
  location: string,
  user: string
): void => {
  const items = getItems();
  const receiveLogs = getReceiveLogs();
  const trimmedItemName = item_name.trim();

  const newLog: ReceiveLog = {
    id: Date.now(),
    item_name: trimmedItemName,
    quantity,
    received_date,
    location,
    user,
    created_at: new Date().toISOString(),
  };
  receiveLogs.unshift(newLog);
  saveToStorage(DB_KEYS.RECEIVE_LOGS, receiveLogs);

  const existingItem = items.find(i => i.name.toLowerCase() === trimmedItemName.toLowerCase());
  if (existingItem) {
    existingItem.stock[location] = (existingItem.stock[location] || 0) + quantity;
    existingItem.last_received = received_date;
  } else {
    items.push({
      id: Date.now(),
      name: trimmedItemName,
      stock: { [location]: quantity },
      last_received: received_date,
    });
  }
  saveToStorage(DB_KEYS.ITEMS, items);
};

export const addDispatch = (
    item_name: string,
    quantity: number,
    dispatch_date: string,
    location_from: string,
    location_to: string,
    user: string
): void => {
    const items = getItems();
    const dispatchLogs = getDispatchLogs();

    const item = items.find(i => i.name.toLowerCase() === item_name.toLowerCase());
    if (!item) {
        throw new Error("Item not found. Receive it first.");
    }

    const available = item.stock[location_from] || 0;
    if (quantity > available) {
        throw new Error(`Insufficient stock at ${location_from}. Available: ${available}`);
    }

    const newLog: DispatchLog = {
        id: Date.now(),
        item_name,
        quantity,
        dispatch_date,
        location_from,
        location_to,
        user,
        created_at: new Date().toISOString(),
    };
    dispatchLogs.unshift(newLog);
    saveToStorage(DB_KEYS.DISPATCH_LOGS, dispatchLogs);
    
    // Decrease stock from source and increase at destination
    item.stock[location_from] = available - quantity;
    item.stock[location_to] = (item.stock[location_to] || 0) + quantity;
    saveToStorage(DB_KEYS.ITEMS, items);
};

export const addIssue = (
    item_name: string,
    quantity: number,
    issue_date: string,
    location_from: string,
    issued_to: string,
    user: string
): void => {
    const items = getItems();
    const issueLogs = getIssueLogs();
    const item = items.find(i => i.name.toLowerCase() === item_name.toLowerCase());
    if (!item) {
        throw new Error("Item not found. Receive it first.");
    }
    const available = item.stock[location_from] || 0;
    if (quantity > available) {
        throw new Error(`Insufficient stock at ${location_from}. Available: ${available}`);
    }
    const newLog: IssueLog = {
        id: Date.now(),
        item_name,
        quantity,
        issue_date,
        location_from,
        issued_to,
        user,
        created_at: new Date().toISOString(),
    };
    issueLogs.unshift(newLog);
    saveToStorage(DB_KEYS.ISSUE_LOGS, issueLogs);

    // Decrease stock from source location
    item.stock[location_from] = available - quantity;
    saveToStorage(DB_KEYS.ITEMS, items);
};


export const wipeDatabase = (): void => {
  Object.values(DB_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
};

export const getBackupData = (): string => {
    const data = {
        items: getItems(),
        receiveLogs: getReceiveLogs(),
        dispatchLogs: getDispatchLogs(),
        issueLogs: getIssueLogs(),
    };
    return JSON.stringify(data, null, 2);
};

export const restoreBackupData = (jsonData: string): void => {
    try {
        const data = JSON.parse(jsonData);
        if(data.items && data.receiveLogs && data.dispatchLogs) {
            saveToStorage(DB_KEYS.ITEMS, data.items);
            saveToStorage(DB_KEYS.RECEIVE_LOGS, data.receiveLogs);
            saveToStorage(DB_KEYS.DISPATCH_LOGS, data.dispatchLogs);
            saveToStorage(DB_KEYS.ISSUE_LOGS, data.issueLogs || []); // Handle optional issue logs for backward compatibility
        } else {
            throw new Error("Invalid backup file structure.");
        }
    } catch (error) {
        throw new Error(`Failed to restore data: ${(error as Error).message}`);
    }
}
