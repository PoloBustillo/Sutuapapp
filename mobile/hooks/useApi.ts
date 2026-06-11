import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';

// ============ AUTH ============

export function useLogin() {
  const { setAuth } = useAuthStore();

  return useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const { data } = await apiClient.post('/auth/login', credentials);
      return data;
    },
    onSuccess: async (data) => {
      const { data: user } = await apiClient.get('/auth/me');
      setAuth(user, { access_token: data.access_token, refresh_token: data.refresh_token });
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await apiClient.post('/auth/register', payload);
      return data;
    },
  });
}

// ============ AFFILIATES ============

export function useCreateAffiliate() {
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await apiClient.post('/affiliates', payload);
      return data;
    },
  });
}

export function useAffiliateStatus(affiliateId?: string) {
  return useQuery({
    queryKey: ['affiliate-status', affiliateId],
    queryFn: async () => {
      const { data } = await apiClient.get(`/affiliates/${affiliateId}/status`);
      return data;
    },
    enabled: !!affiliateId,
  });
}

export function useUploadDocument() {
  return useMutation({
    mutationFn: async ({ affiliateId, documentType, fileUri }: { affiliateId: string; documentType: string; fileUri: string }) => {
      const formData = new FormData();
      const filename = fileUri.split('/').pop() || 'document.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';
      formData.append('file', { uri: fileUri, name: filename, type } as any);
      formData.append('document_type', documentType);
      const { data } = await apiClient.post(`/affiliates/${affiliateId}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
  });
}

// ============ RECEIPTS ============

export function useReceipts(filters?: { page?: number; limit?: number; concept?: string; dependency?: string }) {
  return useQuery({
    queryKey: ['receipts', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.page) params.append('page', String(filters.page));
      if (filters?.limit) params.append('limit', String(filters.limit));
      if (filters?.concept) params.append('concept', filters.concept);
      if (filters?.dependency) params.append('dependency', filters.dependency);
      const { data } = await apiClient.get(`/receipts/?${params.toString()}`);
      return data;
    },
  });
}

export function useCreateReceipt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await apiClient.post('/receipts/', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['receipts'] });
    },
  });
}

export function useValidateOCR(receiptId: string) {
  return useMutation({
    mutationFn: async (corrections: any) => {
      const { data } = await apiClient.post(`/receipts/${receiptId}/validate-ocr`, corrections);
      return data;
    },
  });
}

// ============ CONTRIBUTIONS ============

export function useContributions(affiliateId?: string) {
  return useQuery({
    queryKey: ['contributions', affiliateId],
    queryFn: async () => {
      const url = affiliateId ? `/members/${affiliateId}/contributions` : '/members/me/contributions';
      const { data } = await apiClient.get(url);
      return data;
    },
  });
}

export function useContributionSummary(affiliateId?: string) {
  return useQuery({
    queryKey: ['contribution-summary', affiliateId],
    queryFn: async () => {
      const url = affiliateId ? `/members/${affiliateId}/contributions/summary` : '/members/me/contributions/summary';
      const { data } = await apiClient.get(url);
      return data;
    },
  });
}

// ============ COMMUNICATIONS ============

export function useCommunications(filters?: { type?: string; page?: number }) {
  return useQuery({
    queryKey: ['communications', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.type) params.append('type', filters.type);
      if (filters?.page) params.append('page', String(filters.page));
      const { data } = await apiClient.get(`/communications/?${params.toString()}`);
      return data;
    },
  });
}

export function useMarkAsRead(communicationId: string) {
  return useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post(`/communications/${communicationId}/read`);
      return data;
    },
  });
}

// ============ VOTATIONS ============

export function useVotations() {
  return useQuery({
    queryKey: ['votations'],
    queryFn: async () => {
      const { data } = await apiClient.get('/votations/');
      return data;
    },
  });
}

export function useVotationDetail(votationId: string) {
  return useQuery({
    queryKey: ['votation', votationId],
    queryFn: async () => {
      const { data } = await apiClient.get(`/votations/${votationId}`);
      return data;
    },
    enabled: !!votationId,
  });
}

export function useVote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ votationId, optionId }: { votationId: string; optionId: string }) => {
      const { data } = await apiClient.post(`/votations/${votationId}/vote`, { option_id: optionId });
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['votation', variables.votationId] });
      queryClient.invalidateQueries({ queryKey: ['votations'] });
    },
  });
}

export function useVotationResults(votationId: string) {
  return useQuery({
    queryKey: ['votation-results', votationId],
    queryFn: async () => {
      const { data } = await apiClient.get(`/votations/${votationId}/results`);
      return data;
    },
    enabled: !!votationId,
    refetchInterval: 5000,
  });
}

// ============ PROFILE ============

export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await apiClient.get('/members/me');
      return data;
    },
  });
}
