<script setup lang="ts">
// Page publique : avec la navigation pour un utilisateur connecté, sans pour un visiteur
// (la navigation et le planner appellent l'API, qui exige un token).
definePageMeta({ layout: false });
useHead({ title: 'À propos' });

const userStore = useUserStore();
</script>

<template>
  <NuxtLayout :name="userStore.isAuthenticated ? 'default' : false">
  <div class="page-container-sm" :class="{ 'py-8': !userStore.isAuthenticated }">
    <AppPageHeader title="À propos" icon="i-lucide-info" />

    <UCard>
      <template #header>
        <h3 class="text-3xl font-bold text-center flex items-center justify-center gap-2">
          <UIcon name="i-lucide-mountain-snow" class="text-ice-600" />
          Snow Companion
        </h3>
      </template>

      <div class="space-y-6">
        <p class="text-mountain-700 text-lg leading-relaxed text-center">
          Ton compagnon ultime pour tracker tes sessions de snowboard et ski,
          et planifier tes prochaines aventures en montagne ! ⛰️
        </p>

        <USeparator />

        <div class="text-center">
          <UBadge color="primary" variant="soft" size="lg">
            <UIcon name="i-lucide-tag" class="mr-1" />
            Version 1.0.0-beta
          </UBadge>
        </div>

        <USeparator />

        <p class="text-sm text-mountain-700/70 text-center flex items-center justify-center gap-2">
          <UIcon name="i-lucide-heart" class="text-error-500" />
          Développé avec passion pour les riders
        </p>
      </div>
    </UCard>

    <div v-if="!userStore.isAuthenticated" class="flex flex-col sm:flex-row gap-2 justify-center mt-6">
      <UButton to="/register" color="primary" icon="i-lucide-user-plus">Créer un compte</UButton>
      <UButton to="/login" color="neutral" variant="outline" icon="i-lucide-log-in">Se connecter</UButton>
    </div>
  </div>
  </NuxtLayout>
</template>