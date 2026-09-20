import type { JobOpening } from '../types/career.types'

const initialJobs: JobOpening[] = [
  {
    id: 1,
    title: 'Senior Civil Engineer (Structural Steel)',
    department: 'Engineering & R&D',
    location: 'Surabaya Head Office',
    type: 'Full-Time',
    applicantsCount: 24,
    status: 'Open',
    postedDate: '2026-02-10'
  },
  {
    id: 2,
    title: 'Quality Assurance Supervisor',
    department: 'Manufacturing',
    location: 'Pabrik Kencana Mojokerto',
    type: 'Full-Time',
    applicantsCount: 18,
    status: 'Open',
    postedDate: '2026-02-14'
  },
  {
    id: 3,
    title: 'Area Sales Manager (B2B Project)',
    department: 'Sales & Marketing',
    location: 'Jakarta Branch',
    type: 'Full-Time',
    applicantsCount: 32,
    status: 'Open',
    postedDate: '2026-02-18'
  },
  {
    id: 4,
    title: 'Digital Marketing & Content Specialist',
    department: 'Brand & Communications',
    location: 'Surabaya / Hybrid',
    type: 'Full-Time',
    applicantsCount: 45,
    status: 'Open',
    postedDate: '2026-02-22'
  },
  {
    id: 5,
    title: 'Warehouse & Logistics Staff',
    department: 'Supply Chain',
    location: 'Depo Semarang',
    type: 'Contract',
    applicantsCount: 12,
    status: 'Closed',
    postedDate: '2026-01-15'
  }
]

export const careerService = {
  async getJobs(): Promise<JobOpening[]> {
    return [...initialJobs]
  }
}

export default careerService
