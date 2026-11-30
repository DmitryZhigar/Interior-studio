<script setup lang="ts">
// Language tabs for translatable admin fields.
// RU edits the base object (regular DB columns); EN/HE/KA edit `translations[locale]`.
type Field = {
  key: string
  label: string
  placeholder?: string
  rows?: number
  /** max characters (same limit for every language) */
  max?: number
  hint?: string
}

type TranslationMap = Record<string, Record<string, string>>

const props = defineProps<{
  base: Record<string, any>
  translations: TranslationMap
  fields: Field[]
}>()

const { t } = useLocale()

const tabs = [
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
  { code: 'he', label: 'HE' },
  { code: 'ka', label: 'KA' }
] as const

type TabCode = typeof tabs[number]['code']

const active = ref<TabCode>('ru')

const targetFor = (code: TabCode) => {
  if (code === 'ru') return props.base
  if (!props.translations[code]) props.translations[code] = {}
  return props.translations[code]!
}

const isFilled = (code: TabCode) => {
  const source = code === 'ru' ? props.base : props.translations[code]
  return props.fields.some(field => String(source?.[field.key] ?? '').trim())
}

// for EN/HE/KA the Russian text is shown as a hint of what to translate
const lengthOf = (field: Field) => String(targetFor(active.value)[field.key] ?? '').length

const placeholderFor = (field: Field) =>
  active.value === 'ru' ? field.placeholder : String(props.base[field.key] ?? '') || field.placeholder
</script>

<template>
  <div class="space-y-8">
    <div class="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-color)]">
      <div
        role="tablist"
        :aria-label="t('admin.translations.label')"
        class="flex gap-1"
        dir="ltr"
      >
        <button
          v-for="tab in tabs"
          :key="tab.code"
          type="button"
          role="tab"
          :aria-selected="active === tab.code"
          :class="['lang-tab', { 'is-active': active === tab.code }]"
          @click="active = tab.code"
        >
          {{ tab.label }}
          <span
            v-if="isFilled(tab.code)"
            class="lang-tab__dot"
            :title="t('admin.translations.filled')"
          />
        </button>
      </div>
      <p class="pb-3 text-caption text-ivory-subtle">
        {{ active === 'ru' ? t('admin.translations.baseHint') : t('admin.translations.fallbackHint') }}
      </p>
    </div>

    <Transition name="lang-pane" mode="out-in">
      <div :key="active" class="space-y-8">
        <label
          v-for="field in fields"
          :key="field.key"
          class="admin-field block"
        >
          <span class="flex items-baseline justify-between gap-4">
            <span class="admin-label">{{ field.label }} · {{ active.toUpperCase() }}</span>
            <span
              v-if="field.max"
              :class="['text-caption tabular-nums', lengthOf(field) >= field.max ? 'text-brass-light' : 'text-ivory-subtle']"
              dir="ltr"
            >{{ lengthOf(field) }} / {{ field.max }}</span>
          </span>
          <textarea
            v-if="field.rows"
            v-model="targetFor(active)[field.key]"
            :rows="field.rows"
            :maxlength="field.max"
            :placeholder="placeholderFor(field)"
            :dir="active === 'he' ? 'rtl' : 'ltr'"
            :lang="active"
            class="admin-input resize-y"
          />
          <span
            v-if="field.hint"
            class="mt-2 block text-caption text-ivory-subtle"
          >{{ field.hint }}</span>
          <input
            v-else
            v-model="targetFor(active)[field.key]"
            type="text"
            :maxlength="field.max"
            :placeholder="placeholderFor(field)"
            :dir="active === 'he' ? 'rtl' : 'ltr'"
            :lang="active"
            class="admin-input"
          >
        </label>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.lang-tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.75rem 1.1rem;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.22em;
  color: #A39A8E;
  transition: color 0.4s ease;
}
.lang-tab::after {
  content: '';
  position: absolute;
  inset-inline: 0.6rem;
  bottom: -1px;
  height: 1px;
  background: #C6A47A;
  transform: scaleX(0);
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}
.lang-tab:hover { color: #EDE6DB; }
.lang-tab.is-active { color: #DCC3A1; }
.lang-tab.is-active::after { transform: scaleX(1); }
.lang-tab__dot {
  width: 5px;
  height: 5px;
  border-radius: 9999px;
  background: #C6A47A;
  opacity: 0.8;
}
.lang-pane-enter-active,
.lang-pane-leave-active {
  transition: opacity 0.28s ease, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
.lang-pane-enter-from { opacity: 0; transform: translateY(6px); }
.lang-pane-leave-to { opacity: 0; transform: translateY(-4px); }
@media (prefers-reduced-motion: reduce) {
  .lang-pane-enter-active,
  .lang-pane-leave-active { transition: none; }
}
</style>
