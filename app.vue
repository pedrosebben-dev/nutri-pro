<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <AppOverlays />
</template>

<script setup lang="ts">
const { fetchMe } = useAuth()

onMounted(() => {
  fetchMe()
})
</script>
