<script setup lang="ts">
const { t } = useLocale()
const model = defineModel<boolean>({ required: true })
const inputId = useId()
</script>

<template>
  <div class="flex items-start gap-3 text-caption text-ivory-muted">
    <input
      :id="inputId"
      v-model="model"
      type="checkbox"
      required
      class="mt-0.5 h-4 w-4 shrink-0 accent-[#C6A47A]"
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
