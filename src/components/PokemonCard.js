
import { Image, StyleSheet, Text, View } from 'react-native';

const PokemonCard = ({ pokemon }) => {
  const getPokemonIdFromUrl = (url) => {
    if (!url) return null;
    return url.split('/').filter(Boolean).pop();
  };


  const pokemonId = pokemon.id ?? getPokemonIdFromUrl(pokemon.pokemon_species?.url);
  const imageUrl = pokemonId 
    ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemonId}.png`
    : null;
  const pokemonName = pokemon.name || pokemon.pokemon_species.name;


  
  if (!pokemonName) {
    return null;
  }

  return (
    <View style={styles.card}>
      {imageUrl && (
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          resizeMode="contain"
        />
      )}
      <Text style={styles.name}>
        {pokemonName.charAt(0).toUpperCase() + pokemonName.slice(1)}
      </Text>
    </View>
  );
};

/*------------------------------------------*/

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 10,
    margin: 8,
    alignItems: 'center',
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    minWidth: 150, 
  },
  image: {
    width: 100,
    height: 100,
  },
  name: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default PokemonCard;