
import { FontAwesome } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { getDataFromUrl, getPokemonDetails, getPokemonSpecies } from '../src/api/pokeapi';
import { useNetworkStatus } from '../src/hooks/useNetworkStatus';
import { addFavorite, isFavorite, removeFavorite } from '../src/storage/favoritesStorage';

const PokemonDetailScreen = () => {
  const { name } = useLocalSearchParams();
  const router = useRouter();
  const isConnected = useNetworkStatus(); 

  const [pokemon, setPokemon] = useState(null);
  const [evolutionChain, setEvolutionChain] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFav, setIsFav] = useState(null);

  const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);
  const getTypeColor = (type) => typeColors[type] || '#A8A77A';

  const parseEvolutionChain = (chain) => {
    const evolutions = [];
    let current = chain;
    do {
      const speciesName = current.species.name;
      const speciesUrl = current.species.url;
      const speciesId = speciesUrl.split('/').filter(Boolean).pop();
      evolutions.push({
        name: speciesName,
        id: speciesId,
        imageUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${speciesId}.png`
      });
      current = current.evolves_to[0];
    } while (current && current.hasOwnProperty('evolves_to'));
    return evolutions;
  };

  useEffect(() => {
    const loadAllData = async () => {
      if (!name) return;

    
      if (!isConnected) {
        setError("Necesitas conexión para ver los detalles completos de un Pokémon.");
        setLoading(false);
        return; // Detiene la ejecución si no hay internet
      }

      setLoading(true);
      setPokemon(null);
      setEvolutionChain([]);
      setError(null);
      setIsFav(null);

      try {
        const [detailsResponse, speciesResponse] = await Promise.all([
          getPokemonDetails(name),
          getPokemonSpecies(name),
        ]);

        const spanishDescription = speciesResponse.data.flavor_text_entries.find(
          (entry) => entry.language.name === 'es'
        );
        const englishDescription = speciesResponse.data.flavor_text_entries.find(
          (entry) => entry.language.name === 'en'
        );
        const descriptionText = spanishDescription
          ? spanishDescription.flavor_text
          : englishDescription
          ? englishDescription.flavor_text
          : 'No hay descripción disponible.';

        const fullPokemonData = {
          id: detailsResponse.data.id,
          name: detailsResponse.data.name,
          imageUrl: detailsResponse.data.sprites.other['official-artwork'].front_default,
          types: detailsResponse.data.types.map((t) => t.type.name),
          height: detailsResponse.data.height / 10,
          weight: detailsResponse.data.weight / 10,
          description: descriptionText.replace(/\s+/g, ' '),
        };

        setPokemon(fullPokemonData);
        const isCurrentlyFavorite = await isFavorite(fullPokemonData.id);
        setIsFav(isCurrentlyFavorite);

        const evolutionUrl = speciesResponse.data.evolution_chain.url;
        const evolutionResponse = await getDataFromUrl(evolutionUrl);
        const parsedChain = parseEvolutionChain(evolutionResponse.data.chain);
        setEvolutionChain(parsedChain);
      } catch (err) {
        setError('No se pudieron cargar los datos del Pokémon.');
      } finally {
        setLoading(false);
      }
    };

    loadAllData();
  }, [name, isConnected]); 

  const handleToggleFavorite = async () => {
    if (!pokemon) return;
    if (isFav) {
      await removeFavorite(pokemon.id);
      setIsFav(false);
    } else {
      await addFavorite(pokemon);
      setIsFav(true);
    }
  };

  const handleEvolutionPress = (pokemonName) => {
    if (pokemonName.toLowerCase() !== name.toLowerCase()) {
      router.push({ pathname: '/PokemonDetailScreen', params: { name: pokemonName } });
    }
  };

  if (loading)
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );

  if (error)
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );

  if (!pokemon) return null;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        {isFav !== null && (
          <TouchableOpacity onPress={handleToggleFavorite} style={styles.favoriteButton}>
            <FontAwesome
              name={isFav ? 'star' : 'star-o'}
              size={32}
              color={isFav ? '#FFD700' : 'gray'}
            />
          </TouchableOpacity>
        )}

        <Image source={{ uri: pokemon.imageUrl }} style={styles.image} />
        <Text style={styles.name}>{capitalize(pokemon.name)}</Text>
        <Text style={styles.id}>#{String(pokemon.id).padStart(3, '0')}</Text>

        <View style={styles.typesContainer}>
          {pokemon.types.map((type) => (
            <View key={type} style={[styles.typeBadge, { backgroundColor: getTypeColor(type) }]}>
              <Text style={styles.typeText}>{capitalize(type)}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.detailsSection}>
        <Text style={styles.description}>{pokemon.description}</Text>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Altura</Text>
            <Text style={styles.statValue}>{pokemon.height} m</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Peso</Text>
            <Text style={styles.statValue}>{pokemon.weight} kg</Text>
          </View>
        </View>
      </View>

      {evolutionChain.length > 1 && (
        <View style={styles.evolutionSection}>
          <Text style={styles.sectionTitle}>Evoluciones</Text>
          <View style={styles.evolutionContainer}>
            {evolutionChain.map((evo, index) => (
              <React.Fragment key={evo.id}>
                <TouchableOpacity onPress={() => handleEvolutionPress(evo.name)}>
                  <View style={styles.evolutionCard}>
                    <Image source={{ uri: evo.imageUrl }} style={styles.evolutionImage} />
                    <Text style={styles.evolutionName}>{capitalize(evo.name)}</Text>
                  </View>
                </TouchableOpacity>
                {index < evolutionChain.length - 1 && (
                  <Text style={styles.evolutionArrow}>→</Text>
                )}
              </React.Fragment>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
};


/*----------------------------------------------------------------*/

const typeColors = {
  normal: '#A8A77A',
  grass: '#7AC74C',
  fire: '#EE8130',
  water: '#6390F0',
  bug: '#A6B91A',
  poison: '#A33EA1',
  electric: '#F7D02C',
  ground: '#E2BF65',
  fairy: '#D685AD',
  fighting: '#C22E28',
  psychic: '#F95587',
  rock: '#B6A136',
  ghost: '#735797',
  ice: '#96D9D6',
  dragon: '#6F35FC',
  steel: '#B7B7CE',
  dark: '#705746',
  flying: '#A98FF3',
};

/*---------------------------------------------*/


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { fontSize: 18, color: 'red' },
  header: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  favoriteButton: { position: 'absolute', top: 15, right: 15, zIndex: 1 },
  image: { width: 200, height: 200 },
  name: { fontSize: 32, fontWeight: 'bold', marginTop: 10 },
  id: { fontSize: 18, color: 'gray', marginTop: 4 },
  typesContainer: { flexDirection: 'row', marginTop: 10 },
  typeBadge: {
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
    marginHorizontal: 5,
  },
  typeText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  detailsSection: { padding: 20 },
  description: { fontSize: 16, lineHeight: 24, textAlign: 'center' },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
  },
  statItem: { alignItems: 'center' },
  statLabel: { fontSize: 14, color: 'gray' },
  statValue: { fontSize: 18, fontWeight: 'bold', marginTop: 5 },
  evolutionSection: { paddingHorizontal: 20, paddingBottom: 20 },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  evolutionContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  evolutionCard: { alignItems: 'center', margin: 5 },
  evolutionImage: { width: 80, height: 80 },
  evolutionName: { fontSize: 14, marginTop: 5 },
  evolutionArrow: { fontSize: 24, color: 'gray', marginHorizontal: 10 },
});

export default PokemonDetailScreen;
