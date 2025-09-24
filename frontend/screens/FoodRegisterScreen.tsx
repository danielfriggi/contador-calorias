import React, { useState, useEffect } from 'react';
import { 
  View, TextInput, Button, FlatList, Text, Alert, Platform, TouchableOpacity, Modal, ScrollView 
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { TOKEN_KEY, BASE_URL } from '../utils/constants';

export default function FoodRegisterScreen() {
  const [text, setText] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]); // yyyy-mm-dd
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);

  interface Meal {
    id: number;
    userId: number;
    date: string;
    text: string;
    foods: {
      food_name: string;
      nf_calories: number; // kcal
      nf_protein: number; // g
      nf_total_carbohydrate: number; // g
      nf_total_fat: number; // g
      nf_saturated_fat?: number; // g
      nf_cholesterol?: number; // mg
      nf_sodium?: number; // mg
      nf_sugars?: number; // g
      nf_dietary_fiber?: number; // g
      nf_potassium?: number; // mg
      nf_p?: number; // mg
    }[];
    summary: {
      total_calories: number;
      total_protein: number;
      total_carbohydrate: number;
      total_fat: number;
      total_saturated_fat?: number;
      total_cholesterol?: number;
      total_sodium?: number;
      total_sugars?: number;
      total_dietary_fiber?: number;
      total_potassium?: number;
      total_phosphorus?: number;
    };
  }

  useEffect(() => {
    fetchMealsByDate(selectedDate);
  }, [selectedDate]);

  

  async function fetchMealsByDate(date: string) {
    setLoading(true);
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    if (!token) {
      Alert.alert('Erro', 'Usuário não autenticado');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.get(`${BASE_URL}/meals/${date}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
       const mealsFormatted = formatMealDecimals(response.data);
      setMeals(mealsFormatted);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível buscar as refeições');
    } finally {
      setLoading(false);
    }
  }

  async function handleAddMeal() {
    setLoading(true);
    if (!text.trim()) {
      Alert.alert('Atenção', 'Digite o alimento');
      setLoading(false);
      return;
    }

    const token = await AsyncStorage.getItem(TOKEN_KEY);
    if (!token) {
      Alert.alert('Erro', 'Usuário não autenticado');
      setLoading(false);
      return;
    }

    try {
      await axios.post(
        `${BASE_URL}/meals`,
        { text },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setText('');
      fetchMealsByDate(selectedDate);
      Alert.alert('Sucesso', 'Refeição registrada');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível registrar a refeição');
    } finally {
      setLoading(false);
    }
  }
  async function handleDeleteMeal(id: number) {
  console.log("chamei", id);

  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (!token) {
    if (Platform.OS === 'web') {
      window.alert('Usuário não autenticado');
    } else {
      Alert.alert('Erro', 'Usuário não autenticado');
    }
    return;
  }

  // CONFIRMAÇÃO DIFERENTE POR PLATAFORMA
  if (Platform.OS === 'web') {
    const confirmed = window.confirm('Tem certeza que deseja excluir esta refeição?');
    if (!confirmed) return;

    try {
      await axios.delete(`${BASE_URL}/meals/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchMealsByDate(selectedDate);
      window.alert('Refeição excluída com sucesso!');
    } catch (error) {
      window.alert('Erro ao excluir a refeição');
    }

  } else {
    Alert.alert(
      'Confirmar exclusão',
      'Tem certeza que deseja excluir esta refeição?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await axios.delete(`${BASE_URL}/meals/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              fetchMealsByDate(selectedDate);
              Alert.alert('Sucesso', 'Refeição excluída');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir a refeição');
            }
          },
        },
      ]
    );
  }
}

    function formatMealDecimals(meals: Meal[]): Meal[] {
  return meals.map(meal => {
    const summary = { ...meal.summary };
    for (const key in summary) {
      const val = summary[key as keyof typeof summary];
      if (typeof val === 'number') {
        // aqui forçamos o TS a aceitar atribuir
        (summary as any)[key] = Number(val.toFixed(2));
      }
    }

    const foods = meal.foods.map(food => {
      const f = { ...food };
      for (const key in f) {
        const val = f[key as keyof typeof f];
        if (typeof val === 'number') {
          (f as any)[key] = Number(val.toFixed(2));
        }
      }
      return f;
    });

    return {
      ...meal,
      summary,
      foods,
    };
  });
}




  return (
      <ScrollView style={{ flex: 1 }}>
    <View style={{ padding: 16 }}>
      <TextInput
        placeholder="Digite o alimento"
        value={text}
        onChangeText={setText}
        style={{ borderWidth: 1, marginBottom: 8, padding: 8 }}
      />

      <Button title="Registrar" onPress={handleAddMeal} />

      <View style={{ marginVertical: 16 }}>
        <Text style={{ fontWeight: 'bold' }}>Data selecionada:</Text>

        {Platform.OS === 'web' ? (
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            style={{ padding: 10, marginTop: 8, marginBottom: 8 }}
          />
        ) : (
          <>
            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              style={{ borderWidth: 1, padding: 10, borderRadius: 4, marginBottom: 8 }}
            >
              <Text>{selectedDate}</Text>
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={new Date(selectedDate)}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(event, date) => {
                  setShowDatePicker(false);
                  if (date) {
                    const formattedDate = date.toISOString().split('T')[0];
                    setSelectedDate(formattedDate);
                  }
                }}
              />
            )}
          </>
        )}

        <Button title="Consultar" onPress={() => fetchMealsByDate(selectedDate)} />
      </View>

      {loading ? (
        <Text>Carregando...</Text>
      ) : (
        <FlatList
          data={meals}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={{ marginBottom: 24, borderBottomWidth: 1, paddingBottom: 16 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Text style={{ fontWeight: 'bold', fontSize: 16 }}>{item.text}</Text>

                <TouchableOpacity onPress={() => handleDeleteMeal(item.id)}>
                    <Text style={{ color: 'red', fontSize: 20 }}>🗑️</Text>
                </TouchableOpacity>
                </View>


              {/* Alimentos */}
              <View>
                <Text style={{ fontWeight: 'bold', marginBottom: 4 }}>Alimentos:</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1 }}>
                  <Text style={{ flex: 2, fontWeight: 'bold' }}>Nome</Text>
                  <Text style={{ flex: 1, fontWeight: 'bold' }}>Kcal</Text>
                  <Text style={{ flex: 1, fontWeight: 'bold' }}>Proteína</Text>
                  <Text style={{ flex: 1, fontWeight: 'bold' }}>Carbo</Text>
                  <Text style={{ flex: 1, fontWeight: 'bold' }}>Gordura</Text>
                </View>

                {item.foods.map((food, index) => (
                  <View key={index} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
                    <Text style={{ flex: 2 }}>{food.food_name}</Text>
                    <Text style={{ flex: 1 }}>{food.nf_calories} kcal</Text>
                    <Text style={{ flex: 1 }}>{food.nf_protein} g</Text>
                    <Text style={{ flex: 1 }}>{food.nf_total_carbohydrate} g</Text>
                    <Text style={{ flex: 1 }}>{food.nf_total_fat} g</Text>
                  </View>
                ))}
              </View>

              {/* Resumo */}
              <View style={{ marginTop: 8 }}>
                <Text style={{ fontWeight: 'bold', marginBottom: 4 }}>Resumo da Refeição:</Text>
                <Text>Calorias totais: {item.summary.total_calories} kcal</Text>
                <Text>Proteínas totais: {item.summary.total_protein} g</Text>
                <Text>Carboidratos totais: {item.summary.total_carbohydrate} g</Text>
                <Text>Gorduras totais: {item.summary.total_fat} g</Text>
              </View>

              <TouchableOpacity
                onPress={() => {
                  setSelectedMeal(item);
                  setModalVisible(true);
                }}
              >
                <Text style={{ color: 'blue', marginTop: 8 }}>Ver mais detalhes</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={<Text>Nenhuma refeição encontrada para esta data.</Text>}
        />
      )}

      {selectedMeal && (
        <Modal visible={modalVisible} transparent={false} animationType="slide">
          <View style={{ padding: 16, flex: 1 }}>
            <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 8 }}>Detalhes da Refeição</Text>

            <Text>Gordura saturada: {selectedMeal.summary.total_saturated_fat ?? 0} g</Text>
            <Text>Fibras: {selectedMeal.summary.total_dietary_fiber ?? 0} g</Text>
            <Text>Açúcares: {selectedMeal.summary.total_sugars ?? 0} g</Text>
            <Text>Colesterol: {selectedMeal.summary.total_cholesterol ?? 0} mg</Text>
            <Text>Sódio: {selectedMeal.summary.total_sodium ?? 0} mg</Text>
            <Text>Potássio: {selectedMeal.summary.total_potassium ?? 0} mg</Text>
            <Text>Fósforo: {selectedMeal.summary.total_phosphorus ?? 0} mg</Text>

            <Button title="Fechar" onPress={() => setModalVisible(false)} />
          </View>
        </Modal>
      )}
      
    </View>
    </ScrollView>
  );
}
