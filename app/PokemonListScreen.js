
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { getPokemonsByPokedex, getRegionDetails } from '../src/api/pokeapi';
import PokemonCard from '../src/components/PokemonCard';

/*  Importamos el hook y el componente de red  */
import OfflineMessage from '../src/components/OfflineMessage';
import { useNetworkStatus } from '../src/hooks/useNetworkStatus';

const PokemonListScreen = () => {
  const [pokemonList, setPokemonList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filteredPokemon, setFilteredPokemon] = useState([]);

  const { region } = useLocalSearchParams();
  const router = useRouter();

  const isConnected = useNetworkStatus(); // ✅ Detectar conexión

  /* Solo se carga datos si hay conexión */
  useEffect(() => {
    if (!region || !isConnected) return;

    const loadPokemonData = async () => {
      try {
        const regionDetailsResponse = await getRegionDetails(region);
        const pokedexes = regionDetailsResponse.data.pokedexes;

        if (!pokedexes || pokedexes.length === 0) {
          throw new Error(`No se encontró una Pokédex para la región ${region}.`);
        }

        const mainPokedexName = pokedexes[0].name;
        const pokemonResponse = await getPokemonsByPokedex(mainPokedexName);

        const allEntries = pokemonResponse.data.pokemon_entries;
        const uniqueEntries = allEntries.filter(
          (pokemon, index, self) =>
            index === self.findIndex((p) => p.pokemon_species.name === pokemon.pokemon_species.name)
        );

        setPokemonList(uniqueEntries);
        setFilteredPokemon(uniqueEntries);
      } catch (err) {
        console.error(`Error loading data for ${region}:`, err);
        setError(`No se pudieron cargar los Pokémon de ${region}.`);
      } finally {
        setLoading(false);
      }
    };

    loadPokemonData();
  }, [region, isConnected]);

  /* Filtrado en tiempo real */

  useEffect(() => {
    if (searchQuery === '') {
      setFilteredPokemon(pokemonList);
    } else {
      const filtered = pokemonList.filter((pokemon) =>
        pokemon.pokemon_species.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredPokemon(filtered);
    }
  }, [searchQuery, pokemonList]);

  const handlePokemonPress = (pokemonName) => {
    router.push({
      pathname: '/PokemonDetailScreen',
      params: { name: pokemonName },
    });
  };


  if (!isConnected) {
    return <OfflineMessage />;
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Buscar Pokémon..."
        value={searchQuery}
        onChangeText={setSearchQuery}
      />
      <FlatList
        data={filteredPokemon}
        keyExtractor={(item) => item.pokemon_species.name}
        numColumns={2}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => handlePokemonPress(item.pokemon_species.name)}>
            <PokemonCard pokemon={item} />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No se encontraron Pokémon</Text>
        }
      />
    </View>
  );
};


/*----------------------------------------------------------------*/


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { fontSize: 18, color: 'red', textAlign: 'center' },
  searchInput: {
    height: 40,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    margin: 10,
    backgroundColor: 'white',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: 'gray',
  },
});

export default PokemonListScreen;
