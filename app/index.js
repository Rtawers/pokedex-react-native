
import { FontAwesome } from '@expo/vector-icons';
import { Link, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getRegions } from '../src/api/pokeapi';
import OfflineMessage from '../src/components/OfflineMessage';
import { useNetworkStatus } from '../src/hooks/useNetworkStatus';

const RegionsScreen = () => {
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(true);
  const isConnected = useNetworkStatus(); // Con esto deetectamos la conexión

  useEffect(() => {
    const fetchRegions = async () => {
      try {
        const response = await getRegions();

        const workingRegions = ['kanto', 'johto', 'hoenn', 'sinnoh', 'unova', 'kalos-central', 'alola', 'galar'];
        const allRegions = response.data.results;
        const validRegions = allRegions.filter(region => workingRegions.includes(region.name));

        setRegions(validRegions);
      } catch (error) {
        console.error("Error fetching regions:", error);
      } finally {
        setLoading(false);
      }
    };

    if (isConnected) { // Esto solo intenta cargar si hay conexión, si no no hace nada
      fetchRegions();
    }
  }, [isConnected]);

  // Esto muestra mensaje si no hay conexión
  if (!isConnected) {
    return <OfflineMessage />;
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Cargando regiones...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Regiones Pokémon',
          headerRight: () => (
            <Link href="/FavoritesScreen" asChild>
              <TouchableOpacity>
                <FontAwesome name="star" size={24} color="gold" style={{ marginRight: 15 }} />
              </TouchableOpacity>
            </Link>
          ),
        }}
      />

      <FlatList
        data={regions}
        keyExtractor={(item) => item.name}
        renderItem={({ item }) => (
          <Link href={{ pathname: "/PokemonListScreen", params: { region: item.name } }} asChild>
            <TouchableOpacity style={styles.card}>
              <Text style={styles.cardText}>
                {item.name.charAt(0).toUpperCase() + item.name.slice(1)}
              </Text>
            </TouchableOpacity>
          </Link>
        )}
      />
    </View>
  );
};

/*---------------------------:)--------------------------------------*/


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: 'white',
    padding: 20,
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardText: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default RegionsScreen;
