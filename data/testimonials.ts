import { Testimonial } from '@/types'

/**
 * Real client testimonials, as published on the current aplicatech.com
 * (/client-speak/*). Quotes are kept to complete sentences from the originals;
 * only obvious typos were corrected. Photos are self-hosted in
 * public/images/testimonials/ (previously hotlinked from wp-content).
 *
 * OWNER-CONFIRM: written consent from each person to be named and quoted, and
 * the full approved quote text (the published versions are truncated).
 */
export const testimonials: Testimonial[] = [
  {
    id: 'seven-tides',
    quote:
      'I am writing to enthusiastically recommend Aplica Technologies and their ERP expertise, based on our positive experience working with them for close to 5 years now. As the ERP Project Manager at Seven Tides Limited, I led the search for a reliable solution provider, which was one of our main factors for success on our ERP project.',
    author: 'Mohammed Shariff',
    role: 'ERP Project Manager',
    company: 'Seven Tides Limited',
    country: 'UAE',
    avatarSrc: '/images/testimonials/mohammed-shariff-seven-tides.jpg',
  },
  {
    id: 'iihs',
    quote:
      'We have had a long and wonderful journey with Aplica. During the RFP and contract stage, Aplica stood out as being knowledgeable, flexible, nimble and cost effective. While we were deploying the ERP, Aplica were extremely collaborative and patient, and the Aplica team was able to come up with great but simple work…',
    author: 'Amit Chandra',
    role: 'Chief Technology Officer',
    company: 'IIHS',
    // OWNER-CONFIRM: previously tagged 'UAE'. IIHS is most likely the Indian
    // Institute for Human Settlements, Bengaluru.
    country: 'India',
    avatarSrc: '/images/testimonials/amit-chandra-iihs.jpg',
  },
  {
    id: 'albaddad',
    quote:
      'Our journey with Aplica for the rental process implementation in Microsoft Dynamics 365 Finance and Operations ERP. Overall, the experience has been positive. The Aplica team demonstrated professionalism, good technical knowledge, and responsiveness throughout the project. The implementation has streamlined our rental process, reduced manual effort, and improved accuracy, which has added value to our operations.',
    author: 'Vijender Kumar',
    role: 'ERP Project Manager',
    company: 'Albaddad Management',
    country: 'UAE', // OWNER-CONFIRM: Albaddad entity country (UAE vs KSA)
    avatarSrc: '/images/testimonials/vijender-kumar-albaddad.jpg',
  },
  {
    id: 'awj',
    quote:
      'I would like to express my sincere appreciation to you and the entire Aplicatech team for your exceptional collaboration and support over the past three years during our partnership with AWJ Holding. Your team’s professionalism, technical expertise, and commitment to delivering quality solutions have greatly contributed to the success of several key initiatives.',
    author: 'Mohammad Asrawi',
    role: 'Senior Manager, IT',
    company: 'AWJ Holding',
    country: 'UAE',
    avatarSrc: '/images/testimonials/mohammad-asrawi-awj.jpg',
  },
]
