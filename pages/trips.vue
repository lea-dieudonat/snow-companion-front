<script setup lang="ts">
import { useTrips } from '@/composables/useTrips';
definePageMeta({ layout: 'default' });
useHead({ title: 'Mes trips' });

const {
  favoriteStations,
  favoriteIds,
  loadingFavorites,
  favoritesError,
  loadFavorites,
  tripsError,
  loadTrips,
  handleToggleFavorite,
  hasSearched,
  searchResults,
  loadingSearch,
  searchError,
  handleSearch,
  compareStations,
  handleCompareStation,
  handleSelectStation
} = useTrips();
onMounted(() => { loadFavorites(); loadTrips(); });
</script>

<template>
  <div class="p-4 md:p-8">
    <!-- Header -->
    <AppPageHeader title="Mes Trips" description="Planifie et suis tes aventures en montagne" icon="i-lucide-map" />

    <div class="max-w-7xl mx-auto space-y-10">
      <!-- SECTION 1 : Stations favorites + météo                           -->
      <TripsFavoritesSection :favorite-stations="favoriteStations" :loading-favorites="loadingFavorites"
        :error="favoritesError" @toggle-favorite="handleToggleFavorite" @retry="loadFavorites" />
      <!-- SECTION 2 : Recherche de stations                                -->
      <TripsSearchSection :favorite-ids="favoriteIds" :compare-stations="compareStations" :has-searched="hasSearched"
        :search-results="searchResults" :loading-search="loadingSearch" :search-error="searchError"
        @search="handleSearch" @compare-station="handleCompareStation" @select-station="handleSelectStation"
        @toggle-favorite="handleToggleFavorite" />
      <!-- SECTION 3 : Prochain voyage               -->
      <TripsNextTripSection :load-error="tripsError" @retry="loadTrips" />
    </div>
  </div>
</template>