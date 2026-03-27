// src/modules/pipelines/components/PipelineForm.tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import type { CreatePipelineInput, UpdatePipelineInput } from '../types';

// Define the validation schema
const pipelineSchema = z.object({
  name: z.string().min(1, { message: 'Pipeline name is required' }),
  description: z.string().optional(),
});

type PipelineFormData = z.infer<typeof pipelineSchema>;

interface PipelineFormProps {
  initialData?: CreatePipelineInput | UpdatePipelineInput;
  onSubmit: (data: CreatePipelineInput) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}

const PipelineForm: React.FC<PipelineFormProps> = ({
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
  } = useForm<PipelineFormData>({
    resolver: zodResolver(pipelineSchema),
    defaultValues: {
      name: initialData?.name || '',
      description: initialData?.description || '',
    },
  });

  // Reset form when initialData changes
  React.useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name || '',
        description: initialData.description || '',
      });
    }
  }, [initialData, reset]);

  const onFormSubmit = (data: PipelineFormData) => {
    onSubmit({
      ...data,
      organizationId: 'org-123', // This would come from context in a real app
      createdBy: 'user-123', // This would come from auth context in a real app
    } as CreatePipelineInput);
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <div className="space-y-4">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-black dark:text-seasalt mb-1"
          >
            Pipeline Name *
          </label>
          <input
            id="name"
            className="input w-full"
            {...register('name')}
          />
          {errors.name && (
            <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-black dark:text-seasalt mb-1"
          >
            Description
          </label>
          <textarea
            id="description"
            rows={4}
            className="input w-full"
            {...register('description')}
          />
          {errors.description && (
            <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>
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

export default PipelineForm;