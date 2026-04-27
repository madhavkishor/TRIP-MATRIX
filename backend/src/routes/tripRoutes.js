const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const tripController = require('../controllers/tripController');
const auth = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Trips
 *   description: Trip management
 */

/**
 * @swagger
 * /api/trips:
 *   post:
 *     summary: Create a new trip
 *     tags: [Trips]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - destination
 *             properties:
 *               title:
 *                 type: string
 *               destination:
 *                 type: string
 *               description:
 *                 type: string
 *               startDate:
 *                 type: string
 *                 format: date
 *               endDate:
 *                 type: string
 *                 format: date
 *               budget:
 *                 type: number
 *               category:
 *                 type: string
 *               privacy:
 *                 type: string
 *                 enum: [private, friends, public]
 *     responses:
 *       201:
 *         description: Trip created successfully
 */
router.post('/',
  auth,
  [
    body('title')
      .trim()
      .isLength({ min: 3, max: 100 })
      .withMessage('Title must be between 3 and 100 characters'),
    body('destination')
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Destination must be between 2 and 100 characters'),
  ],
  tripController.createTrip
);

/**
 * @swagger
 * /api/trips:
 *   get:
 *     summary: Get all trips for current user
 *     tags: [Trips]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of trips retrieved
 */
router.get('/',
  auth,
  tripController.getAllTrips
);

/**
 * @swagger
 * /api/trips/{id}:
 *   get:
 *     summary: Get trip by ID
 *     tags: [Trips]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Trip details retrieved
 */
router.get('/:id',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid trip ID')
  ],
  tripController.getTripById
);

/**
 * @swagger
 * /api/trips/{id}:
 *   put:
 *     summary: Update trip
 *     tags: [Trips]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               destination:
 *                 type: string
 *               startDate:
 *                 type: string
 *                 format: date
 *               endDate:
 *                 type: string
 *                 format: date
 *               budget:
 *                 type: number
 *               category:
 *                 type: string
 *               privacy:
 *                 type: string
 *     responses:
 *       200:
 *         description: Trip updated successfully
 */
router.put('/:id',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid trip ID')
  ],
  tripController.updateTrip
);

/**
 * @swagger
 * /api/trips/{id}:
 *   delete:
 *     summary: Delete trip
 *     tags: [Trips]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Trip deleted successfully
 */
router.delete('/:id',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid trip ID')
  ],
  tripController.deleteTrip
);

/**
 * @swagger
 * /api/trips/{id}/expenses:
 *   post:
 *     summary: Add expense to trip
 *     tags: [Trips]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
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
 *               - description
 *               - amount
 *             properties:
 *               description:
 *                 type: string
 *               amount:
 *                 type: number
 *               category:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Expense added successfully
 */
router.post('/:id/expenses',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid trip ID'),
    body('description')
      .trim()
      .isLength({ min: 3, max: 200 })
      .withMessage('Description must be between 3 and 200 characters'),
    body('amount')
      .isFloat({ min: 0.01 })
      .withMessage('Amount must be a positive number')
  ],
  tripController.addExpense
);

/**
 * @swagger
 * /api/trips/{id}/expenses/{expenseId}:
 *   delete:
 *     summary: Delete expense from trip
 *     tags: [Trips]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: expenseId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Expense deleted successfully
 */
router.delete('/:id/expenses/:expenseId',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid trip ID'),
    param('expenseId')
      .isMongoId()
      .withMessage('Invalid expense ID')
  ],
  tripController.deleteExpense
);

/**
 * @swagger
 * /api/trips/{id}/members:
 *   post:
 *     summary: Invite member to trip
 *     tags: [Trips]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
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
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               role:
 *                 type: string
 *                 enum: [viewer, editor]
 *     responses:
 *       200:
 *         description: Member invited successfully
 */
router.post('/:id/members',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid trip ID'),
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email'),
    body('role')
      .optional()
      .isIn(['viewer', 'editor'])
      .withMessage('Role must be either viewer or editor')
  ],
  tripController.inviteMember
);

/**
 * @swagger
 * /api/trips/{id}/members/{userId}:
 *   delete:
 *     summary: Remove member from trip
 *     tags: [Trips]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Member removed successfully
 */
router.delete('/:id/members/:userId',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid trip ID'),
    param('userId')
      .isMongoId()
      .withMessage('Invalid user ID')
  ],
  tripController.removeMember
);

/**
 * @swagger
 * /api/trips/{id}/stats:
 *   get:
 *     summary: Get trip statistics
 *     tags: [Trips]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Trip statistics retrieved
 */
router.get('/:id/stats',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid trip ID')
  ],
  tripController.getTripStats
);

module.exports = router;