export type UserRole = 'participant' | 'host' | 'admin';

export type WorkshopMode = 'online' | 'offline' | 'hybrid';

export type WorkshopStatus = 'draft' | 'pending_approval' | 'approved' | 'live' | 'completed' | 'cancelled';

export type RegistrationStatus = 'pending' | 'confirmed' | 'attended' | 'no_show' | 'cancelled' | 'refunded';

export type PayoutStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  phone?: string;
  role: UserRole;
  createdAt: Date;
}

export interface Host extends User {
  organizationName: string;
  organizationType: 'college' | 'trainer' | 'organization';
  verified: boolean;
  verificationDocuments?: string[];
  bankDetails?: BankDetails;
  commissionRate: number;
  totalRevenue: number;
  totalWorkshops: number;
}

export interface BankDetails {
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  upiId?: string;
}

export interface Workshop {
  id: string;
  hostId: string;
  title: string;
  description: string;
  shortDescription: string;
  coverImage: string;
  category: WorkshopCategory;
  tags: string[];
  mode: WorkshopMode;
  
  // Location details
  venue?: string;
  city?: string;
  state?: string;
  onlineLink?: string;
  
  // Dates
  startDate: Date;
  endDate: Date;
  registrationDeadline: Date;
  
  // Pricing
  price: number;
  earlyBirdPrice?: number;
  earlyBirdDeadline?: Date;
  
  // Capacity
  maxCapacity: number;
  currentRegistrations: number;
  
  // Content
  agenda: AgendaItem[];
  speakers: Speaker[];
  prerequisites?: string[];
  outcomes?: string[];
  
  // Policies
  refundPolicy: string;
  
  // Status
  status: WorkshopStatus;
  featured: boolean;
  
  // Metrics
  views: number;
  rating?: number;
  reviewCount: number;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface AgendaItem {
  time: string;
  title: string;
  description?: string;
  speaker?: string;
}

export interface Speaker {
  name: string;
  title: string;
  bio: string;
  avatar?: string;
  linkedin?: string;
}

export interface Registration {
  id: string;
  workshopId: string;
  participantId: string;
  status: RegistrationStatus;
  
  // Payment
  amountPaid: number;
  paymentMethod: string;
  transactionId?: string;
  invoiceUrl?: string;
  couponCode?: string;
  discount: number;
  
  // Ticket
  ticketNumber: string;
  qrCode: string;
  
  // Attendance
  attendedAt?: Date;
  certificateId?: string;
  certificateUrl?: string;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface Review {
  id: string;
  workshopId: string;
  participantId: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

export interface Payout {
  id: string;
  hostId: string;
  workshopId: string;
  grossAmount: number;
  commission: number;
  netAmount: number;
  status: PayoutStatus;
  processedAt?: Date;
  transactionId?: string;
  createdAt: Date;
}

export type WorkshopCategory = 
  | 'ai-ml'
  | 'web-development'
  | 'mobile-development'
  | 'cybersecurity'
  | 'cloud-computing'
  | 'data-science'
  | 'blockchain'
  | 'iot'
  | 'design'
  | 'business'
  | 'marketing'
  | 'soft-skills'
  | 'other';

export const CATEGORY_LABELS: Record<WorkshopCategory, string> = {
  'ai-ml': 'AI & Machine Learning',
  'web-development': 'Web Development',
  'mobile-development': 'Mobile Development',
  'cybersecurity': 'Cybersecurity',
  'cloud-computing': 'Cloud Computing',
  'data-science': 'Data Science',
  'blockchain': 'Blockchain',
  'iot': 'IoT',
  'design': 'Design',
  'business': 'Business',
  'marketing': 'Marketing',
  'soft-skills': 'Soft Skills',
  'other': 'Other',
};

export interface DashboardStats {
  totalWorkshops: number;
  activeWorkshops: number;
  totalRegistrations: number;
  totalRevenue: number;
  pendingPayouts: number;
  averageRating: number;
}

export interface AdminStats extends DashboardStats {
  totalHosts: number;
  totalParticipants: number;
  platformRevenue: number;
  totalGMV: number;
  monthlyActiveUsers: number;
}
