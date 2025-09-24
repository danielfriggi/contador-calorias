const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Rota teste
app.get('/', (req, res) => {
  res.send('API Contador de Calorias funcionando!');
});

// Importar rotas de usuário
const userRoutes = require('./routes/userRoutes');
app.use('/api/users', userRoutes);

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

const mealRoutes = require('./routes/mealRoutes');
app.use('/api/meals', mealRoutes);

