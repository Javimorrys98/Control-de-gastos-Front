import api from '@/lib/axios'

export default {
  getUserSheets(userId: string) {
    return api.get(`/users/${userId}/sheets`)
  },
  getUserCategories(userId: string) {
    return api.get(`/users/${userId}/categories`)
  },
  getUserPayers(userId: string) {
    return api.get(`/users/${userId}/payers`)
  },
  getUserTemplates(userId: string) {
    return api.get(`/users/${userId}/templates`)
  },
  getUserRecurringExpenses(userId: string) {
    return api.get(`/users/${userId}/recurring-expenses`)
  },
  getUserFixedExpenses(userId: string, sheetId: string) {
    return api.get(`/users/${userId}/${sheetId}/fixed-expenses`)
  },
  getUserVariableExpenses(userId: string, sheetId: string) {
    return api.get(`/users/${userId}/${sheetId}/variable-expenses`)
  },
  getUserCashExpenses(userId: string, sheetId: string) {
    return api.get(`/users/${userId}/${sheetId}/cash-expenses`)
  },
  getUserIncomes(userId: string, sheetId: string) {
    return api.get(`/users/${userId}/${sheetId}/incomes`)
  },
  downloadUserSheets(userId: string, sheetIds: string[]) {
    return api.post(`/users/${userId}/download`, { sheetIds }, { responseType: 'blob' })
  }
}
