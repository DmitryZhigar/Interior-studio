<script setup lang="ts">
const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const close = () => emit('close')

const onKeydown = (event: KeyboardEvent) => {
  if (!props.open || event.key !== 'Escape') return
  event.preventDefault()
  close()
}

let locked = false

const lockScroll = (on: boolean) => {
  if (!import.meta.client || locked === on) return
  locked = on
  document.documentElement.classList.toggle('is-scroll-locked', on)
}

watch(() => props.open, (value) => {
  lockScroll(value)
})

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
  if (props.open) lockScroll(true)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  lockScroll(false)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="lead-success">
      <div
        v-if="open"
        class="lead-success-modal fixed inset-0 z-[140] flex items-center justify-center bg-black/75 px-4 py-8 backdrop-blur-md"
        @click.self="close"
      >
        <LeadSuccessPanel @close="close" />
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.lead-success-enter-active,
.lead-success-leave-active {
  transition: opacity 0.35s var(--ease-out-expo);
}

.lead-success-enter-active :deep(.lead-success),
.lead-success-leave-active :deep(.lead-success) {
  transition: transform 0.5s var(--ease-out-expo), opacity 0.35s ease;
}

.lead-success-enter-from,
.lead-success-leave-to {
  opacity: 0;
}

.lead-success-enter-from :deep(.lead-success),
.lead-success-leave-to :deep(.lead-success) {
  transform: translateY(24px) scale(0.98);
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .lead-success-enter-active,
  .lead-success-leave-active,
  .lead-success-enter-active :deep(.lead-success),
  .lead-success-leave-active :deep(.lead-success) {
    transition: none;
  }

  .lead-success-enter-from :deep(.lead-success),
  .lead-success-leave-to :deep(.lead-success) {
    transform: none;
  }
}
</style>
