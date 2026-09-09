export interface JobOpening {
  id: number
  title: string
  department: string
  location: string
  type: 'Full-Time' | 'Contract'
  applicantsCount: number
  status: 'Open' | 'Closed' | 'Draft'
  postedDate: string
}

