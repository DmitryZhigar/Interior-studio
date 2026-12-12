<script setup lang="ts">
const { t } = useLocale()
const model = defineModel<boolean>({ required: true })
const inputId = useId()

defineProps<{
  invalid?: boolean
  errorId?: string
}>()
</script>

<template>
  <div
    class="flex items-start gap-3 text-caption text-ivory-muted"
    :class="{ 'consent--error': invalid }"
  >
    <input
      :id="inputId"
      v-model="model"
      type="checkbox"
      class="mt-0.5 h-4 w-4 shrink-0 accent-[#C6A47A]"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-describedby="invalid && errorId ? errorId : undefined"
    >
    <p>
      <label
        :for="inputId"
        class="cursor-pointer"
      >{{ t('estimate.consent') }}</label>
      {{ ' ' }}
      <NuxtLink
        to="/privacy"
        class="link-underline text-brass-light"
      >{{ t('privacy.link') }}</NuxtLink>
    </p>
  </div>
</template>
