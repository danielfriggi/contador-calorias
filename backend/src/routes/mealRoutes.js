const { addMeal, getMealsByDate, deleteMeal, getDailySummary } = require('../controllers/mealController');
const authMiddleware = require('../middleware/authMiddleware');

const express = require('express');
const router = express.Router();


router.post('/', authMiddleware, addMeal);
router.get('/summary', authMiddleware, getDailySummary);
router.get('/:date', authMiddleware, getMealsByDate);
router.delete('/:id', authMiddleware, deleteMeal);



module.exports = router;
