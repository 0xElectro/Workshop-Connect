export type UserRole = 'participant' | 'host' | 'admin';

export interface UserProfile {
    uid: string;
    email: string;
    displayName?: string;
    photoURL?: string;
    role?: UserRole;
    createdAt: number;
    // Host specific
    organizationName?: string;
    isVerified?: boolean;
}

export interface Workshop {
    id: string;
    hostId: string;
    title: string;
    description: string;
    date: string; // ISO string
    duration: string;
    mode: 'online' | 'offline';
    price: number;
    capacity: number;
    enrolledCount: number;
    category: string;
    imageUrl?: string;
    // Offline specific
    location?: string;
    // Online specific
    meetingLink?: string;
    status: 'draft' | 'published' | 'completed' | 'cancelled';
}

export interface Booking {
    id: string;
    workshopId: string;
    participantId: string;
    paymentStatus: 'pending' | 'completed' | 'refunded';
    amount: number;
    bookedAt: number; // timestamp
    ticketCode: string; // for QR
}
