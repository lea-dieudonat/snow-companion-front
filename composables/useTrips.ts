import type { Station, StationFilters } from '@/types/station.types';
import { getDailyPassPrice } from '@/utils/station.utils';
import { getApiErrorMessage } from '@/utils/api-error';

export const useTrips = () => {
    const router = useRouter();
    const toast = useToast();
    const { getAllStations } = useStations();
    const favorites = useFavoritesStore();
    const tripsStore = useTripsStore();
    // storeToRefs : garder la réactivité (favorites.loading seul serait une copie figée).
    const { stations: favoriteStations, ids: favoriteIds, loading: loadingFavorites } = storeToRefs(favorites);

    // --- Chargement initial ---
    const favoritesError = ref<string | null>(null);
    const tripsError = ref<string | null>(null);

    const loadFavorites = async () => {
        favoritesError.value = null;
        try {
            await favorites.load();
        } catch (e: unknown) {
            favoritesError.value = getApiErrorMessage(e);
        }
    };

    const loadTrips = async () => {
        tripsError.value = null;
        try {
            await tripsStore.load();
        } catch (e: unknown) {
            tripsError.value = getApiErrorMessage(e);
        }
    };

    const handleToggleFavorite = async (stationId: string) => {
        try {
            await favorites.toggle(stationId);
        } catch (e: unknown) {
            toast.add({ title: 'Favori non modifié', description: getApiErrorMessage(e), color: 'error' });
        }
    };

    // --- Recherche ---
    const hasSearched = ref(false);
    const searchResults = ref<Station[]>([]);
    const loadingSearch = ref(false);
    const searchError = ref('');

    const handleSearch = async (query: string, filters: StationFilters) => {
        if (!query && !Object.values(filters).some(v => v)) {
            hasSearched.value = false;
            searchResults.value = [];
            return;
        }

        try {
            loadingSearch.value = true;
            searchError.value = '';
            hasSearched.value = true;

            const apiFilters: Record<string, unknown> = {};
            if (query) apiFilters.search = query;
            if (filters.maxLodgingPrice) apiFilters.maxPrice = filters.maxLodgingPrice;

            let results = await getAllStations(apiFilters as Parameters<typeof getAllStations>[0]);

            if (filters.maxLiftPassPrice) {
                results = results.filter(s => {
                    const passPrice = getDailyPassPrice(s.passes);
                    return typeof passPrice === 'number' && passPrice <= filters.maxLiftPassPrice;
                });
            }

            searchResults.value = results;
        } catch (e: unknown) {
            searchError.value = getApiErrorMessage(e);
        } finally {
            loadingSearch.value = false;
        }
    };

    // --- Comparaison ---
    const compareStations = ref<Station[]>([]);

    const handleSelectStation = (station: Station) => {
        router.push(`/stations/${station.id}`);
    };

    const handleCompareStation = (station: Station) => {
        const index = compareStations.value.findIndex(s => s.id === station.id);
        if (index > -1) {
            compareStations.value.splice(index, 1);
        } else if (compareStations.value.length < 3) {
            compareStations.value.push(station);
        } else {
            toast.add({
                title: 'Comparaison limitée',
                description: 'Tu peux comparer maximum 3 stations à la fois.',
                color: 'warning',
            });
        }
    };

    return {
        // --- Favoris (depuis le store) ---
        favoriteStations,
        favoriteIds,
        loadingFavorites,
        favoritesError,
        loadFavorites,
        handleToggleFavorite,

        // --- Voyages ---
        tripsError,
        loadTrips,

        // --- Recherche ---
        hasSearched,
        searchResults,
        loadingSearch,
        searchError,
        handleSearch,

        // --- Prochain voyage (depuis le store trips) ---
        tripsStore,

        // --- Comparaison ---
        compareStations,
        handleCompareStation,
        handleSelectStation,
    };
};