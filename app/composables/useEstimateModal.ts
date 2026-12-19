export type EstimatePrefill = {
  packageName?: string
  service?: string
}

export const useEstimateModal = () => {
  const isOpen = useState('estimate-modal-open', () => false)
  const packageName = useState('estimate-modal-package', () => '')
  const service = useState('estimate-modal-service', () => '')

  const openEstimate = (prefill: EstimatePrefill = {}) => {
    packageName.value = prefill.packageName || ''
    service.value = prefill.service || ''
    isOpen.value = true
  }

  const closeEstimate = () => {
    isOpen.value = false
  }

  return {
    isOpen,
    packageName,
    service,
    openEstimate,
    closeEstimate
  }
}
