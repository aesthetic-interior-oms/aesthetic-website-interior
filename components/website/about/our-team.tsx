import { getWebsiteTeamMembers } from '@/lib/website-team'
import { OurTeamShowcase } from './our-team-showcase'

export async function OurTeam() {
  const teamMembers = await getWebsiteTeamMembers()

  if (teamMembers.length === 0) {
    return null
  }

  return <OurTeamShowcase members={teamMembers} />
}
