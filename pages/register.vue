<script setup lang="ts">
import { APP_NAME } from '@/constants/app.constants';
import { getApiErrorMessage } from '@/utils/api-error';
import { onboardingQuery } from '@/utils/auth-guard';

definePageMeta({ layout: false });
useHead({ title: 'Créer un compte' });

const userStore = useUserStore();
const route = useRoute();

const form = reactive({ name: '', email: '', password: '' });
const error = ref<string | null>(null);
const loading = ref(false);

async function handleRegister() {
  error.value = null;
  loading.value = true;
  try {
    await userStore.register(form);
    // Onboarding : profil rider, puis première session.
    await navigateTo({ path: '/profile', query: onboardingQuery(route.query.redirect) });
  } catch (e) {
    error.value = getApiErrorMessage(e, {
      conflict: 'Un compte existe déjà avec cet email.',
      client: 'Vérifie les champs : email valide et mot de passe de 8 à 72 caractères.',
    });
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-linear-to-br from-ice-400 to-ice-600 p-4">
    <UCard class="w-full max-w-sm">
      <template #header>
        <div class="text-center space-y-1">
          <UIcon name="i-lucide-mountain-snow" class="text-4xl text-ice-500" />
          <h1 class="heading-card justify-center">{{ APP_NAME }}</h1>
          <p class="text-mountain-500 text-sm">Crée ton espace rider</p>
        </div>
      </template>

      <UForm :state="form" class="space-y-4" @submit="handleRegister">
        <UFormField label="Prénom" name="name">
          <UInput v-model="form.name" placeholder="Léa" autocomplete="given-name" class="w-full" />
        </UFormField>

        <UFormField label="Email" name="email">
          <UInput v-model="form.email" type="email" placeholder="ton@email.com" autocomplete="email" class="w-full" />
        </UFormField>

        <UFormField label="Mot de passe" name="password" hint="8 caractères minimum">
          <UInput v-model="form.password" type="password" placeholder="••••••••" autocomplete="new-password"
            minlength="8" maxlength="72" class="w-full" />
        </UFormField>

        <UAlert v-if="error" color="error" variant="soft" icon="i-lucide-alert-circle" :description="error" role="alert" />

        <UButton type="submit" color="primary" block :loading="loading">
          Créer mon compte
        </UButton>
      </UForm>

      <template #footer>
        <p class="text-center text-sm text-mountain-500">
          Déjà un compte ?
          <NuxtLink :to="{ path: '/login', query: route.query }" class="text-ice-500 font-medium hover:underline">Se connecter</NuxtLink>
        </p>
      </template>
    </UCard>
  </div>
</template>
