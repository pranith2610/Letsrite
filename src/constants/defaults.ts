import { LetterData, AppSettings } from '@/types/letter';

export const INSTITUTION_NAME = 'VSB COLLEGE OF ENGINEERING TECHNICAL CAMPUS';
export const INSTITUTION_LOCATION = 'COIMBATORE - 642109';
export const INSTITUTION_FULL_ADDRESS = 'NH-209, Pollachi Main Road, Ealur Pirivu, Eachanari Post, Coimbatore - 642109';
export const INSTITUTION_AFFILIATION = '(Approved by AICTE, New Delhi & Affiliated to Anna University, Chennai)';
export const INSTITUTION_CONTACT = 'Phone: 0422-2636999 | Email: info@vsbcetc.ac.in | Web: www.vsbcetc.ac.in';

export const DEFAULT_SETTINGS: AppSettings = {
  defaultPlace: 'Coimbatore',
  defaultFromInstitution: `${INSTITUTION_NAME}\n${INSTITUTION_LOCATION}`,
  defaultToName: 'THE PRINCIPAL',
  defaultToDesignation: '',
  defaultToInstitution: INSTITUTION_NAME,
  defaultToAddressLine: INSTITUTION_LOCATION,
  defaultSalutation: 'Respected Sir,',
  defaultClosing: 'Yours faithfully,',
  fontFamily: 'times',
  lineSpacing: 'normal',
  marginSize: 'normal',
  defaultLetterhead: false,
  autoSaveIntervalMs: 2500,
};

export const SALUTATION_OPTIONS = [
  'Respected Sir,',
  'Respected Madam,',
  'Respected Sir/Madam,',
  'Custom',
] as const;

export const CLOSING_OPTIONS = [
  'Yours faithfully,',
  'Yours sincerely,',
  'Thank you,',
  'With regards,',
] as const;

export const INITIAL_LETTER_DATA: LetterData = {
  id: '',
  title: 'Untitled Letter',
  date: new Date().toISOString().split('T')[0],
  place: 'Coimbatore',
  fromName: '',
  fromDesignation: '',
  fromDepartment: '',
  fromInstitution: `${INSTITUTION_NAME}\n${INSTITUTION_LOCATION}`,
  toName: 'THE PRINCIPAL',
  toDesignation: '',
  toInstitution: INSTITUTION_NAME,
  toAddressLine: INSTITUTION_LOCATION,
  salutation: 'Respected Sir,',
  customSalutation: '',
  subject: '',
  content: '',
  closing: 'Yours faithfully,',
  signatoryName: '',
  signatoryDesignation: '',
  includeHodForward: false,
  hodName: '',
  hodDesignation: 'Head of the Department',
  includeCollegeHeader: false,
};
