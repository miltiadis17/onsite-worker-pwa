'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCreateReport } from '@/hooks/useReports';
import { useJob } from '@/hooks/useJobs';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Input,
  Skeleton,
} from '@/components/ui';
import { MaterialsSelector, type SelectedMaterial } from './MaterialsSelector';
import { PhotoUploader } from './PhotoUploader';

interface ReportFormProps {
  jobId: string;
}

export function ReportForm({ jobId }: ReportFormProps) {
  const router = useRouter();
  const masterId = useAuthStore((state) => state.currentMaster?.id);
  const addToast = useUIStore((state) => state.addToast);

  const { data: job, isLoading: jobLoading } = useJob(jobId);
  const createReport = useCreateReport();

  const [description, setDescription] = useState('');
  const [materials, setMaterials] = useState<SelectedMaterial[]>([]);
  const [photos, setPhotos] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!masterId) {
      addToast('error', 'Мастер не найден');
      return;
    }

    if (!description.trim()) {
      addToast('warning', 'Введите описание работ');
      return;
    }

    try {
      await createReport.mutateAsync({
        jobId,
        masterId,
        description: description.trim(),
        materialsUsed: materials,
        photos,
      });

      addToast('success', 'Отчёт успешно создан');
      router.push(`/jobs/${jobId}`);
    } catch (error) {
      console.error('Error creating report:', error);
      // Toast handled by the hook
    }
  };

  const handleCancel = () => {
    router.back();
  };

  if (jobLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-3/4 mb-2" />
          <Skeleton className="h-4 w-1/2" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!job) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-red-600">
            <p className="font-semibold">Заявка не найдена</p>
            <Button variant="outline" onClick={handleCancel} className="mt-4">
              Назад
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Job Info */}
      <Card>
        <CardHeader>
          <CardTitle>Создание отчёта</CardTitle>
          <CardDescription>
            Заявка: {job.title}
            <br />
            Клиент: {job.customerName}
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Description */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Описание выполненных работ</CardTitle>
          <CardDescription>
            Опишите что было сделано в рамках этой заявки
          </CardDescription>
        </CardHeader>
        <CardContent>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={createReport.isPending}
            required
            rows={5}
            className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
            placeholder="Например: Установлена новая розетка в гостиной, проведена проводка от щитка..."
          />
        </CardContent>
      </Card>

      {/* Materials */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Использованные материалы</CardTitle>
          <CardDescription>
            Добавьте материалы, которые были использованы
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MaterialsSelector
            value={materials}
            onChange={setMaterials}
            disabled={createReport.isPending}
          />
        </CardContent>
      </Card>

      {/* Photos */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Фотографии</CardTitle>
          <CardDescription>
            Добавьте фотографии выполненных работ (опционально)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PhotoUploader
            value={photos}
            onChange={setPhotos}
            disabled={createReport.isPending}
          />
        </CardContent>
      </Card>

      {/* Actions */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={createReport.isPending || !description.trim()}
              className="flex-1"
            >
              {createReport.isPending ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Создание отчёта...
                </>
              ) : (
                'Создать отчёт'
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={createReport.isPending}
            >
              Отмена
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
