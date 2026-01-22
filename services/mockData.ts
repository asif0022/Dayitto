
import { User, UserRole, Project, Donation, FundTransaction, Notice } from '../types';

export const initialUsers: User[] = [
  {
    id: '1',
    name: 'আব্দুর রহমান (অ্যাডমিন)',
    mobile: '01711111111',
    role: UserRole.ADMIN,
    password: 'password123',
    joinedAt: '2023-01-01',
    status: 'active'
  },
  {
    id: '2',
    name: 'করিম আহমেদ',
    mobile: '01822222222',
    role: UserRole.MEMBER,
    password: 'password123',
    joinedAt: '2023-05-10',
    status: 'active'
  }
];

export const initialProjects: Project[] = [
  {
    id: 'p1',
    title: 'শীতবস্ত্র বিতরণ ২০২৪',
    description: 'দুস্থদের মাঝে কম্বল বিতরণ কার্যক্রম।',
    budget: 50000,
    spent: 45000,
    status: 'completed'
  },
  {
    id: 'p2',
    title: 'শিক্ষা সহায়তা প্রজেক্ট',
    description: 'এতিম শিশুদের পড়াশোনার খরচ যোগানো।',
    budget: 100000,
    spent: 20000,
    status: 'ongoing'
  }
];

export const initialDonations: Donation[] = [
  {
    id: 'd1',
    memberId: '2',
    memberName: 'করিম আহমেদ',
    amount: 1000,
    date: '2024-05-01',
    status: 'approved',
    paymentMethod: 'bKash'
  },
  {
    id: 'd2',
    memberId: '2',
    memberName: 'করিম আহমেদ',
    amount: 500,
    date: '2024-05-15',
    status: 'pending',
    paymentMethod: 'Nagad'
  }
];

export const initialNotices: Notice[] = [
  {
    id: 'n1',
    title: 'মাসিক মিটিং সংক্রান্ত নোটিশ',
    content: 'আগামী শুক্রবার বিকাল ৪টায় আমাদের একটি জরুরি মিটিং অনুষ্ঠিত হবে।',
    date: '2024-05-20',
    author: 'অ্যাডমিন'
  }
];
