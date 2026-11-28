export interface LetterData {
  id?: string;
  title: string;
  date: string; // YYYY-MM-DD
  formattedDate?: string;
  place: string;
  fromName: string;
  fromDesignation: string;
  fromDepartment?: string;
  fromInstitution: string;
  toName: string;
  toDesignation: string;
  toInstitution: string;
  toAddressLine: string;
  salutation: string;
  customSalutation?: string;
  subject: string;
  content: string;
  closing: string;
  signatoryName: string;
  signatoryDesignation: string;
  includeHodForward?: boolean;
  hodName?: string;
  hodDesignation?: string;
  includeCollegeHeader?: boolean;
  updatedAt?: string;
  createdAt?: string;
}

export interface LetterTemplate {
  id: string;
  title: string;
  category: string;
  description: string;
  subject: string;
  salutation: string;
  content: string;
  closing: string;
  defaultSignatoryDesignation: string;
  tags: string[];
}

export interface AppSettings {
  defaultPlace: string;
  defaultFromInstitution: string;
  defaultToName: string;
  defaultToDesignation: string;
  defaultToInstitution: string;
  defaultToAddressLine: string;
  defaultSalutation: string;
  defaultClosing: string;
  fontFamily: 'serif' | 'sans' | 'times' | 'georgia';
  lineSpacing: 'compact' | 'normal' | 'relaxed';
  marginSize: 'compact' | 'normal' | 'spacious';
  defaultLetterhead: boolean;
  autoSaveIntervalMs: number;
}

export interface DraftItem {
  id: string;
  title: string;
  fromName: string;
  subject: string;
  date: string;
  updatedAt: string;
  data: LetterData;
}
