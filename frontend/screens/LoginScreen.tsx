import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { TOKEN_KEY } from '../utils/constants'; 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootStackParamList } from '../types';
import React, { useState } from 'react';
import { View, TextInput, Button, Text, Alert, TouchableOpacity } from 'react-native';
import { login } from '../services/api';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation, route }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    try {
      const { token } = await login(username, password);
      Alert.alert('Login feito com sucesso!');
      console.log('Token recebido:', token);
        await AsyncStorage.setItem(TOKEN_KEY, token);
      navigation.replace('FoodRegister');
    } catch (error) {
    if (error instanceof Error) {
        Alert.alert('Erro no login', error.message);
    } else {
        Alert.alert('Erro no login', 'Erro desconhecido');
    }
    }
  };

  return (
    <View style={{ padding: 16 }}>
      <Text style={{ fontSize: 20, marginBottom: 10 }}>Login</Text>

      <TextInput
        placeholder="Email"
        value={username}
        onChangeText={setUsername}
        style={{ borderWidth: 1, marginBottom: 10, padding: 8 }}
        autoCapitalize="none"
      />
      <TextInput
        placeholder="Senha"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={{ borderWidth: 1, marginBottom: 10, padding: 8 }}
      />

      <Button title="Entrar" onPress={handleLogin} />

      <TouchableOpacity onPress={() => navigation.navigate('Register')} style={{ marginTop: 16 }}>
        <Text style={{ color: 'blue', textAlign: 'center' }}>
          Não tem conta? Registre-se
        </Text>
      </TouchableOpacity>
    </View>
  );
}
