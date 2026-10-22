import { laravelClient } from '../../../services/http/laravelClient'
import type { JobPosting, CareerApplication, CareerEmailLog, CareerProfileDetails } from '../types/career.types'

export const careerService = {
  // ─── JOB POSTINGS CRUD & ACTIONS ──────────────────────────────────────────
  async getJobs(params?: Record<string, any>): Promise<{
    data: JobPosting[]
    pagination: any
    stats: any
  }> {
    const res = await laravelClient.get('/admin/careers/jobs', { params })
    return res.data
  },

  async getJob(id: number | string): Promise<JobPosting> {
    const res = await laravelClient.get(`/admin/careers/jobs/${id}`)
    return res.data.data
  },

  async createJob(payload: Partial<JobPosting>): Promise<JobPosting> {
    const res = await laravelClient.post('/admin/careers/jobs', payload)
    return res.data.data
  },

  async updateJob(id: number, payload: Partial<JobPosting>): Promise<JobPosting> {
    const res = await laravelClient.put(`/admin/careers/jobs/${id}`, payload)
    return res.data.data
  },

  async deleteJob(id: number): Promise<void> {
    await laravelClient.delete(`/admin/careers/jobs/${id}`)
  },

  async closeJob(id: number, rejectRemaining = true, reason = 'Posisi telah terisi oleh kandidat lain.'): Promise<{
    message: string
    rejected_count: number
    job: JobPosting
  }> {
    const res = await laravelClient.post(`/admin/careers/jobs/${id}/close`, {
      reject_remaining: rejectRemaining,
      rejection_reason: reason
    })
    return res.data
  },

  async extendDeadline(id: number, deadline: string): Promise<JobPosting> {
    const res = await laravelClient.post(`/admin/careers/jobs/${id}/extend`, { deadline })
    return res.data.data
  },

  async getSpecifications(): Promise<{
    locations: string[]
    departments: string[]
    types: string[]
  }> {
    const res = await laravelClient.get('/admin/careers/specifications')
    return res.data.data
  },

  // ─── APPLICANT MANAGEMENT & ATS PIPELINE ──────────────────────────────────
  async getApplications(params?: Record<string, any>): Promise<{
    data: CareerApplication[]
    pagination: any
    stats: any
  }> {
    const res = await laravelClient.get('/admin/careers/applications', { params })
    return res.data
  },

  async getApplication(id: number): Promise<{
    application: CareerApplication
    career_profile: CareerProfileDetails | null
    email_logs: CareerEmailLog[]
  }> {
    const res = await laravelClient.get(`/admin/careers/applications/${id}`)
    return res.data.data
  },

  async updateStatus(id: number, payload: {
    status?: string
    bio?: string
    hr_notes?: string
    rejection_reason?: string
    interview_at?: string
    interview_location?: string
    interview_type?: string
  }): Promise<CareerApplication> {
    const res = await laravelClient.patch(`/admin/careers/applications/${id}/status`, payload)
    return res.data.data
  },

  async bulkUpdateStatus(ids: number[], status: string, notes?: string, reason?: string): Promise<{
    message: string
    updated_count: number
  }> {
    const res = await laravelClient.post('/admin/careers/applications/bulk-status', {
      ids,
      status,
      hr_notes: notes,
      rejection_reason: reason
    })
    return res.data
  },

  async deleteApplication(id: number): Promise<{ message: string }> {
    const res = await laravelClient.delete(`/admin/careers/applications/${id}`)
    return res.data
  },

  async bulkDeleteApplications(ids: number[]): Promise<{ message: string }> {
    const res = await laravelClient.post('/admin/careers/applications/bulk-delete', { ids })
    return res.data
  },

  async sendEmail(id: number, payload: {
    sender_email: string
    sender_name?: string
    subject: string
    body: string
    template_type?: string
  }): Promise<CareerEmailLog> {
    const res = await laravelClient.post(`/admin/careers/applications/${id}/send-email`, payload, {
      timeout: 60000
    })
    return res.data.data
  },

  async getEmailLogs(id: number): Promise<CareerEmailLog[]> {
    const res = await laravelClient.get(`/admin/careers/applications/${id}/email-logs`)
    return res.data.data
  }
}

export default careerService
