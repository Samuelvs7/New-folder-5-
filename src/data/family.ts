export type FamilyMemberId = 'syam-manoj' | 'sumathi' | 'sonu' | 'samuyelu';

export interface FamilyMember {
  id: FamilyMemberId;
  name: string;
  title: string;
  caption: string;
  secondaryCaption?: string;
  photo: string;
  badge?: string;
}

export const FAMILY_MEMBERS: FamilyMember[] = [
  {
    id: 'syam-manoj',
    name: 'SYAM MANOJ',
    title: 'English Candidate / English Paper Writer',
    caption: 'English Department — Grammar is his responsibility! 😄',
    photo: '/family/syam-manoj.jpg',
  },
  {
    id: 'sumathi',
    name: 'SUMATHI',
    title: 'Hindi Candidate / Hindi Paper Writer',
    caption: 'Hindi Department Queen — व्याकरण की रानी! 👑',
    photo: '/family/sumathi.jpg',
  },
  {
    id: 'sonu',
    name: 'SONU',
    title: 'INVIGILATOR 👨‍✈️',
    caption: "I'm your Invigilator! Call me SIR, not Sonu Sathwik! 😄",
    secondaryCaption: 'Strict Invigilator – No Cheating Allowed!',
    photo: '/family/sonu.jpg',
  },
  {
    id: 'samuyelu',
    name: 'SAMUYELU',
    title: 'Founder & Technical Director',
    caption: 'The mastermind behind the entire examination system!',
    photo: '/family/samuyelu.jpg',
    badge: 'FOUNDER',
  },
];

export const FAMILY_PHOTO = '/family/family.jpg';
