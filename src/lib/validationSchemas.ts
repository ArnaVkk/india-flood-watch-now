import { z } from 'zod';

// Authentication schemas
export const signInSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Invalid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

export const signUpSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string(),
  fullName: z
    .string()
    .min(1, 'Full name is required')
    .min(2, 'Full name must be at least 2 characters'),
  phone: z
    .string()
    .optional()
    .refine((val) => !val || /^[+]?[1-9][\d\s\-\(\)]{7,15}$/.test(val), {
      message: 'Invalid phone number format',
    }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

// Flood report schema
export const floodReportSchema = z.object({
  location: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    address: z.string().min(1, 'Address is required'),
  }),
  severity: z.enum(['low', 'medium', 'high', 'critical'], {
    required_error: 'Severity level is required',
  }),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(500, 'Description must not exceed 500 characters'),
  waterLevel: z
    .number()
    .min(0, 'Water level must be positive')
    .max(100, 'Water level seems unrealistic')
    .optional(),
  images: z
    .array(z.instanceof(File))
    .max(5, 'Maximum 5 images allowed')
    .optional(),
  contactInfo: z.object({
    name: z.string().min(1, 'Contact name is required'),
    phone: z
      .string()
      .regex(/^[+]?[1-9][\d\s\-\(\)]{7,15}$/, 'Invalid phone number'),
    email: z.string().email('Invalid email').optional(),
  }),
  isAnonymous: z.boolean().default(false),
});

// Emergency contact schema
export const emergencyContactSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  organization: z.string().min(1, 'Organization is required'),
  phone: z
    .string()
    .regex(/^[+]?[1-9][\d\s\-\(\)]{7,15}$/, 'Invalid phone number'),
  email: z.string().email('Invalid email').optional(),
  serviceType: z.enum([
    'fire_department',
    'police',
    'medical',
    'disaster_management',
    'rescue_team',
    'local_authority',
    'other'
  ]),
  area: z.string().min(1, 'Service area is required'),
  available24x7: z.boolean().default(false),
  description: z.string().max(200, 'Description too long').optional(),
});

// Weather alert schema
export const weatherAlertSchema = z.object({
  type: z.enum(['flood_warning', 'heavy_rain', 'storm', 'drought', 'other']),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  title: z.string().min(1, 'Title is required').max(100, 'Title too long'),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description too long'),
  affectedAreas: z.array(z.string()).min(1, 'At least one area must be specified'),
  validFrom: z.date(),
  validUntil: z.date(),
  actionRequired: z.string().max(500, 'Action description too long').optional(),
}).refine((data) => data.validUntil > data.validFrom, {
  message: 'End date must be after start date',
  path: ['validUntil'],
});

// User profile update schema
export const userProfileSchema = z.object({
  fullName: z
    .string()
    .min(1, 'Full name is required')
    .min(2, 'Full name must be at least 2 characters'),
  phone: z
    .string()
    .regex(/^[+]?[1-9][\d\s\-\(\)]{7,15}$/, 'Invalid phone number')
    .optional(),
  location: z.object({
    state: z.string().min(1, 'State is required'),
    city: z.string().min(1, 'City is required'),
    pincode: z
      .string()
      .regex(/^[1-9][0-9]{5}$/, 'Invalid Indian pincode')
      .optional(),
  }).optional(),
  notifications: z.object({
    email: z.boolean().default(true),
    sms: z.boolean().default(false),
    push: z.boolean().default(true),
    emergencyOnly: z.boolean().default(false),
  }).default({}),
  preferences: z.object({
    language: z.enum(['en', 'hi', 'bn', 'te', 'mr', 'ta', 'gu']).default('en'),
    units: z.enum(['metric', 'imperial']).default('metric'),
    theme: z.enum(['light', 'dark', 'system']).default('system'),
  }).default({}),
});

// API response schemas for validation
export const apiErrorSchema = z.object({
  error: z.string(),
  message: z.string(),
  details: z.any().optional(),
});

export const apiSuccessSchema = z.object({
  success: z.boolean(),
  data: z.any(),
  message: z.string().optional(),
});

// Location search schema
export const locationSearchSchema = z.object({
  query: z.string().min(2, 'Search query must be at least 2 characters'),
  type: z.enum(['city', 'state', 'coordinates', 'pincode']).optional(),
  limit: z.number().min(1).max(50).default(10),
});

// Type exports
export type SignInFormData = z.infer<typeof signInSchema>;
export type SignUpFormData = z.infer<typeof signUpSchema>;
export type FloodReportFormData = z.infer<typeof floodReportSchema>;
export type EmergencyContactFormData = z.infer<typeof emergencyContactSchema>;
export type WeatherAlertFormData = z.infer<typeof weatherAlertSchema>;
export type UserProfileFormData = z.infer<typeof userProfileSchema>;
export type LocationSearchData = z.infer<typeof locationSearchSchema>;

// Validation helper functions
export const validateForm = <T>(schema: z.ZodSchema<T>, data: unknown): {
  success: boolean;
  data?: T;
  errors?: z.ZodError;
} => {
  try {
    const result = schema.parse(data);
    return { success: true, data: result };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, errors: error };
    }
    throw error;
  }
};

// Format validation errors for display
export const formatValidationErrors = (errors: z.ZodError): Record<string, string> => {
  const formattedErrors: Record<string, string> = {};
  
  errors.errors.forEach((error) => {
    const path = error.path.join('.');
    formattedErrors[path] = error.message;
  });
  
  return formattedErrors;
};
