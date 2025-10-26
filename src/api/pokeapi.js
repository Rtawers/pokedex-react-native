
import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'https://pokeapi.co/api/v2',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getRegions = () => {
  return apiClient.get('/region');
};

export const getRegionDetails = (regionName) => {
  return apiClient.get(`/region/${regionName.toLowerCase()}`);
};

export const getPokemonsByPokedex = (pokedexName) => {
  return apiClient.get(`/pokedex/${pokedexName.toLowerCase()}`);
};

export const getPokemonDetails = (pokemonName) => {
  return apiClient.get(`/pokemon/${pokemonName.toLowerCase()}`);
};

export const getPokemonSpecies = (pokemonName) => {
  return apiClient.get(`/pokemon-species/${pokemonName.toLowerCase()}`);
};

export const getDataFromUrl = (url) => {
  return axios.get(url);
};