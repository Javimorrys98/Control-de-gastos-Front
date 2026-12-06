<script lang="ts" setup>
import LogoutIcon from '@/modules/common/icons/LogoutIcon.vue'
import SettingsIcon from '@/modules/common/icons/SettingsIcon.vue'

defineEmits(['logout'])
</script>

<template>
  <div class="flex items-center justify-between bg-gray-200 h-[7vh]">
    <img class="w-45 ml-5" src="@/assets/logo.png" alt="Logo" />
    <div class="flex items-center h-full">
      <nav class="flex ml-auto items-center h-full font-semibold">
        <RouterLink
          :to="{ name: 'home' }"
          class="h-full flex items-center hover:bg-gray-300 px-2 cursor-pointer transition-colors"
          :class="{
            ' font-semibold border-b-2 border-[#826B9A] bg-gray-300': $route.name === 'home',
          }"
        >
          Hojas de gastos
        </RouterLink>
        <RouterLink
          :to="{ name: 'categories' }"
          class="h-full flex items-center hover:bg-gray-300 px-2 cursor-pointer transition-colors"
          :class="{
            ' font-semibold border-b-2 border-[#826B9A] bg-gray-300': $route.name === 'categories',
          }"
        >
          Categorías
        </RouterLink>
        <RouterLink
          :to="{ name: 'payers' }"
          class="h-full flex items-center hover:bg-gray-300 px-2 cursor-pointer transition-colors"
          :class="{
            ' font-semibold border-b-2 border-[#826B9A] bg-gray-300': $route.name === 'payers',
          }"
        >
          Pagadores
        </RouterLink>
        <RouterLink
          :to="{ name: 'templates' }"
          class="h-full flex items-center hover:bg-gray-300 px-2 cursor-pointer transition-colors"
          :class="{
            ' font-semibold border-b-2 border-[#826B9A] bg-gray-300': $route.name === 'templates',
          }"
        >
          Plantillas
        </RouterLink>
        <RouterLink
          :to="{ name: 'recurring-expenses' }"
          class="h-full flex items-center hover:bg-gray-300 px-2 cursor-pointer transition-colors"
          :class="{
            ' font-semibold border-b-2 border-[#826B9A] bg-gray-300': $route.name === 'recurring-expenses',
          }"
        >
          Gastos recurrentes
        </RouterLink>
        <RouterLink
          :to="{ name: 'settings' }"
          class="h-full flex items-center hover:bg-gray-300 w-13 cursor-pointer transition-colors justify-center"
          :class="{
            ' font-semibold border-b-2 border-[#826B9A] bg-gray-300': $route.name === 'settings',
          }"
        >
          <SettingsIcon />
        </RouterLink>
        <button
          class="cursor-pointer bg-transparent hover:bg-gray-300 transition-colors h-full w-13 flex items-center justify-center"
          @click="$emit('logout')"
        >
          <LogoutIcon />
        </button>
      </nav>
    </div>
  </div>
</template>

<style scoped></style>
