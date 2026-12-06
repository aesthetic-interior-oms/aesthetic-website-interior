import { getWebsiteTeamMembers, type WebsiteTeamMember } from '@/lib/website-team'
import { OurTeamShowcase } from './our-team-showcase'

const FALLBACK_TEAM_MEMBERS: WebsiteTeamMember[] = [
  {
    id: 'fallback-1',
    name: 'Nazrul Islam',
    role: 'General Manager',
    image: '/user/User1.jpg',
    specialty: 'Leadership',
    quote: null,
    isPublished: true,
    sortOrder: 1,
  },
  {
    id: 'fallback-2',
    name: 'Arup Ratan Mandal',
    role: 'Assistant General Manager',
    image: '/user/User4.jpg',
    specialty: 'Leadership',
    quote: null,
    isPublished: true,
    sortOrder: 2,
  },
  {
    id: 'fallback-3',
    name: 'Jannatul Ferdous Urmi',
    role: 'Senior Architect',
    image: '/user/User2.jpg',
    specialty: 'Architecture',
    quote: null,
    isPublished: true,
    sortOrder: 3,
  },
  {
    id: 'fallback-4',
    name: 'Sourav Dey',
    role: 'Project Coordinator',
    image: '/user/User3.jpg',
    specialty: 'Execution',
    quote: null,
    isPublished: true,
    sortOrder: 4,
  },
  {
    id: 'fallback-5',
    name: 'Faima Shorna',
    role: 'HR Administration',
    image: '/user/User5.jpeg',
    specialty: 'Operations',
    quote: null,
    isPublished: true,
    sortOrder: 5,
  },
  {
    id: 'fallback-6',
    name: 'Ovijit Chowdhury',
    role: 'Junior Architect',
    image: '/user/User7.jpeg',
    specialty: 'Architecture',
    quote: null,
    isPublished: true,
    sortOrder: 6,
  },
]

export async function OurTeam() {
  const teamMembers = await getWebsiteTeamMembers()
  const members = teamMembers.length > 0 ? teamMembers : FALLBACK_TEAM_MEMBERS

  return <OurTeamShowcase members={members} />
}
