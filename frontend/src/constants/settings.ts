import { Building2, CalendarDays, Palette, UserRound } from 'lucide-react';
import type { WorkspaceSettings } from '../types/workspace-settings';

export const workspaceTimeZones = [
  { value: 'America/Los_Angeles', label: 'Pacific Time (Los Angeles)' },
  { value: 'America/New_York', label: 'Eastern Time (New York)' },
  { value: 'Europe/London', label: 'United Kingdom (London)' },
  { value: 'Europe/Paris', label: 'Central Europe (Paris)' },
  { value: 'Asia/Dubai', label: 'Gulf Time (Dubai)' },
  { value: 'Asia/Karachi', label: 'Pakistan (Karachi)' },
  { value: 'Asia/Kolkata', label: 'India (Kolkata)' },
  { value: 'Asia/Singapore', label: 'Singapore' },
  { value: 'Australia/Sydney', label: 'Eastern Australia (Sydney)' },
  { value: 'UTC', label: 'Coordinated Universal Time (UTC)' },
] as const;

export const initialWorkspaceSettings: WorkspaceSettings = {
  contactEmail: 'hello@northstar.example',
  phone: '',
  website: '',
  location: '',
  bookingUrl: '',
  fullName: 'Alex Morgan',
  timeZone: 'America/Los_Angeles',
};

export const settingsContent = {
  title: 'Settings',
  description: 'Manage your workspace identity, client branding, and booking preferences.',
  navigation: 'Settings sections',
  demoNote: 'Preview settings apply while you navigate. They reset when you refresh.',
  saved: 'Workspace settings saved for this preview.',
  unsaved: 'Unsaved changes',
  save: 'Save changes',
  discard: 'Discard changes',
  invalid: 'Review the highlighted fields before saving.',
  brandColor: 'Brand accent',
  brandingPreview: 'Brand preview',
  brandingReport: 'Website audit report',
  brandingForm: 'Request a website audit',
  bookingUrl: 'Calendly event link',
  bookingPlaceholder: 'https://calendly.com/your-agency/audit-review',
  bookingHint: 'Use the share link for the consultation event you want clients to open from their reports.',
  bookingReady: 'Booking link saved',
  bookingMissing: 'Booking link needed',
  bookingTest: 'Open saved event link',
  bookingIntegrationNote: 'Calendly hosts the booking. Account connection and automatic booking sync require backend integration.',
  timeZone: 'Appointment display time zone',
  timeZoneHint: 'Appointment times are shown in this zone. The original booking time zone is available in each record.',
  accountNote: 'Login email and password management become available when authentication is connected.',
  errors: {
    required: 'Enter a value for this field.',
    length: 'Please shorten this value.',
    email: 'Enter a valid contact email.',
    website: 'Enter an HTTP or HTTPS website URL.',
    calendly: 'Enter an HTTPS event link from calendly.com.',
    timeZone: 'Choose a supported time zone.',
  },
};

export const settingsSections = [
  { id: 'profile', title: 'Agency profile', description: 'Keep your workspace name and agency contact information current.', icon: Building2, fields: ['agencyName', 'contactEmail', 'phone', 'website', 'location'] },
  { id: 'branding', title: 'Branding', description: 'Use one logo and accent color across lead forms and report previews.', icon: Palette, fields: ['logoDataUrl', 'brandColor'] },
  { id: 'calendly', title: 'Calendly', description: 'Choose the Calendly event that prospects open from their reports.', icon: CalendarDays, fields: ['bookingUrl'] },
  { id: 'account', title: 'Account & time zone', description: 'Set your workspace display name and the time zone used for appointments.', icon: UserRound, fields: ['fullName', 'timeZone'] },
] as const;

export const settingsProfileFields = [
  { name: 'agencyName', label: 'Agency / workspace name', autoComplete: 'organization', maxLength: 100, required: true },
  { name: 'contactEmail', label: 'Business contact email', autoComplete: 'email', type: 'email', maxLength: 254, required: true },
  { name: 'phone', label: 'Phone number (optional)', autoComplete: 'tel', type: 'tel', maxLength: 40 },
  { name: 'website', label: 'Website URL (optional)', autoComplete: 'url', type: 'url', maxLength: 2048 },
  { name: 'location', label: 'Business location (optional)', autoComplete: 'address-level2', maxLength: 160, fullWidth: true },
] as const;

export const settingsAccountField = { name: 'fullName', label: 'Your display name', autoComplete: 'name', maxLength: 100, required: true } as const;
