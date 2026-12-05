<script lang="ts" setup>
import DownloadIcon from '../icons/DownloadIcon.vue'

defineEmits(['onClick'])
</script>

<template>
  <button
    class="btn fixed bottom-18 right-7 w-8 h-8 bg-[#9B83B5] hover:bg-[#826B9A] rounded-full flex items-center justify-center transition-colors cursor-pointer border-0"
    @click="$emit('onClick')"
  >
    <DownloadIcon width="23px" height="23px" />
  </button>
</template>

<style scoped></style>
