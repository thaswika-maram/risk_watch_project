import type {
  HealthResponse,
  ModelEvalMetrics,
  CsvPreviewResponse,
  BatchProcessResponse,
  ScoreResult,
  SampleDataset,
  SingleTransactionInput
} from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export async function checkHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE_URL}/api/health`);
  if (!res.ok) {
    throw new Error(`Backend unreachable: HTTP ${res.status}`);
  }
  return res.json();
}

export async function getModelEvalMetrics(): Promise<ModelEvalMetrics> {
  const res = await fetch(`${API_BASE_URL}/api/model/eval-metrics`);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || `Failed to fetch model evaluation metrics (HTTP ${res.status})`);
  }
  return res.json();
}

export async function previewCsv(file: File): Promise<CsvPreviewResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE_URL}/api/upload/preview`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || `CSV Preview failed (HTTP ${res.status})`);
  }

  return res.json();
}

export async function scoreCsv(
  file: File,
  columnMappings: Record<string, string>,
  threshold?: number,
  costFp?: number,
  costFn?: number
): Promise<BatchProcessResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('column_mappings', JSON.stringify(columnMappings));
  if (threshold !== undefined) formData.append('threshold', threshold.toString());
  if (costFp !== undefined) formData.append('cost_fp', costFp.toString());
  if (costFn !== undefined) formData.append('cost_fn', costFn.toString());

  const res = await fetch(`${API_BASE_URL}/api/upload/score`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || `Batch scoring failed (HTTP ${res.status})`);
  }

  return res.json();
}

export async function scoreSingleTransaction(
  data: SingleTransactionInput,
  threshold?: number
): Promise<ScoreResult> {
  const url = new URL(`${API_BASE_URL}/api/score-single`);
  if (threshold !== undefined) {
    url.searchParams.append('threshold', threshold.toString());
  }

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || `Single transaction scoring failed (HTTP ${res.status})`);
  }

  return res.json();
}

export async function getSampleDatasets(): Promise<SampleDataset[]> {
  const res = await fetch(`${API_BASE_URL}/api/sample-datasets`);
  if (!res.ok) {
    throw new Error('Failed to list sample datasets');
  }
  return res.json();
}

export async function fetchSampleFileBlob(datasetId: string, filename: string): Promise<File> {
  const res = await fetch(`${API_BASE_URL}/api/sample-datasets/${datasetId}/download`);
  if (!res.ok) {
    throw new Error(`Failed to download sample file ${filename}`);
  }
  const blob = await res.blob();
  return new File([blob], filename, { type: 'text/csv' });
}
