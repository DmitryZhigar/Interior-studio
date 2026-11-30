<script setup lang="ts">
const { t } = useLocale()
const props = withDefaults(defineProps<{
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  pending?: boolean
}>(), {
  confirmLabel: '',
  cancelLabel: '',
  pending: false
})

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const cancel = () => {
  if (!props.pending) {
    emit('cancel')
  }
}

const handleEscape = (event: KeyboardEvent) => {
  if (props.open && event.key === 'Escape') {
    cancel()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleEscape)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleEscape)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="confirm-dialog">
      <div
        v-if="open"
        class="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 px-4 py-8 backdrop-blur-md"
        @click.self="cancel"
      >
        <div class="admin-card w-full max-w-md p-8 shadow-2xl sm:p-10">
          <h2 class="heading-3 text-ivory">
            {{ title }}
          </h2>

          <p class="mt-4 text-body text-ivory-muted">
            {{ message }}
          </p>

          <div class="mt-8 grid grid-cols-2 gap-3">
            <button
              type="button"
              class="btn-ghost justify-center"
              :disabled="pending"
              @click="cancel"
            >
              {{ cancelLabel || t('admin.no') }}
            </button>

            <button
              type="button"
              class="admin-btn-danger"
              :disabled="pending"
              @click="emit('confirm')"
            >
              {{ pending ? t('admin.deleting') : (confirmLabel || t('admin.yes')) }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.confirm-dialog-enter-active,
.confirm-dialog-leave-active {
  transition: opacity 0.2s ease;
}

.confirm-dialog-enter-from,
.confirm-dialog-leave-to {
  opacity: 0;
}
</style>
