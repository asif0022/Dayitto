
export enum UserRole {
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER'
}

export interface User {
  id: string;
  name: string;
  mobile: string;
  role: UserRole;
  password?: string;
  joinedAt: string;
  status: 'active' | 'inactive';
}

export interface Donation {
  id: string;
  memberId: string;
  memberName: string;
  amount: number;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  paymentMethod: string;
  projectId?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  budget: number;
  spent: number;
  status: 'ongoing' | 'completed';
}

export interface FundTransaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  date: string;
  description: string;
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  date: string;
  author: string;
}
