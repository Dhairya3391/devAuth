// src/modules/candidates/components/CandidateForm.tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import type { CreateCandidateInput, UpdateCandidateInput } from '../types';

// Define the validation schema
const candidateSchema = z.object({
  firstName: z.string().min(1, { message: 'First name is required' }),
  lastName: z.string().min(1, { message: 'Last name is required' }),
  email: z.string().email({ message: 'Invalid email address' }),
  phone: z.string().optional(),
  githubUsername: z.string().optional(),
  linkedinUrl: z.string().url({ message: 'Invalid URL' }).optional(),
  resumeUrl: z.string().url({ message: 'Invalid URL' }).optional(),
});

type CandidateFormData = z.infer<typeof candidateSchema>;

interface CandidateFormProps {
  initialData?: CreateCandidateInput | UpdateCandidateInput;
  onSubmit: (data: CreateCandidateInput) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}

const CandidateForm: React.FC<CandidateFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CandidateFormData>({
    resolver: zodResolver(candidateSchema),
    defaultValues: {
      firstName: initialData?.firstName || '',
      lastName: initialData?.lastName || '',
      email: initialData?.email || '',
      phone: initialData?.phone || '',
      githubUsername: initialData?.githubUsername || '',
      linkedinUrl: initialData?.linkedinUrl || '',
      resumeUrl: initialData?.resumeUrl || '',
    },
  });

  // Reset form when initialData changes
  React.useEffect(() => {
    if (initialData) {
      reset({
        firstName: initialData.firstName || '',
        lastName: initialData.lastName || '',
        email: initialData.email || '',
        phone: initialData.phone || '',
        githubUsername: initialData.githubUsername || '',
        linkedinUrl: initialData.linkedinUrl || '',
        resumeUrl: initialData.resumeUrl || '',
      });
    }
  }, [initialData, reset]);

  const onFormSubmit = (data: CandidateFormData) => {
    onSubmit({
      ...data,
      organizationId: 'org-123', // This would come from context in a real app
    } as CreateCandidateInput);
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="firstName"
            className="block text-sm font-medium text-black dark:text-seasalt mb-1"
          >
            First Name *
          </label>
          <input
            id="firstName"
            className="input w-full"
            {...register('firstName')}
          />
          {errors.firstName && (
            <p className="text-red-500 text-sm mt-1">{errors.firstName.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="lastName"
            className="block text-sm font-medium text-black dark:text-seasalt mb-1"
          >
            Last Name *
          </label>
          <input
            id="lastName"
            className="input w-full"
            {...register('lastName')}
          />
          {errors.lastName && (
            <p className="text-red-500 text-sm mt-1">{errors.lastName.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-black dark:text-seasalt mb-1"
          >
            Email *
          </label>
          <input
            id="email"
            type="email"
            className="input w-full"
            {...register('email')}
          />
          {errors.email && (
            <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="phone"
            className="block text-sm font-medium text-black dark:text-seasalt mb-1"
          >
            Phone
          </label>
          <input
            id="phone"
            className="input w-full"
            {...register('phone')}
          />
          {errors.phone && (
            <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="githubUsername"
            className="block text-sm font-medium text-black dark:text-seasalt mb-1"
          >
            GitHub Username
          </label>
          <input
            id="githubUsername"
            className="input w-full"
            {...register('githubUsername')}
          />
          {errors.githubUsername && (
            <p className="text-red-500 text-sm mt-1">{errors.githubUsername.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="linkedinUrl"
            className="block text-sm font-medium text-black dark:text-seasalt mb-1"
          >
            LinkedIn URL
          </label>
          <input
            id="linkedinUrl"
            className="input w-full"
            {...register('linkedinUrl')}
          />
          {errors.linkedinUrl && (
            <p className="text-red-500 text-sm mt-1">{errors.linkedinUrl.message}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="resumeUrl"
            className="block text-sm font-medium text-black dark:text-seasalt mb-1"
          >
            Resume URL
          </label>
          <input
            id="resumeUrl"
            className="input w-full"
            {...register('resumeUrl')}
          />
          {errors.resumeUrl && (
            <p className="text-red-500 text-sm mt-1">{errors.resumeUrl.message}</p>
          )}
        </div>
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : initialData ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
};

export default CandidateForm;