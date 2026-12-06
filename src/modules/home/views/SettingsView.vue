<script lang="ts" setup>
import { onMounted, ref, watch, type Ref } from 'vue'

const hideDate = ref(false)
const hideDescription = ref(false)
const hideCategory = ref(false)
const hidePayer = ref(false)
const hideAmount = ref(false)
const hideActions = ref(false)
const showColumnPreferences = ref(false)

type ColumnPreferenceKey =
  | 'hideDate'
  | 'hideDescription'
  | 'hideCategory'
  | 'hidePayer'
  | 'hideAmount'
  | 'hideActions'

const columnPreferences: Array<{
  key: ColumnPreferenceKey
  label: string
  value: Ref<boolean>
}> = [
  { key: 'hideDate', label: 'Fecha', value: hideDate },
  { key: 'hideDescription', label: 'Concepto', value: hideDescription },
  { key: 'hideCategory', label: 'Categoría', value: hideCategory },
  { key: 'hidePayer', label: 'Pagador', value: hidePayer },
  { key: 'hideAmount', label: 'Importe', value: hideAmount },
  { key: 'hideActions', label: 'Acciones', value: hideActions },
]

onMounted(() => {
  let storedPreferences: Partial<Record<ColumnPreferenceKey, boolean>> = {}
  try {
    storedPreferences = JSON.parse(
      localStorage.getItem('settings.columnPreferences') ?? '{}',
    )
  } catch {
    storedPreferences = {}
  }

  columnPreferences.forEach(({ key, value }) => {
    const storedValue = storedPreferences[key]
    value.value =
      typeof storedValue === 'boolean'
        ? storedValue
        : localStorage.getItem(`settings.${key}`) === 'true'
  })

  const savePreferences = () => {
    const preferences = Object.fromEntries(
      columnPreferences.map(({ key, value }) => [key, value.value]),
    )
    localStorage.setItem('settings.columnPreferences', JSON.stringify(preferences))
  }

  watch(
    columnPreferences.map(({ value }) => value),
    savePreferences,
    { immediate: true },
  )

  columnPreferences.forEach(({ key }) => {
    localStorage.removeItem(`settings.${key}`)
  })
})
</script>

<template>
  <main class="w-full p-4">
    <h1 class="mb-8 text-center text-4xl font-bold">Ajustes</h1>
    <section class="w-full">
      <label class="flex min-h-14 cursor-pointer items-center gap-3 border-y border-[#E6E1E9] py-3">
        <input
          v-model="showColumnPreferences"
          type="checkbox"
          class="h-5 w-5 shrink-0 accent-[#9B83B5]"
        />
        <span class="text-base font-semibold text-[#403749]">Ocultar columnas en las tablas</span>
      </label>
      <div v-if="showColumnPreferences" class="ml-7">
        <label
          v-for="preference in columnPreferences"
          :key="preference.key"
          class="flex min-h-12 cursor-pointer items-center gap-3 py-3"
        >
          <input
            v-model="preference.value.value"
            type="checkbox"
            class="h-5 w-5 shrink-0 accent-[#9B83B5]"
            :aria-label="`Ocultar columna ${preference.label.toLowerCase()}`"
          />
          <span class="text-base font-medium text-gray-800">Ocultar {{ preference.label.toLowerCase() }}</span>
        </label>
      </div>
    </section>
  </main>
</template>

<style scoped></style>
