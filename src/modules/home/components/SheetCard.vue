<script lang="ts" setup>
import { onUnmounted, ref } from 'vue'

import TrashIcon from '@/modules/common/icons/TrashIcon.vue'
import DownloadIcon from '@/modules/common/icons/DownloadIcon.vue'
import type { Sheet } from '@/modules/common/interfaces/sheet.interface'

interface Props {
  sheets: Sheet[]
  multiSelectDownloadMode?: boolean
  selectedSheetIds?: string[]
}

const props = withDefaults(defineProps<Props>(), {
  multiSelectDownloadMode: false,
  selectedSheetIds: () => [],
})

const emits = defineEmits(['remove-sheet', 'download-sheet', 'toggle-sheet-selection'])
const compactTitleIds = ref<string[]>([])
const titleElements = new Map<string, HTMLElement>()
const textMeasureContext =
  typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d')

const updateTitleSize = (element: HTMLElement) => {
  const sheetId = element.dataset.sheetId
  if (!sheetId || !textMeasureContext) return

  const styles = getComputedStyle(element)
  textMeasureContext.font = `700 20px ${styles.fontFamily}`
  const isTooWide =
    textMeasureContext.measureText(element.textContent || '').width > element.clientWidth
  const isCompact = compactTitleIds.value.includes(sheetId)

  if (isTooWide && !isCompact) {
    compactTitleIds.value = [...compactTitleIds.value, sheetId]
  } else if (!isTooWide && isCompact) {
    compactTitleIds.value = compactTitleIds.value.filter((id) => id !== sheetId)
  }
}

const titleResizeObserver =
  typeof ResizeObserver === 'undefined'
    ? null
    : new ResizeObserver((entries) => {
        entries.forEach((entry) => updateTitleSize(entry.target as HTMLElement))
      })

const setTitleElement = (sheetId: string, element: unknown) => {
  const previousElement = titleElements.get(sheetId)
  if (previousElement) titleResizeObserver?.unobserve(previousElement)

  if (typeof HTMLElement !== 'undefined' && element instanceof HTMLElement) {
    element.dataset.sheetId = sheetId
    titleElements.set(sheetId, element)
    titleResizeObserver?.observe(element)
    updateTitleSize(element)
  } else {
    titleElements.delete(sheetId)
    compactTitleIds.value = compactTitleIds.value.filter((id) => id !== sheetId)
  }
}

onUnmounted(() => titleResizeObserver?.disconnect())

const handleRemoveClick = (sheetId: string) => {
  emits('remove-sheet', sheetId)
}

const handleDownloadClick = (sheetId: string) => {
  emits('download-sheet', sheetId)
}

const handleSheetClick = (sheetId: string) => {
  if (props.multiSelectDownloadMode) {
    emits('toggle-sheet-selection', sheetId)
  }
}

const handleSelectionChange = (event: Event, sheetId: string) => {
  const checkbox = event.target as HTMLInputElement
  emits('toggle-sheet-selection', sheetId)
  checkbox.blur()
}
</script>

<template>
  <div
    v-for="sheet in sheets"
    :key="'sheet' + sheet._id"
    class="card group relative flex min-h-15 flex-row items-center justify-between overflow-hidden rounded-lg shadow-sm transition-colors"
    :class="[
      multiSelectDownloadMode
        ? selectedSheetIds.includes(sheet._id)
          ? 'cursor-pointer bg-[#826B9A] ring-2 ring-[#9B83B5] ring-offset-2'
          : 'cursor-pointer bg-[#9B83B5] hover:bg-[#826B9A]'
        : 'cursor-default bg-[#9B83B5] hover:bg-[#826B9A]',
    ]"
    @click="handleSheetClick(sheet._id)"
  >
    <template v-if="multiSelectDownloadMode">
      <input
        type="checkbox"
        class="ml-4 h-5 w-5 shrink-0 cursor-pointer rounded-md accent-white"
        :checked="selectedSheetIds.includes(sheet._id)"
        :aria-label="`Seleccionar hoja ${sheet.name}`"
        @click.stop
        @change.stop="handleSelectionChange($event, sheet._id)"
      />
      <span class="min-w-0 flex-1 truncate px-4 py-5 text-center text-lg font-bold text-white">
        {{ sheet.name }}
      </span>
    </template>
    <template v-else>
      <RouterLink
        :to="`/${sheet._id}`"
        class="flex min-h-15 w-full items-center justify-center px-4 py-4 text-center font-bold text-white"
      >
        <span
          :ref="(element) => setTitleElement(sheet._id, element)"
          class="w-full whitespace-normal break-words"
          :class="compactTitleIds.includes(sheet._id) ? 'text-md leading-tight' : 'text-xl'"
        >
          {{ sheet.name }}
        </span>
      </RouterLink>
      <div
        class="remove-btn invisible absolute inset-y-0 right-12 z-10 flex w-12 items-center justify-center bg-[#826B9A] opacity-0 group-hover:visible group-hover:opacity-100 hover:bg-[#C5B6D4] cursor-pointer"
        @click.stop="handleDownloadClick(sheet._id)"
      >
        <DownloadIcon />
      </div>
      <div
        class="remove-btn invisible absolute inset-y-0 right-0 z-10 flex w-12 items-center justify-center bg-[#826B9A] opacity-0 group-hover:visible group-hover:opacity-100 hover:bg-[#C5B6D4] cursor-pointer"
        @click.stop="handleRemoveClick(sheet._id)"
      >
        <TrashIcon />
      </div>
    </template>
  </div>
</template>

<style scoped>
.remove-btn {
  transition-property: opacity;
  transition-timing-function: var(
    --tw-ease,
    var(--default-transition-timing-function) /* cubic-bezier(0.4, 0, 0.2, 1) */
  );
  transition-duration: var(--tw-duration, var(--default-transition-duration) /* 150ms */);

  transition-property:
    color, background-color, border-color, outline-color, text-decoration-color, fill, stroke,
    --tw-gradient-from, --tw-gradient-via, --tw-gradient-to;
  transition-timing-function: var(
    --tw-ease,
    var(--default-transition-timing-function) /* cubic-bezier(0.4, 0, 0.2, 1) */
  );
  transition-duration: var(--tw-duration, var(--default-transition-duration) /* 150ms */);
}
</style>
