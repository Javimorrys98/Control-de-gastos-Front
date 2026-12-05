<script lang="ts" setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'

import { useUserStore } from '@/stores/user.store'

import SheetAPI from '@/api/SheetAPI'
import ExpenseAPI from '@/api/ExpenseAPI'
import UserAPI from '@/api/UserAPI'
import { toast } from 'vue3-toastify'

import NewSheetModal from '@/modules/home/components/NewSheetModal.vue'
import ConfirmationModal from '../../common/components/ConfirmationModal.vue'
import SheetCard from '../components/SheetCard.vue'
import AddButton from '@/modules/common/components/AddButton.vue'
import DownloadButton from '@/modules/common/components/DownloadButton.vue'

const userStore = useUserStore()

const showModalConfirmation = ref(false)
const showModalDownloadConfirmation = ref(false)
const selectedSheetId = ref<string>('')

const showNewSheetModal = ref(false)
const multiSelectDownloadMode = ref(false)
const selectedSheetIds = ref<string[]>([])
const downloadingSheets = ref(false)

watch(multiSelectDownloadMode, (isEnabled) => {
  if (!isEnabled) {
    selectedSheetIds.value = []
  }
})

onMounted(async () => {
  window.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
})

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === '+') {
    showNewSheetModal.value = true
  }
}

interface SheetCreationData {
  name: string
  recurringExpenses: Array<{
    date: string
    description: string
    category: string
    amount: number
    payer: string
    type: string
  }>
}

const createSheet = async ({ name, recurringExpenses }: SheetCreationData) => {
  try {
    const { data } = await SheetAPI.createSheet({ name })
    if (!data.sheetId && recurringExpenses.length) {
      throw new Error('La respuesta de creación de hoja no contiene el identificador.')
    }

    await Promise.all(
      recurringExpenses.map((expense) =>
        ExpenseAPI.createExpense({ ...expense, sheetId: data.sheetId }),
      ),
    )

    await userStore.getUserSheets()
    showNewSheetModal.value = false
  } catch (error) {
    toast('Error al crear la hoja o sus gastos recurrentes', {
      autoClose: 2000,
      type: 'error',
    })
    console.error(error)
  }
}

const openRemoveConfirmation = (sheetId: string) => {
  selectedSheetId.value = sheetId
  showModalConfirmation.value = true
}

const openDownloadConfirmation = (sheetId: string) => {
  selectedSheetId.value = sheetId
  showModalDownloadConfirmation.value = true
}

const removeSheet = async () => {
  await SheetAPI.removeSheet(selectedSheetId.value)
  await userStore.getUserSheets()
  showModalConfirmation.value = false
  selectedSheetId.value = ''
}

const downloadSheets = async (sheetIds: string[]) => {
  const userId = userStore.user?._id
  if (!userId) {
    toast('No se pudo identificar al usuario.', {
      autoClose: 2000,
      type: 'error',
    })
    return
  }

  const uniqueSheetIds = [...new Set(sheetIds)]
  if (!uniqueSheetIds.length) {
    toast('Selecciona al menos una hoja para descargar.', {
      autoClose: 2000,
      type: 'info',
    })
    return
  }

  downloadingSheets.value = true

  try {
    const { data } = await UserAPI.downloadUserSheets(userId, uniqueSheetIds)
    const isSinglePdf = data.type === 'application/pdf'
    const selectedSheet = userStore.userSheets.find((sheet) => sheet._id === uniqueSheetIds[0])
    const downloadUrl = URL.createObjectURL(data)
    const link = document.createElement('a')
    link.href = downloadUrl
    link.download = isSinglePdf
      ? `Hoja-de-gastos-${selectedSheet?.name ?? uniqueSheetIds[0]}.pdf`
      : `Hojas-de-gastos-${new Date().toISOString().slice(0, 10)}.zip`
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
    toast(
      isSinglePdf
        ? 'Hoja descargada en formato PDF.'
        : `${uniqueSheetIds.length} hojas descargadas en un ZIP.`,
      {
      autoClose: 2000,
      type: 'success',
      },
    )
    multiSelectDownloadMode.value = false
    showModalDownloadConfirmation.value = false
    selectedSheetId.value = ''
  } catch (error) {
    toast('Error al descargar las hojas seleccionadas.', {
      autoClose: 2000,
      type: 'error',
    })
    console.error(error)
  } finally {
    downloadingSheets.value = false
  }
}

const confirmDownload = () =>
  downloadSheets(
    multiSelectDownloadMode.value ? selectedSheetIds.value : [selectedSheetId.value],
  )

const openSelectedDownloadConfirmation = () => {
  showModalDownloadConfirmation.value = true
}

const getSubtitle = computed(() => {
  if (multiSelectDownloadMode.value) {
    return 'Selecciona las hojas que deseas descargar'
  } else {
    return 'Selecciona una hoja'
  }
})

const allSheetsSelected = computed(
  () =>
    userStore.userSheets.length > 0 &&
    userStore.userSheets.every((sheet) => selectedSheetIds.value.includes(sheet._id)),
)

const someSheetsSelected = computed(
  () => selectedSheetIds.value.length > 0 && !allSheetsSelected.value,
)

const toggleSheetSelection = (sheetId: string) => {
  selectedSheetIds.value = selectedSheetIds.value.includes(sheetId)
    ? selectedSheetIds.value.filter((selectedId) => selectedId !== sheetId)
    : [...selectedSheetIds.value, sheetId]
}

const toggleAllSheets = () => {
  selectedSheetIds.value = allSheetsSelected.value
    ? []
    : userStore.userSheets.map((sheet) => sheet._id)
}
</script>

<template>
  <div class="flex flex-col items-center p-4">
    <div class="relative flex w-full items-center justify-center">
      <div v-if="multiSelectDownloadMode" class="absolute left-0 top-0 flex flex-col items-start gap-2">
        <label
          class="flex cursor-pointer items-center gap-2 rounded-lg border border-[#D8CDE2] bg-white px-2 py-2 text-xs font-semibold text-[#403749] transition-colors hover:bg-[#F7F4FA] sm:gap-3 sm:px-3 sm:text-sm"
        >
          <input
            type="checkbox"
            class="h-5 w-5 shrink-0 cursor-pointer rounded-md accent-[#9B83B5]"
            :checked="allSheetsSelected"
            :indeterminate="someSheetsSelected"
            aria-label="Seleccionar o desmarcar todas las hojas"
            @change="toggleAllSheets"
          />
          <span>Seleccionar todas</span>
          <span class="whitespace-nowrap border-l border-[#E6E1E9] pl-2 text-[11px] text-gray-600 sm:pl-3 sm:text-sm">
            {{ selectedSheetIds.length }} seleccionadas
          </span>
        </label>
      </div>
      <h1 class="text-4xl font-bold text-center">Hojas de gastos</h1>
    </div>
    <div v-if="userStore.userSheets.length" class="w-full mt-4">
      <div class="relative mb-4 w-full">
        <h2 class="w-full text-center text-2xl font-semibold">
          {{ getSubtitle }}
        </h2>
        <button
          v-if="multiSelectDownloadMode"
          type="button"
          :disabled="!selectedSheetIds.length"
          class="absolute left-0 top-1/2 h-10 -translate-y-1/2 rounded-lg bg-[#9B83B5] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#826B9A] cursor-pointer disabled:cursor-not-allowed disabled:bg-[#D8D5DC] disabled:text-[#77727C] disabled:opacity-100 disabled:hover:bg-[#D8D5DC]"
          @click="openSelectedDownloadConfirmation"
        >
          Descargar
        </button>
      </div>
      <div
        class="grid w-full gap-4"
        :class="'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 mt-10'"
      >
        <SheetCard
          :sheets="userStore.userSheets"
          :multiSelectDownloadMode="multiSelectDownloadMode"
          :selectedSheetIds="selectedSheetIds"
          @removeSheet="openRemoveConfirmation"
          @downloadSheet="openDownloadConfirmation"
          @toggle-sheet-selection="toggleSheetSelection"
        />
      </div>
    </div>
    <VueSpinnerDots v-else-if="userStore.loading" class="mt-10" />
    <h2 v-else class="text-2xl font-semibold mb-4 text-center mt-4">
      Aún no tienes ninguna hoja de gasto
    </h2>
  </div>
  <AddButton @onClick="showNewSheetModal = true" />
  <DownloadButton @onClick="multiSelectDownloadMode = !multiSelectDownloadMode" />
  <NewSheetModal
    :showModal="showNewSheetModal"
    @createSheet="createSheet"
    @cancel="showNewSheetModal = false"
  />
  <ConfirmationModal
    :showModal="showModalConfirmation"
    title="Eliminar hoja de gastos"
    message="¿Estás seguro de que quieres eliminar esta hoja?"
    okButtonText="Eliminar"
    @confirm="removeSheet"
    @cancel="showModalConfirmation = false"
  />
  <ConfirmationModal
    :showModal="showModalDownloadConfirmation"
    :title="multiSelectDownloadMode ? 'Descargar hojas de gastos' : 'Descargar hoja de gastos'"
    :message="multiSelectDownloadMode
      ? `¿Estás seguro de que quieres descargar las ${selectedSheetIds.length} hojas seleccionadas?`
      : '¿Estás seguro de que quieres descargar esta hoja?'"
    :okButtonText="downloadingSheets ? 'Descargando...' : 'Descargar'"
    :confirmDisabled="downloadingSheets"
    @confirm="confirmDownload"
    @cancel="showModalDownloadConfirmation = false"
  />
</template>

<style scoped></style>
