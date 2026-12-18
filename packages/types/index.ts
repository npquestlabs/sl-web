import type { Schema } from '@repo/api/types';

export * from './staff';
export * from './tenant';
export * from './vendor';

// Shapes the API returns come from the generated types: Schema<'Lease'> and so
// on. Add something here only if the API docs don't describe it.

export type ApiData = {
  id: string;
  email: string;
  avatarUrl?: string;
};

export type GenericUser = {
  id: string;
  firstName: string;
  lastName: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date;
  user: ApiData;
};

export type MessageResponse = Schema<'MessageResponse'>;

export type StaffSummary = Schema<'StaffSummary'>;

export type Paginated<T> = {
  data: T[];
  meta: Schema<'PageMeta'>;
};

export type GoogleAuthResponse = {
  userPreview: {
    firstName: string;
    lastName: string;
    email: string;
    avatarUrl?: string;
  };
  completionToken: string;
};

export enum StaffRole {
  SUPERADMIN = 'SUPERADMIN',
  ADMIN = 'ADMIN',
  REGULAR = 'REGULAR',
}

export enum LeaseStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  PENDING = 'PENDING',
  TERMINATED = 'TERMINATED',
  EXPIRED = 'EXPIRED',
  RENEWED = 'RENEWED',
}

export enum MaintenanceStatus {
  PENDING = 'PENDING',
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELED = 'CANCELED',
}

export enum UnitType {
  ROOM = 'ROOM',
  STUDIO = 'STUDIO',
  APARTMENT = 'APARTMENT',
  HOUSE = 'HOUSE',
}
