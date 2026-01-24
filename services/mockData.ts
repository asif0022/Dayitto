
import { User, UserRole, Project, Donation, Notice } from '../types';

export const initialUsers: User[] = [
  {
    id: '1',
    name: 'আব্দুর রহমান (অ্যাডমিন)',
    mobile: '01711111111',
    role: UserRole.ADMIN,
    password: 'password123',
    joinedAt: '2023-01-01',
    status: 'active',
    monthlyTarget: 1000
  },
  {
    id: '2',
    name: 'করিম আহমেদ',
    mobile: '01822222222',
    role: UserRole.MEMBER,
    password: 'password123',
    joinedAt: '2024-01-01',
    status: 'active',
    monthlyTarget: 500
  },
  {
    id: '3',
    name: 'শফিক হাসান',
    mobile: '01933333333',
    role: UserRole.MEMBER,
    password: 'password123',
    joinedAt: '2024-02-01',
    status: 'active',
    monthlyTarget: 500
  }
];

export const initialProjects: Project[] = [
  {
    id: 'p1',
    title: 'শীতবস্ত্র বিতরণ ২০২৪',
    description: 'দুস্থদের মাঝে কম্বল বিতরণ কার্যক্রম।',
    // Fix: removed 'budget' as it is not in the Project interface; added required 'date'
    spent: 45000,
    date: '2024-01-10',
    status: 'completed'
  },
  {
    id: 'p2',
    title: 'শিক্ষা সহায়তা প্রজেক্ট',
    description: 'এতিম শিশুদের পড়াশোনার খরচ যোগানো।',
    // Fix: removed 'budget' as it is not in the Project interface; added required 'date'
    spent: 20000,
    date: '2024-02-15',
    status: 'ongoing'
  }
];

export const initialDonations: Donation[] = [
  {
    id: 'd1',
    memberId: '2',
    memberName: 'করিম আহমেদ',
    memberMobile: '01822222222',
    amount: 500,
    date: '2024-01-05',
    status: 'approved',
    paymentMethod: 'bKash',
    forMonth: '2024-01'
  },
  {
    id: 'd2',
    memberId: '2',
    memberName: 'করিম আহমেদ',
    memberMobile: '01822222222',
    amount: 500,
    date: '2024-02-10',
    status: 'approved',
    paymentMethod: 'bKash',
    forMonth: '2024-02'
  },
  {
    id: 'd3',
    memberId: '3',
    memberName: 'শফিক হাসান',
    memberMobile: '01933333333',
    amount: 500,
    date: '2024-02-15',
    status: 'approved',
    paymentMethod: 'Nagad',
    forMonth: '2024-02'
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
