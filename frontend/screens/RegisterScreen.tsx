import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import React, { useState } from 'react';
import { View, TextInput, Button, Text, Alert } from 'react-native';
import { register } from '../services/api';


type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export default function RegisterScreen({ navigation, route }: Props)  {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = async () => {
    try {
      await register(username, password);
      Alert.alert('Usuário registrado com sucesso!');
      navigation.navigate('Login');
    } catch (error) {
    if (error instanceof Error) {
        Alert.alert('Erro no registro', error.message);
    } else {
        Alert.alert('Erro no registro', 'Erro desconhecido');
    }
    }
  };

  return (
    <View>
      <Text>username</Text>
      <TextInput value={username} onChangeText={setUsername} autoCapitalize="none" />
      <Text>Senha</Text>
      <TextInput value={password} onChangeText={setPassword} secureTextEntry />
      <Button title="Registrar" onPress={handleRegister} />
    </View>
  );
}
