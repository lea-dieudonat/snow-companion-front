<script setup lang="ts">
withDefaults(defineProps<{
    title?: string;
    description?: string;
    retryLabel?: string;
}>(), {
    title: 'Chargement impossible',
    description: undefined,
    retryLabel: 'Réessayer',
});

const emit = defineEmits<{ retry: [] }>();
const attrs = useAttrs();
// Le bouton « Réessayer » n'apparaît que si le parent écoute `@retry`.
const canRetry = computed(() => typeof attrs.onRetry === 'function' || Array.isArray(attrs.onRetry));
</script>

<template>
    <UAlert
        color="error"
        variant="soft"
        icon="i-lucide-alert-circle"
        role="alert"
        :title="title"
        :description="description"
        :actions="canRetry
            ? [{ label: retryLabel, color: 'error', variant: 'outline', icon: 'i-lucide-rotate-ccw', onClick: () => emit('retry') }]
            : undefined"
    />
</template>
