
import { Link, useFocusEffect } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import PokemonCard from '../src/components/PokemonCard'; // Nuestro componente inteligente
import { getFavorites } from '../src/storage/favoritesStorage';
const FavoritesScreen = () => {
  const [favorites, setFavorites] = useState([]);

  /* Usamos useFocusEffect para que la lista se actualice cada vez que volvemos a esta pantalla*/
  useFocusEffect(
    React.useCallback(() => {
      const initFavorites = async () => {
        const favs = await getFavorites();
        setFavorites(favs);
      };
      initFavorites();
    }, [])
  );

  return (
    <View style={styles.container}>
      {/* Si no hay favoritos, mostramos un mensaje amigable */}
      {favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Todavía no tienes Pokémon favoritos.</Text>
          <Text style={styles.emptySubText}>¡Añade algunos para verlos aquí!</Text>
        </View>
      ) : (
        /* Si hay favoritos, los mostramos en una cuadrícula */
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          contentContainerStyle={{ padding: 5 }} 
          renderItem={({ item }) => (
            <Link
              href={{ pathname: "/PokemonDetailScreen", params: { name: item.name } }}
              asChild
            >
              <TouchableOpacity>
                <PokemonCard pokemon={item} />
              </TouchableOpacity>
            </Link>
          )}
        />
      )}
    </View>
  );
};


/*------------------------------------------*/

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f5f5' 
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  emptySubText: {
    fontSize: 14,
    color: 'gray',
    marginTop: 10,
    textAlign: 'center',
  },
});

export default FavoritesScreen;