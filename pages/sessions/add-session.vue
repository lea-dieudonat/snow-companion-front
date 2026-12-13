<script setup lang="ts">
definePageMeta({ layout: 'default' });
useHead({ title: 'Nouvelle session' });

const route = useRoute();
// Onboarding (après inscription) : étape 2/2, première session.
const isOnboarding = computed(() => route.query.onboarding === '1');

const handleSessionCreated = () => navigateTo(isOnboarding.value ? '/' : '/tracking');
</script>

<template>
  <div class="page-container-narrow">
    <AppPageHeader title="Nouvelle Session" description="Log ton ride du jour !" icon="i-lucide-plus-circle" />

    <UAlert
      v-if="isOnboarding"
      color="primary"
      variant="soft"
      icon="i-lucide-flag"
      class="mb-6"
      title="Étape 2 sur 2 : ta première session"
      description="Note ta dernière sortie (même ancienne) pour démarrer ton journal. Tu pourras compléter plus tard."
      :actions="[{ label: 'Plus tard', color: 'neutral', variant: 'ghost', to: '/' }]"
    />

    <SessionsForm @session-created="handleSessionCreated" />
  </div>
</template>
