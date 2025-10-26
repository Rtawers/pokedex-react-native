    import { Stack } from 'expo-router';

    export default function RootLayout() {
      return (
        <Stack>
          <Stack.Screen 
            name="index" 
            options={{ title: 'Regiones Pokémon' }} 
          />
          <Stack.Screen 
            name="PokemonListScreen" 
            options={{ title: 'Lista de Pokémon' }} 
          />
          <Stack.Screen 
            name="PokemonDetailScreen" 
            options={{ title: 'Detalle del Pokémon' }} 
          />
          <Stack.Screen 
            name="FavoritesScreen" 
            options={{ title: 'Favoritos' }} 
          />
        </Stack>
      );
    }