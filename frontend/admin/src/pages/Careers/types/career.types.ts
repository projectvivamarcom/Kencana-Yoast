export interface JobPosting {
  id: number
  title: string
  slug: string
  department: string | null
  location: string | null
  type: string
  education_level?: string | null
  experience_level?: string | null
  salary_range?: string | null
  deadline?: string | null
  status: 'open' | 'draft' | 'closed'
  description?: string | null
  requirements?: string | string[] | null
  responsibilities?: string | string[] | null
  benefits?: string | string[] | null
  applicants_count: number
  views_count: number
  is_expired?: boolean
  conversion_rate?: number
  type_label?: string
  created_at: string
  updated_at: string
}

export interface CareerApplication {
  id: number
  user_id?: number | null
  job_posting_id?: number | null
  career_profile_id?: number | null
  source: 'member' | 'legacy_wordpress'
  job_id?: string | null
  job_title: string
  full_name: string
  email: string
  phone: string
  bio?: string | null
  cv_path?: string | null
  cv_filename?: string | null
  status: 'pending' | 'reviewed' | 'interview' | 'offering' | 'accepted' | 'rejected'
  interview_at?: string | null
  interview_location?: string | null
  interview_type?: 'offline' | 'online' | null
  hr_notes?: string | null
  rejection_reason?: string | null
  email_logs_count?: number
  email_logs?: CareerEmailLog[]
  created_at: string
  updated_at: string
  job_posting?: {
    id: number
    title: string
    department: string | null
    location: string | null
  } | null
  user?: {
    id: number
    name: string
    email: string
  } | null
}

export interface CareerEmailLog {
  id: number
  career_application_id: number
  sender_email: string
  sender_name?: string | null
  recipient_email: string
  recipient_name?: string | null
  template_type: string
  subject: string
  body: string
  sent_at: string
  created_at: string
}

export interface CareerProfileDetails {
  id: number
  user_id: number
  photo_path?: string | null
  completion_pct: number
  is_eligible_to_apply: boolean
  is_fresh_graduate?: boolean
  is_open_to_work?: boolean
  personal_data?: any
  educations?: any[]
  experiences?: any[]
  competencies?: any[]
  families?: any[]
  health_screening?: any
  additional_info?: any
}

