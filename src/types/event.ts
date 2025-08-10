export type EventCategory = 'birthday' | 'bill' | 'meeting' | 'personal';

export type Priority = 'low' | 'medium' | 'high';

export interface Event {
  id: string;
  title: string;
  description?: string;
  date: string;
  time?: string;
  category: EventCategory;
  priority: Priority;
  isRecurring?: boolean;
  reminderSent?: boolean;
  createdAt: string;
}

export interface EventFormData {
  title: string;
  description: string;
  date: string;
  time: string;
  category: EventCategory;
  priority: Priority;
  isRecurring: boolean;
}