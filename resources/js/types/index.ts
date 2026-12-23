export type UserRole = 'admin' | 'user';
export type RoomType = 'room' | 'laboratory';
export type ReservationStatus = 'pending' | 'approved' | 'rejected' | 'canceled';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    role_label: string;
    is_admin: boolean;
    department: string | null;
}

export interface FlashMessages {
    success: string | null;
    error: string | null;
    status: string | null;
}

export interface PageProps {
    appName: string;
    auth: {
        user: AuthUser | null;
    };
    flash: FlashMessages;
    errors: Record<string, string>;
    [key: string]: unknown;
}

export interface RoomItem {
    id: number;
    name: string;
    code: string;
    type: RoomType;
    type_label: string;
    building: string;
    floor: string | null;
    location: string | null;
    capacity: number;
    description: string | null;
    equipment: string[];
    is_active: boolean;
    reservations_count?: number;
}

export interface ReservationItem {
    id: number;
    reservation_date: string;
    start_time: string;
    end_time: string;
    reason: string;
    status: ReservationStatus;
    status_label: string;
    admin_note?: string | null;
    can_cancel?: boolean;
    created_at?: string | null;
    reviewed_at?: string | null;
    canceled_at?: string | null;
    reviewer_name?: string | null;
    user?: {
        id: number;
        name: string;
        email: string;
        department?: string | null;
    };
    room: {
        id: number;
        name: string;
        code: string;
        type: RoomType;
        type_label: string;
        building: string;
        floor?: string | null;
        location?: string | null;
        capacity?: number;
        equipment?: string[];
        is_active?: boolean;
    };
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
}

declare global {
    function route(
        name: string,
        params?: Record<string, unknown> | string | number,
        absolute?: boolean
    ): string;
}
