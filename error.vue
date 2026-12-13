<script setup lang="ts">
import type { NuxtError } from '#app';
import { APP_NAME } from '@/constants/app.constants';

const props = defineProps<{ error: NuxtError }>();

const isNotFound = computed(() => props.error.statusCode === 404);

const title = computed(() => (isNotFound.value ? 'Page introuvable' : 'Une erreur est survenue'));
const description = computed(() =>
  isNotFound.value
    ? "Cette page n'existe pas ou a été déplacée."
    : 'Le service rencontre un problème. Réessaie dans quelques instants.',
);

// error.vue est rendu hors de app.vue : le titleTemplate ne s'applique pas, on le refait ici.
useHead({ title: computed(() => `${title.value} · ${APP_NAME}`), htmlAttrs: { lang: 'fr' } });

const goHome = () => clearError({ redirect: '/' });
const retry = () => reloadNuxtApp();
</script>

<template>
  <UApp>
    <main class="min-h-screen flex items-center justify-center bg-linear-to-br from-ice-400 to-ice-600 p-4">
      <UCard class="w-full max-w-md text-center">
        <div class="space-y-4">
          <UIcon
            :name="isNotFound ? 'i-lucide-map-pin-off' : 'i-lucide-triangle-alert'"
            class="text-5xl text-ice-500 mx-auto"
            aria-hidden="true"
          />
          <p class="text-sm font-semibold text-mountain-500">Erreur {{ error.statusCode }}</p>
          <h1 class="heading-page">{{ title }}</h1>
          <p class="text-mountain-600 dark:text-mountain-300">{{ description }}</p>

          <div class="flex flex-col sm:flex-row gap-2 justify-center pt-2">
            <UButton color="primary" icon="i-lucide-home" @click="goHome">
              Retour à l'accueil
            </UButton>
            <UButton v-if="!isNotFound" color="neutral" variant="outline" icon="i-lucide-rotate-ccw" @click="retry">
              Réessayer
            </UButton>
          </div>

          <p class="text-xs text-mountain-400 pt-2">{{ APP_NAME }}</p>
        </div>
      </UCard>
    </main>
  </UApp>
</template>
