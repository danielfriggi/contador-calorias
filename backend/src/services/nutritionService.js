const axios = require('axios');

const APP_ID = '8d444b40';
const API_KEY = '801419725e02cc8fe38562ea602440cc';

async function fetchNutritionData(text) {
  try {
    const response = await axios.post('https://trackapi.nutritionix.com/v2/natural/nutrients', {
      query: text
    }, {
      headers: {
        'x-app-id': APP_ID,
        'x-app-key': API_KEY,
        'Content-Type': 'application/json'
      }
    });

    return response.data;
  } catch (error) {
    console.error('Erro real:', error.response?.data || error.message);
    throw new Error('Erro ao buscar dados nutricionais');
  }
}

module.exports = { fetchNutritionData };