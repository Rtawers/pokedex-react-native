
import { FontAwesome } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

const OfflineMessage = () => {
  return (
    <View style={styles.container}>
      <FontAwesome name="wifi" size={80} color="#ccc" />
      <Text style={styles.title}>Sin conexión a internet</Text>
      <Text style={styles.subtitle}>
        No se pueden cargar nuevos datos. Por favor, comprueba tu conexión.
      </Text>
    </View>
  );
};

/*------------------------------------------*/

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 20,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: 'gray',
    marginTop: 10,
    textAlign: 'center',
  },
});

export default OfflineMessage;