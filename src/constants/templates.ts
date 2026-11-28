import { LetterTemplate } from '@/types/letter';

export const OFFICIAL_TEMPLATES: LetterTemplate[] = [
  {
    id: 'standard-official',
    title: 'Standard Official Letter',
    category: 'General',
    description: 'A clean, formal institutional letter structure suitable for any administrative communication.',
    subject: 'Request regarding administrative matter – Reg.',
    salutation: 'Respected Sir,',
    content: `With reference to the subject cited above, I would like to bring to your kind notice that our department is initiating the scheduled institutional activities for this semester.

In this regard, we seek your kind approval and necessary guidance to proceed with the planned milestones. The proposed plan has been aligned with the institutional academic calendar and approved departmental objectives.`,
    closing: 'Yours faithfully,',
    defaultSignatoryDesignation: 'Faculty Member',
    tags: ['Standard', 'General', 'Official'],
  },
  {
    id: 'permission-request',
    title: 'Permission Request for Event / Workshop',
    category: 'Events & Academics',
    description: 'Formal request to organize a national symposium, technical workshop, seminar or hackathon.',
    subject: 'Request for Permission to Conduct a Technical Symposium / Workshop – Reg.',
    salutation: 'Respected Sir,',
    content: `With reference to the subject cited above, I wish to bring to your kind notice that our department is planning to organize a Two-Day Technical Symposium titled "TechNova 2026" on 15th and 16th October 2026.

The primary objective of this symposium is to provide a platform for engineering students to exhibit their innovative technical projects, coding skills, and research papers. Renowned industry experts from leading technology firms have consented to deliver guest keynote lectures and evaluate student submissions.

In this regard, I kindly request you to grant permission to conduct this symposium and approve the proposed schedule. A detailed brochure and tentative event schedule are enclosed herewith for your kind perusal.`,
    closing: 'Yours faithfully,',
    defaultSignatoryDesignation: 'Faculty Coordinator',
    tags: ['Permission', 'Symposium', 'Workshop', 'Conference'],
  },
  {
    id: 'event-facility-requisition',
    title: 'Event Request & Facility Allocation',
    category: 'Infrastructure',
    description: 'Requisition for College Auditorium, Seminar Halls, Computing Labs, or Audio-Visual facilities.',
    subject: 'Requisition for College Auditorium and Computing Laboratories – Reg.',
    salutation: 'Respected Sir,',
    content: `With reference to the subject cited above, I would like to inform you that our department has scheduled an inter-college Technical Hackathon on 24th October 2026 from 9:00 AM to 5:00 PM.

To ensure the smooth execution of the event, we require the allocation of the following campus facilities:
1. College Main Auditorium for the Inaugural and Valedictory sessions.
2. CSE Computer Laboratory 1 & 2 (with high-speed Internet connectivity and uninterrupted power backup) for the coding rounds.
3. Audio-visual equipment and public address systems.

I assure you that the venue and laboratory equipment will be maintained with the utmost care throughout the session. Hence, I kindly request you to grant permission for utilizing the aforementioned facilities.`,
    closing: 'Yours faithfully,',
    defaultSignatoryDesignation: 'Event Coordinator',
    tags: ['Facility', 'Auditorium', 'Lab Requisition', 'Infrastructure'],
  },
  {
    id: 'leave-od-permission',
    title: 'Leave / On-Duty (OD) Permission',
    category: 'Personal & Duty',
    description: 'Application for On-Duty (OD) attendance or formal permission for attending FDP, conference, or personal leave.',
    subject: 'Application for On-Duty (OD) Permission to attend Faculty Development Program – Reg.',
    salutation: 'Respected Sir,',
    content: `With reference to the subject cited above, I submit that I have been selected to participate in a One-Week AICTE sponsored Faculty Development Program (FDP) on "Emerging Trends in Artificial Intelligence and Cloud Computing" organized by NIT Trichy from 12th to 16th October 2026.

This program will significantly enhance my technical competencies and curriculum delivery for our students. During my absence, I have arranged for my regular lecture hours and laboratory duties to be compensated by my colleague Dr. R. Sathish Kumar, Assistant Professor.

Therefore, I kindly request you to grant me On-Duty (OD) permission for 5 days from 12.10.2026 to 16.10.2026. The official acceptance letter and brochure are attached herewith for your kind verification.`,
    closing: 'Yours faithfully,',
    defaultSignatoryDesignation: 'Assistant Professor',
    tags: ['Leave', 'On-Duty', 'OD', 'Faculty Development'],
  },
  {
    id: 'general-communication-requisition',
    title: 'General Communication & Budget Requisition',
    category: 'Administrative',
    description: 'Formal proposal for financial sanction, lab consumables, hardware purchase or institutional matters.',
    subject: 'Proposal and Requisition for Departmental Lab Consumables and Equipment – Reg.',
    salutation: 'Respected Sir,',
    content: `With reference to the subject cited above, I wish to bring to your kind attention the requirement of specialized hardware components and lab consumables for the upcoming final-year engineering capstone projects.

To ensure uninterrupted practical training and project development, we have consolidated the essential requirements based on student project proposals. The comparative price quotation and vendor analysis have been prepared in accordance with institutional purchasing guidelines.

The total estimated expenditure comes to Rs. 42,500/- (Rupees Forty-Two Thousand Five Hundred only). I kindly request your valuable approval and financial sanction for the procurement of the required equipment. A comprehensive itemized list is enclosed for your kind review.`,
    closing: 'Yours faithfully,',
    defaultSignatoryDesignation: 'Lab In-Charge / Coordinator',
    tags: ['Budget', 'Requisition', 'Procurement', 'Administration'],
  },
];
