<script lang="ts" setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import { useUserStore } from '@/stores/user.store'
import { useExpenseStore } from '@/stores/expense.store'

import { formatCurrency, formatDate } from '@/helpers'

import AddButton from '@/modules/common/components/AddButton.vue'
import NewExpenseModal from '../components/NewExpenseModal.vue'
import ConfirmationModal from '@/modules/common/components/ConfirmationModal.vue'
import TrashIcon from '@/modules/common/icons/TrashIcon.vue'
import EditIcon from '@/modules/common/icons/EditIcon.vue'
import SortIcon from '@/modules/common/icons/SortIcon.vue'

import type { Expense } from '@/modules/common/interfaces/expense.interface'

const userStore = useUserStore()
const expenseStore = useExpenseStore()
const route = useRoute()
const sheetId = route.params.id as string
const columnPreferences = ref({
  hideDate: false,
  hideDescription: false,
  hideCategory: false,
  hidePayer: false,
  hideAmount: false,
  hideActions: false,
})

onMounted(async () => {
  try {
    Object.assign(
      columnPreferences.value,
      JSON.parse(localStorage.getItem('settings.columnPreferences') ?? '{}'),
    )
  } catch {}

  userStore.setActiveSheetId(sheetId)
  await expenseStore.getUserCashExpenses()

  window.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
})

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === '+') {
    showNewExpenseModal.value = true
  }
}

const showModalConfirmation = ref(false)
const selectedExpenseId = ref('')
const showNewExpenseModal = ref(false)

const createCashExpense = async (newExpense: Expense) => {
  newExpense.sheetId = userStore.activeSheetId
  newExpense.type = 'cash'
  await expenseStore.createExpense(newExpense)
  await expenseStore.getUserCashExpenses()
  showNewExpenseModal.value = false
}

const deleteCashExpense = async () => {
  await expenseStore.deleteExpense(selectedExpenseId.value)
  await expenseStore.getUserCashExpenses()
  showModalConfirmation.value = false
  selectedExpenseId.value = ''
}

const openRemoveConfirmation = (expenseId: string) => {
  selectedExpenseId.value = expenseId
  showModalConfirmation.value = true
}
</script>

<template>
  <div class="flex flex-col w-full">
    <h1 class="text-3xl font-bold mx-3 my-8">Gastos efectivo</h1>
    <main
      v-if="expenseStore.cashExpenses.length"
      class="max-h-[75vh]"
      :class="!columnPreferences.hideAmount && (!columnPreferences.hideCategory || !columnPreferences.hidePayer) ? 'flex justify-between' : 'block'"
    >
      <div
        class="overflow-x-auto overflow-y-auto"
        :class="!columnPreferences.hideAmount && (!columnPreferences.hideCategory || !columnPreferences.hidePayer) ? 'mr-3 w-3/4' : 'w-full'"
      >
        <table class="table">
          <!-- head -->
          <thead class="bg-[#9B83B5] sticky top-0 z-10">
            <tr>
              <th v-if="!columnPreferences.hideDate">
                <span class="flex gap-2"
                  >Fecha<SortIcon
                    class="cursor-pointer"
                    @click="expenseStore.sortExpenses('cashExpenses', 'date')"
                /></span>
              </th>
              <th v-if="!columnPreferences.hideDescription">
                <span class="flex gap-2"
                  >Concepto<SortIcon
                    class="cursor-pointer"
                    @click="expenseStore.sortExpenses('cashExpenses', 'description')"
                /></span>
              </th>
              <th v-if="!columnPreferences.hideCategory">
                <span class="flex gap-2"
                  >Categoría<SortIcon
                    class="cursor-pointer"
                    @click="expenseStore.sortExpenses('cashExpenses', 'category')"
                /></span>
              </th>
              <th v-if="!columnPreferences.hidePayer">
                <span class="flex gap-2"
                  >Pagador<SortIcon
                    class="cursor-pointer"
                    @click="expenseStore.sortExpenses('cashExpenses', 'payer')"
                /></span>
              </th>
              <th v-if="!columnPreferences.hideAmount">
                <span class="flex gap-2"
                  >Importe<SortIcon
                    class="cursor-pointer"
                    @click="expenseStore.sortExpenses('cashExpenses', 'amount')"
                /></span>
              </th>
              <th v-if="!columnPreferences.hideActions">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <!-- row 1 -->
            <tr v-for="expense in expenseStore.cashExpenses" :key="expense._id" class="hover:bg-base-300">
              <td v-if="!columnPreferences.hideDate">{{ formatDate(expense.date) }}</td>
              <td v-if="!columnPreferences.hideDescription">{{ expense.description }}</td>
              <td v-if="!columnPreferences.hideCategory">{{ expense.category?.name }}</td>
              <td v-if="!columnPreferences.hidePayer">{{ expense.payer?.name }}</td>
              <td v-if="!columnPreferences.hideAmount">{{ formatCurrency(expense.amount) }}</td>
              <td v-if="!columnPreferences.hideActions" class="flex">
                <!-- <button
                  @click=""
                  class="rounded-full hover:bg-gray-300 transition-colors p-1 cursor-pointer"
                >
                  <EditIcon height="30px" width="30px" color="#000000" />
                </button> -->
                <button
                  @click="openRemoveConfirmation(expense._id)"
                  class="rounded-full hover:bg-gray-300 transition-colors p-1 cursor-pointer"
                >
                  <TrashIcon height="30px" width="30px" color="#000000" />
                </button>
              </td>
            </tr>
          </tbody>
          <tfoot class="bg-[#9B83B5] sticky bottom-0 z-10">
            <tr class="font-bold">
              <td v-if="!columnPreferences.hideDate">Total:</td>
              <td v-if="!columnPreferences.hideDescription"></td>
              <td v-if="!columnPreferences.hideCategory"></td>
              <td v-if="!columnPreferences.hidePayer"></td>
              <td v-if="!columnPreferences.hideAmount">{{ formatCurrency(expenseStore.totalCashExpenses) }}</td>
              <td v-if="!columnPreferences.hideActions"></td>
            </tr>
          </tfoot>
        </table>
      </div>
      <aside
        v-if="!columnPreferences.hideAmount && (!columnPreferences.hideCategory || !columnPreferences.hidePayer)"
        class="w-1/4 overflow-x-auto overflow-y-auto"
      >
        <table class="table">
          <tbody>
            <template v-if="!columnPreferences.hideCategory">
            <tr v-for="category in expenseStore.uniqueCashCategories" :key="category._id" class="hover:bg-base-300">
              <td>
                Total efectivo pagado <span class="font-semibold">{{ category.name }}:</span>
              </td>
              <td>
                {{
                  formatCurrency(
                    expenseStore.cashExpenses
                      .filter((expense) => expense.category?._id === category._id)
                      .map((expense) => expense.amount)
                      .reduce((acc, amount) => acc + amount, 0),
                  )
                }}
              </td>
            </tr>
            </template>
            <template v-if="!columnPreferences.hidePayer">
            <tr v-for="payer in expenseStore.uniqueCashPayers" :key="payer._id" class="bg-base-300 hover:bg-base-200">
              <td>
                Total efectivo pagado <span class="font-semibold">{{ payer.name }}:</span>
              </td>
              <td>
                {{
                  formatCurrency(
                    expenseStore.cashExpenses
                      .filter((expense) => expense.payer?._id === payer._id)
                      .map((expense) => expense.amount)
                      .reduce((acc, amount) => acc + amount, 0),
                  )
                }}
              </td>
            </tr>
            </template>
          </tbody>
        </table>
      </aside>
    </main>
    <div v-else-if="expenseStore.loading" class="flex justify-center my-10">
      <VueSpinnerDots class="mt-10" size="50" />
    </div>
    <h2 v-else class="text-2xl font-semibold mb-4 text-center mt-4">
      Aún no tienes ningún gasto efectivo
    </h2>
    <AddButton @onClick="showNewExpenseModal = true" />
    <NewExpenseModal
      :showModal="showNewExpenseModal"
      :payers="userStore.userPayers"
      :categories="userStore.userCategories"
      :templates="userStore.userTemplates"
      @cancel="showNewExpenseModal = false"
      @confirm="createCashExpense"
    />
    <ConfirmationModal
      :showModal="showModalConfirmation"
      title="Eliminar gasto efectivo"
      message="¿Estás seguro de que quieres eliminar este gasto?"
      okButtonText="Eliminar"
      @confirm="deleteCashExpense"
      @cancel="showModalConfirmation = false"
    />
  </div>
</template>
