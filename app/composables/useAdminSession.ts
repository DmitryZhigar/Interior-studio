export const useAdminSession = () => {
  const requestFetch = useRequestFetch()

  const { data, refresh } = useAsyncData(
    'admin-session',
    () => requestFetch<{ authenticated: boolean }>('/api/admin/me'),
    { default: () => ({ authenticated: false }) }
  )

  const isAuthenticated = computed(() => Boolean(data.value?.authenticated))

  return { isAuthenticated, refresh }
}
