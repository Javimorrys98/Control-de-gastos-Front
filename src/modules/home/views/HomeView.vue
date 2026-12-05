<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from 'vue'

import { useUserStore } from '@/stores/user.store'

import SheetAPI from '@/api/SheetAPI'
import ExpenseAPI from '@/api/ExpenseAPI'
import UserAPI from '@/api/UserAPI'
import { toast } from 'vue3-toastify'

import NewSheetModal from '@/modules/home/components/NewSheetModal.vue'
import ConfirmationModal from '../../common/components/ConfirmationModal.vue'
import SheetCard from '../components/SheetCard.vue'
import AddButton from '@/modules/common/components/AddButton.vue'

const userStore = useUserStore()

const showModalConfirmation = ref(false)
const showModalDownloadConfirmation = ref(false)
const selectedSheetId = ref<string>('')

const showNewSheetModal = ref(false)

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

const downloadSheet = async () => {
  const userId = userStore.user?._id
  if (!userId) {
    toast('No se pudo identificar al usuario.', {
      autoClose: 2000,
      type: 'error',
    })
    return
  }

  const selectedSheetName = userStore.userSheets.find(
    (sheet) => sheet._id === selectedSheetId.value,
  )?.name

  try {
    const { data } = await UserAPI.downloadUserSheet(userId, selectedSheetId.value)
    const pdfUrl = URL.createObjectURL(data)
    const link = document.createElement('a')
    link.href = pdfUrl
    link.download = `Hoja-de-gastos-${selectedSheetName}-${selectedSheetId.value}.pdf`
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(pdfUrl), 1000)
    showModalDownloadConfirmation.value = false
    selectedSheetId.value = ''
  } catch (error) {
    toast('Error al descargar la hoja de gastos.', {
      autoClose: 2000,
      type: 'error',
    })
    console.error(error)
  }
}
</script>

<template>
  <div class="flex flex-col items-center p-4">
    <h1 class="text-4xl font-bold text-center">Hojas de gastos</h1>
    <div v-if="userStore.userSheets.length" class="w-full mt-4">
      <h2 class="text-2xl font-semibold mb-4 text-center">Selecciona una hoja</h2>
      <div
        class="grid w-full gap-4"
        :class="'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 mt-10'"
      >
        <SheetCard :sheets="userStore.userSheets" @removeSheet="openRemoveConfirmation" @downloadSheet="openDownloadConfirmation"/>
      </div>
    </div>
    <VueSpinnerDots v-else-if="userStore.loading" class="mt-10" />
    <h2 v-else class="text-2xl font-semibold mb-4 text-center mt-4">
      Aún no tienes ninguna hoja de gasto
    </h2>
  </div>
  <AddButton @onClick="showNewSheetModal = true" />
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
    title="Descargar hoja de gastos"
    message="¿Estás seguro de que quieres descargar esta hoja?"
    okButtonText="Descargar"
    @confirm="downloadSheet"
    @cancel="showModalDownloadConfirmation = false"
  />
</template>

<style scoped></style>
