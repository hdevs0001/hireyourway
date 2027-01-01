import { z } from 'zod'

/** Shared by the Settings form and PATCH /api/dashboard/company. */
export const companySchema = z.object({
  name: z.string().trim().min(1, 'Company name is required').max(255, 'Company name is too long'),
  email: z.string().trim().pipe(z.email('Enter a valid email address').max(255)),
  // Company.address is nullable, so it is optional here too.
  address: z.string().trim().max(500, 'Address is too long'),
})
