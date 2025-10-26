
import AsyncStorage from '@react-native-async-storage/async-storage'; // <-- LÍNEA CORREGIDA

const FAVORITES_KEY = '@pokedex_favorites';

// Obtenemos todos los favoritos
export const getFavorites = async () => {
  try {
    const favoritesJson = await AsyncStorage.getItem(FAVORITES_KEY);
    return favoritesJson ? JSON.parse(favoritesJson) : [];
  } catch (e) {
    console.error("Error reading favorites", e);
    return [];
  }
};

// Añadimos un nuevo Pokémon a favoritos
// Guardamos el objeto COMPLETO del Pokémon para el modo offline
export const addFavorite = async (pokemon) => {
  try {
    const favorites = await getFavorites();
    // Evitamos añadir duplicados
    if (!favorites.some(fav => fav.id === pokemon.id)) {
      const newFavorites = [...favorites, pokemon];
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
    }
  } catch (e) {
    console.error("Error saving favorite", e);
  }
};

// Eliminamos un Pokémon de favoritos por su ID
export const removeFavorite = async (pokemonId) => {
  try {
    const favorites = await getFavorites();
    const newFavorites = favorites.filter(fav => fav.id !== pokemonId);
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
  } catch (e) {
    console.error("Error removing favorite", e);
  }
};

// Verificamos si un Pokémon ya es favorito por su ID
export const isFavorite = async (pokemonId) => {
  try {
    const favorites = await getFavorites();
    return favorites.some(fav => fav.id === pokemonId);
  } catch (e) {
    console.error("Error checking favorite status", e);
    return false;
  }
};

