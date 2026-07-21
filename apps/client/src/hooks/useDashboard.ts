import { useQuery, useQueryClient } from '@tanstack/react-query';
import { dashboardService, type DashboardData } from '@/services/dashboardService';

export function useDashboard() {
  const queryClient = useQueryClient();

  const {
    data: dashboard,
    isLoading: loading,
    error,
    refetch,
  } = useQuery<DashboardData>({
    queryKey: ['dashboard'],
    queryFn: dashboardService.getDashboard,
    staleTime: 10 * 1000,
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
  };

  return {
    dashboard,
    loading,
    error,
    refresh,
    refetch,
  };
}
