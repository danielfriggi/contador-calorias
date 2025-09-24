const { translate } = require('@vitalets/google-translate-api');

async function translateToEnglish(text) {
  try {
    const res = await translate(text, { to: 'en' });
    return res.text;
  } catch (error) {
    console.error('Erro na tradução:', error);
    return null;
  }
}

module.exports = { translateToEnglish };
