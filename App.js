import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  View,
} from "react-native";
import axios from "axios";

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);

  const backendURL = "http://localhost:5000"; // replace with your PC IP if testing on device

  // Fetch weather
  const fetchWeather = async () => {
    if (!city) return;
    try {
      const response = await axios.get(`${backendURL}/weather/${city}`);
      setWeather(response.data);
      setCity("");
      fetchHistory();
    } catch (error) {
      alert("City not found");
    }
  };

  // Fetch search history
  const fetchHistory = async () => {
    const response = await axios.get(`${backendURL}/history`);
    setHistory(response.data);
  };

  // Fetch favorite cities
  const fetchFavorites = async () => {
    const response = await axios.get(`${backendURL}/favorites/list`);
    setFavorites(response.data);
  };

  // Add to favorites
  const addFavorite = async () => {
    if (!weather) return;
    try {
      await axios.post(`${backendURL}/favorites`, { name: weather.name });
      fetchFavorites();
    } catch (error) {
      alert(error.response.data.message || "Already favorite");
    }
  };

  // Remove from favorites
  const removeFavorite = async (name) => {
    await axios.delete(`${backendURL}/favorites/${name}`);
    fetchFavorites();
  };

  useEffect(() => {
    fetchHistory();
    fetchFavorites();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Weather App</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter city"
        value={city}
        onChangeText={setCity}
      />

      <TouchableOpacity style={styles.button} onPress={fetchWeather}>
        <Text style={styles.buttonText}>Get Weather</Text>
      </TouchableOpacity>

      {weather && (
        <View style={styles.weatherBox}>
          <Text style={styles.weatherText}>{weather.name}</Text>
          <Text style={styles.weatherText}>{weather.temperature} °C</Text>
          <Text style={styles.weatherText}>{weather.description}</Text>
          <TouchableOpacity style={styles.favButton} onPress={addFavorite}>
            <Text style={styles.buttonText}>Add to Favorites</Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.subtitle}>Search History</Text>
      <FlatList
        data={history}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <Text style={styles.historyItem}>
            {item.name} - {item.temperature} °C - {item.description}
          </Text>
        )}
      />

      <Text style={styles.subtitle}>Favorites</Text>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={styles.favItem}>
            <Text style={styles.historyItem}>{item.name}</Text>
            <TouchableOpacity onPress={() => removeFavorite(item.name)}>
              <Text style={styles.removeText}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f2f2f2" },
  title: { fontSize: 32, fontWeight: "bold", textAlign: "center", marginBottom: 20 },
  input: { borderWidth: 1, borderColor: "#ccc", padding: 10, marginBottom: 10, borderRadius: 5 },
  button: { backgroundColor: "#007bff", padding: 10, borderRadius: 5, alignItems: "center" },
  favButton: { backgroundColor: "#28a745", padding: 5, borderRadius: 5, marginTop: 10, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "bold" },
  weatherBox: { marginTop: 20, alignItems: "center" },
  weatherText: { fontSize: 20, marginVertical: 2 },
  subtitle: { fontSize: 24, marginTop: 30, marginBottom: 10 },
  historyItem: { fontSize: 16, marginVertical: 2 },
  favItem: { flexDirection: "row", justifyContent: "space-between", marginVertical: 2, alignItems: "center" },
  removeText: { color: "red", fontWeight: "bold" },
});