export interface InstallStep {
  number: number;
  title: string;
  description: string;
  duration: string;
  image: string;
  isSubsidyOrApproval?: boolean;
}

export const installStepsConfig = {
  verifiedByClient: false,
  steps: [
    {
      number: 1,
      title: 'Site & Roof Assessment',
      description: 'Our engineer visits your property to measure usable shadow-free area, roof strength, and electrical load.',
      duration: 'Day 1 – 2',
      image: '/src/assets/images/installation_team_work_1797326597632.jpg',
    },
    {
      number: 2,
      title: '3D Shadow & Yield Design',
      description: 'We model panel layout, tilt angle, and expected monthly generation tailored to your roof and usage.',
      duration: 'Day 3 – 4',
      image: '/src/assets/images/home_villa_solar_1797326597248.jpg',
    },
    {
      number: 3,
      title: 'Proposal & Clear Agreement',
      description: 'You receive a transparent bill of materials, warranty terms, milestone schedule, and subsidy estimate.',
      duration: 'Day 5',
      image: '/src/assets/images/hero_solar_poster_1797326592651.jpg',
    },
    {
      number: 4,
      title: 'National Portal Registration',
      description: 'For eligible homes, we help register your application on the PM Surya Ghar portal with consumer details.',
      duration: 'Day 6 – 7',
      image: '/src/assets/images/home_villa_solar_1797326597248.jpg',
      isSubsidyOrApproval: true,
    },
    {
      number: 5,
      title: 'DISCOM Feasibility Approval',
      description: 'TANGEDCO reviews sanctioned load and approves grid interconnection capacity before material dispatch.',
      duration: 'Week 2',
      image: '/src/assets/images/industry_rooftop_solar_1797326594958.jpg',
      isSubsidyOrApproval: true,
    },
    {
      number: 6,
      title: 'Structure & Anchoring',
      description: 'Hot-dip galvanized or aluminum mounting rails are anchored and waterproofed cleanly on your roof.',
      duration: '1 – 2 days',
      image: '/src/assets/images/installation_team_work_1797326597632.jpg',
    },
    {
      number: 7,
      title: 'Panel & Inverter Installation',
      description: 'Solar modules and the inverter are mounted with UV-protected DC cabling and neat conduit routing.',
      duration: '1 – 2 days',
      image: '/src/assets/images/installation_team_work_1797326597632.jpg',
    },
    {
      number: 8,
      title: 'Earthing & Surge Protection',
      description: 'Dedicated AC/DC protection boxes, surge arrestors, and chemical earthing keep equipment safe.',
      duration: 'Same week',
      image: '/src/assets/images/industry_rooftop_solar_1797326594958.jpg',
    },
    {
      number: 9,
      title: 'Net Meter & DISCOM Inspection',
      description: 'Utility engineers inspect safety compliance and install the bi-directional net meter.',
      duration: 'Week 3 – 4',
      image: '/src/assets/images/hero_solar_poster_1797326592651.jpg',
      isSubsidyOrApproval: true,
    },
    {
      number: 10,
      title: 'Commissioning & App Setup',
      description: 'We switch on the plant, test grid sync or backup, and configure your live generation monitoring app.',
      duration: '1 day',
      image: '/src/assets/images/home_villa_solar_1797326597248.jpg',
    },
    {
      number: 11,
      title: 'Subsidy Claim & Handover',
      description: 'Commissioning documents are uploaded for direct bank subsidy release along with your warranty kit.',
      duration: 'Post switch-on',
      image: '/src/assets/images/closing_solar_horizon_1797326597336.jpg',
      isSubsidyOrApproval: true,
    },
  ] as InstallStep[],
} as const;
