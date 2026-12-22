const express = require('express')
const router = express.Router()
const notificationService = require('../services/notificationService')

/**
 * @swagger
 * /api/notifications:
 *   get:
 *     summary: Listar notificaciones de nuevos leads
 *     tags: [Notifications]
 *     parameters:
 *       - in: query
 *         name: unreadOnly
 *         required: false
 *         schema:
 *           type: boolean
 *         description: Si es true, devuelve solo las notificaciones no leídas
 *       - in: query
 *         name: client
 *         required: false
 *         schema:
 *           type: string
 *         description: Filtrar notificaciones por cliente
 *     responses:
 *       200:
 *         description: Lista de notificaciones
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Notification'
 */
router.get('/', (req, res, next) => {
  try {
    const unreadOnly = req.query.unreadOnly === 'true'
    const items = notificationService.getNotifications({
      unreadOnly,
      client: req.query.client
    })
    res.json(items)
  } catch (err) {
    next(err)
  }
})

/**
 * @swagger
 * /api/notifications/{id}/read:
 *   patch:
 *     summary: Marcar una notificación como leída
 *     tags: [Notifications]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Notificación actualizada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Notification'
 *       404:
 *         description: Notificación no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.patch('/:id/read', (req, res, next) => {
  try {
    const updated = notificationService.markAsRead(req.params.id)
    res.json(updated)
  } catch (err) {
    next(err)
  }
})

module.exports = router