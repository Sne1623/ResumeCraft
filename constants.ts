
import { ResumeData } from './types';

export const INITIAL_RESUME_STATE: ResumeData = {
  profilePicture: undefined,
  targetRole: 'Junior System Developer',
  industryKeywords: 'System Development, IT Support, Technical Support, Networking, SQL',
  fullName: 'Sinenhlanhla Ntombi Khumalo',
  email: 'sinenhlanhla.k@example.com',
  phone: '+27 72 123 4567',
  location: 'South Africa',
  website: 'github.com/sinenhlanhla',
  linkedin: 'linkedin.com/in/sinenhlanhla-khumalo',
  summary: 'Motivated IT professional currently pursuing System Development NQF 5 and IT Support NQF 4. Passionate about software development and technical troubleshooting, with a strong commitment to learning and applying new technologies in a professional environment.',
  experience: [
    {
      id: 'exp-1',
      company: 'Tech Solutions Inc.',
      position: 'IT Support Intern',
      startDate: '2023-01',
      endDate: '',
      current: true,
      description: 'Assisting with hardware and software troubleshooting for internal staff.\nManaging user accounts and providing first-line technical support.'
    }
  ],
  education: [
    {
      id: 'edu-1',
      school: 'Institute of Technology',
      degree: 'System Development NQF 5',
      startDate: '2024-01',
      endDate: '2025-12',
      current: true,
      description: 'Comprehensive training in systems analysis, design, and software development.'
    },
    {
      id: 'edu-2',
      school: 'Institute of Technology',
      degree: 'IT Support NQF 4',
      startDate: '2023-01',
      endDate: '',
      current: true,
      description: 'Focusing on end-user computing, hardware configuration, and network support.'
    }
  ],
  skills: ['System Development', 'IT Support', 'Technical Troubleshooting', 'HTML/CSS', 'SQL', 'Networking Fundamentals'],
  projects: [
    {
      id: 'proj-1',
      name: 'Student Record System',
      description: 'Developing a database-driven application to manage student records and grades using SQL and C#.',
      link: 'github.com/sinenhlanhla/srs'
    }
  ]
};
