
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
  avatar?: string;
  monthlyTarget?: number;
  village?: string;
}

export interface Donation {
  id: string;
  memberId: string;
  memberName: string;
  memberMobile: string;
  amount: number;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  paymentMethod: string;
  projectId?: string;
  campaignId?: string;
  forMonth?: string;
  senderMobile?: string;
  transactionId?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  spent: number;
  date: string;
  status: 'ongoing' | 'completed';
}

export interface Notice {
  id: string;
  title: string;
  content: string;
  date: string;
  author: string;
}

export interface Campaign {
  id: string;
  title: string;
  description: string;
  raisedAmount: number;
  status: 'active' | 'closed';
  date: string;
  endDate: string;
  bkash?: string;
  nagad?: string;
  rocket?: string;
}
