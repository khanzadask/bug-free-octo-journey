export interface Item {
  id: number;
  name: string;
  stock: { [location: string]: number }; // location -> quantity
  last_received: string;
}

export interface ReceiveLog {
  id: number;
  item_name: string;
  quantity: number;
  received_date: string;
  location: string;
  user: string;
  created_at: string;
}

export interface DispatchLog {
  id: number;
  item_name: string;
  quantity: number;
  dispatch_date: string;
  location_from: string;
  location_to: string;
  user: string;
  created_at: string;
}

export interface IssueLog {
  id: number;
  item_name: string;
  quantity: number;
  issue_date: string;
  location_from: string;
  issued_to: string; // CM number or Name
  user: string;
  created_at: string;
}

export enum Tab {
  Dashboard = 'Dashboard',
  Receive = 'Receive',
  Dispatch = 'Dispatch',
  Issue = 'Issue',
  Search = 'Search',
  Stock = 'Stock',
  Logs = 'Logs',
  Admin = 'Admin',
}
