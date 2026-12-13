<script setup lang="ts">
import { APP_NAME } from '@/constants/app.constants';

// La session est restaurée par le middleware global `auth.global.ts`.
useHead({
  titleTemplate: (title?: string) => (title ? `${title} · ${APP_NAME}` : APP_NAME),
  htmlAttrs: { lang: 'fr' },
});
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
