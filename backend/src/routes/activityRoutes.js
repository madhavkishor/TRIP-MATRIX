const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const activityController = require('../controllers/activityController');
const auth = require('../middleware/auth');

/**
 * @swagger
 * tags:
 *   name: Activities
 *   description: User activity tracking
 */

/**
 * @swagger
 * /api/activities:
 *   get:
 *     summary: Get all activities for user
 *     tags: [Activities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *     responses:
 *       200:
 *         description: Activities retrieved successfully
 */
router.get('/',
  auth,
  activityController.getActivities
);

/**
 * @swagger
 * /api/activities/unread-count:
 *   get:
 *     summary: Get count of unread activities
 *     tags: [Activities]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Unread count retrieved
 */
router.get('/unread-count',
  auth,
  activityController.getUnreadCount
);

/**
 * @swagger
 * /api/activities/{id}:
 *   get:
 *     summary: Get activity by ID
 *     tags: [Activities]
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
 *         description: Activity retrieved successfully
 */
router.get('/:id',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid activity ID')
  ],
  activityController.getActivityById
);

/**
 * @swagger
 * /api/activities:
 *   post:
 *     summary: Create a new activity
 *     tags: [Activities]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - action
 *               - title
 *             properties:
 *               action:
 *                 type: string
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               icon:
 *                 type: string
 *               color:
 *                 type: string
 *               tripId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Activity created successfully
 */
router.post('/',
  auth,
  [
    body('action')
      .notEmpty()
      .withMessage('Action is required'),
    body('title')
      .notEmpty()
      .withMessage('Title is required')
  ],
  activityController.createActivity
);

/**
 * @swagger
 * /api/activities/{id}:
 *   delete:
 *     summary: Delete activity
 *     tags: [Activities]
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
 *         description: Activity deleted successfully
 */
router.delete('/:id',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid activity ID')
  ],
  activityController.deleteActivity
);

/**
 * @swagger
 * /api/activities/{id}/read:
 *   put:
 *     summary: Mark activity as read
 *     tags: [Activities]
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
 *         description: Activity marked as read
 */
router.put('/:id/read',
  auth,
  [
    param('id')
      .isMongoId()
      .withMessage('Invalid activity ID')
  ],
  activityController.markAsRead
);

/**
 * @swagger
 * /api/activities/read-all:
 *   put:
 *     summary: Mark all activities as read
 *     tags: [Activities]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All activities marked as read
 */
router.put('/read-all',
  auth,
  activityController.markAllAsRead
);

/**
 * @swagger
 * /api/activities/delete-all:
 *   delete:
 *     summary: Delete all activities
 *     tags: [Activities]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All activities deleted
 */
router.delete('/delete-all',
  auth,
  activityController.deleteAllActivities
);

module.exports = router;