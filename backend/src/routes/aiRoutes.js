const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const aiController = require('../controllers/aiController');
const auth = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: AI
 *   description: AI-powered travel planning
 */

/**
 * @swagger
 * /api/ai/generate-itinerary:
 *   post:
 *     summary: Generate AI-powered itinerary
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - destination
 *               - days
 *             properties:
 *               destination:
 *                 type: string
 *               days:
 *                 type: integer
 *               budget:
 *                 type: string
 *               interests:
 *                 type: array
 *                 items:
 *                   type: string
 *               travelers:
 *                 type: integer
 *               startDate:
 *                 type: string
 *                 format: date
 *               preferences:
 *                 type: object
 *     responses:
 *       200:
 *         description: Itinerary generated successfully
 */
router.post('/generate-itinerary',
  auth,
  [
    body('destination')
      .trim()
      .notEmpty()
      .withMessage('Destination is required'),
    body('days')
      .isInt({ min: 1, max: 30 })
      .withMessage('Days must be between 1 and 30')
  ],
  aiController.generateItinerary
);

/**
 * @swagger
 * /api/ai/save-itinerary/{tripId}:
 *   post:
 *     summary: Save AI-generated itinerary to trip
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tripId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - itinerary
 *             properties:
 *               itinerary:
 *                 type: object
 *     responses:
 *       200:
 *         description: Itinerary saved successfully
 */
router.post('/save-itinerary/:tripId',
  auth,
  [
    param('tripId')
      .isMongoId()
      .withMessage('Invalid trip ID')
  ],
  aiController.saveItinerary
);

/**
 * @swagger
 * /api/ai/recommendations:
 *   get:
 *     summary: Get destination recommendations
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: destination
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: interests
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Recommendations retrieved
 */
router.get('/recommendations',
  auth,
  [
    query('destination')
      .trim()
      .notEmpty()
      .withMessage('Destination is required')
  ],
  aiController.getRecommendations
);

module.exports = router;