const fs = require('fs');
const path = require('path');
const { fetchNutritionData } = require('../services/nutritionService');
const { translateToEnglish } = require('../services/translationService');

const mealsFile = path.join(__dirname, '../data/meals.json');

function readData(file) {
  if (!fs.existsSync(file)) return [];
  try {
    const raw = fs.readFileSync(file, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Erro ao ler arquivo de refeições:', error);
    return [];
  }
}

function writeData(file, data) {
  try {
    fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Erro ao escrever arquivo de refeições:', error);
    throw error;
  }
}

const addMeal = async (req, res) => {
  const { text } = req.body;
  const userId = req.user.id;

  if (!text) {
    return res.status(400).json({ error: 'Texto obrigatório' });
  }

  // Função para filtrar só os campos essenciais dos alimentos
  function filterFoodData(foods) {
    return foods.map(food => ({
      food_name: food.food_name,
      brand_name: food.brand_name,
      serving_qty: food.serving_qty,
      serving_unit: food.serving_unit,
      serving_weight_grams: food.serving_weight_grams,
      nf_calories: food.nf_calories,
      nf_total_fat: food.nf_total_fat,
      nf_saturated_fat: food.nf_saturated_fat,
      nf_cholesterol: food.nf_cholesterol,
      nf_sodium: food.nf_sodium,
      nf_total_carbohydrate: food.nf_total_carbohydrate,
      nf_dietary_fiber: food.nf_dietary_fiber,
      nf_sugars: food.nf_sugars,
      nf_protein: food.nf_protein,
      nf_potassium: food.nf_potassium,
      nf_p: food.nf_p
    }));
  }
  function calculateSummary(foods) {
  return foods.reduce((acc, food) => {
    acc.total_calories += food.nf_calories || 0;
    acc.total_fat += food.nf_total_fat || 0;
    acc.total_saturated_fat += food.nf_saturated_fat || 0;
    acc.total_cholesterol += food.nf_cholesterol || 0;
    acc.total_sodium += food.nf_sodium || 0;
    acc.total_carbohydrate += food.nf_total_carbohydrate || 0;
    acc.total_dietary_fiber += food.nf_dietary_fiber || 0;
    acc.total_sugars += food.nf_sugars || 0;
    acc.total_protein += food.nf_protein || 0;
    acc.total_potassium += food.nf_potassium || 0;
    acc.total_phosphorus += food.nf_p || 0;
    return acc;
  }, {
    total_calories: 0,
    total_fat: 0,
    total_saturated_fat: 0,
    total_cholesterol: 0,
    total_sodium: 0,
    total_carbohydrate: 0,
    total_dietary_fiber: 0,
    total_sugars: 0,
    total_protein: 0,
    total_potassium: 0,
    total_phosphorus: 0
  });
}


  try {
    // Traduz o texto para inglês
    const translatedText = await translateToEnglish(text);
    if (!translatedText) {
      return res.status(500).json({ error: 'Erro na tradução' });
    }

    // Busca dados nutricionais com o texto traduzido
    const data = await fetchNutritionData(translatedText);
    if (!data || !data.foods) {
      return res.status(500).json({ error: 'Dados nutricionais inválidos' });
    }

    // Prepara a nova refeição
    const date = new Date().toISOString().split('T')[0];
    const meals = readData(mealsFile);

    const filteredFoods = filterFoodData(data.foods);
    const summary = calculateSummary(filteredFoods);

    const newMeal = {
      id: Date.now(),
      userId,
      date,
      text,           // texto original (não traduzido)
      foods: filteredFoods,
      summary
    };

    // Salva no arquivo
    meals.push(newMeal);
    writeData(mealsFile, meals);

    res.status(201).json(newMeal);
  } catch (error) {
    console.error('Erro no addMeal:', error);
    res.status(500).json({ error: error.message || 'Erro interno' });
  }
};


const getMealsByDate = (req, res) => {
  const userId = req.user.id;
  const { date } = req.params;
  const meals = readData(mealsFile);

  const dailyMeals = meals.filter(
    m => m.userId === userId && m.date === date
  );

  res.json(dailyMeals);
};

// Deleta uma refeição pelo ID
const deleteMeal = (req, res) => {
  const userId = req.user.id;
  const mealId = Number(req.params.id);

  const meals = readData(mealsFile);
  const mealIndex = meals.findIndex(m => m.id === mealId && m.userId === userId);

  if (mealIndex === -1) {
    return res.status(404).json({ error: 'Refeição não encontrada' });
  }

  meals.splice(mealIndex, 1);
  writeData(mealsFile, meals);

  res.status(204).send();
};
const getDailySummary = (req, res) => {
  const userId = req.user.id;
  const { date } = req.query;

  if (!date) {
    return res.status(400).json({ error: 'Data é obrigatória (formato: YYYY-MM-DD)' });
  }

  try {
    const meals = readData(mealsFile);

    // Filtra refeições do usuário para a data solicitada
    const userMealsForDate = meals.filter(meal => meal.userId === userId && meal.date === date);

    // Soma os campos de summary
    const totalSummary = userMealsForDate.reduce((acc, meal) => {
      const summary = meal.summary || {};
      acc.total_calories += summary.total_calories || 0;
      acc.total_fat += summary.total_fat || 0;
      acc.total_saturated_fat += summary.total_saturated_fat || 0;
      acc.total_cholesterol += summary.total_cholesterol || 0;
      acc.total_sodium += summary.total_sodium || 0;
      acc.total_carbohydrate += summary.total_carbohydrate || 0;
      acc.total_dietary_fiber += summary.total_dietary_fiber || 0;
      acc.total_sugars += summary.total_sugars || 0;
      acc.total_protein += summary.total_protein || 0;
      acc.total_potassium += summary.total_potassium || 0;
      acc.total_phosphorus += summary.total_phosphorus || 0;
      return acc;
    }, {
      total_calories: 0,
      total_fat: 0,
      total_saturated_fat: 0,
      total_cholesterol: 0,
      total_sodium: 0,
      total_carbohydrate: 0,
      total_dietary_fiber: 0,
      total_sugars: 0,
      total_protein: 0,
      total_potassium: 0,
      total_phosphorus: 0
    });

    res.status(200).json({
      userId,
      date,
      totalSummary
    });
  } catch (error) {
    console.error('Erro no getDailySummary:', error);
    res.status(500).json({ error: 'Erro interno ao gerar o resumo diário' });
  }
};


module.exports = {
  addMeal,
  getMealsByDate,
  deleteMeal,
  getDailySummary
};
