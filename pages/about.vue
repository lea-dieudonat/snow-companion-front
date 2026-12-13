<script setup lang="ts">
definePageMeta({ layout: 'default' });
useHead({ title: 'À propos' });
</script>

<template>
  <div class="page-container-sm">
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
  </div>
</template>