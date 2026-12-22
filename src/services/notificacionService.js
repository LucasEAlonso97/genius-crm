const db = require('../data/db')

const SUPPORTED_CHANNELS = ['dashboard']

function getChannel() {
  const configured = String(process.env.NOTIFICATION_CHANNEL || 'dashboard')
    .trim()
    .toLowerCase()

  return SUPPORTED_CHANNELS.includes(configured) ? configured : 'dashboard'
}

function notifyNewLead(landing, lead) {
  try {
    const channel = getChannel()

    const notification = {
      id: db.nextNotificationId++,
      type: 'new_lead',
      channel,
      landingId: landing.id,
      landingName: landing.name,
      client: landing.client || null,
      leadId: lead.id,
      leadName: lead.name,
      read: false,
      createdAt: new Date().toISOString()
    }

    db.notifications.push(notification)
    db.save()
    return notification
  } catch (err) {
    console.error('[notificationService] Error al disparar notificación de nuevo lead:', err.message)
    return null
  }
}

function getNotifications({ unreadOnly = false, client } = {}) {
  let items = [...db.notifications]

  if (client && client.trim() !== '') {
    const normalizedClient = client.trim().toLowerCase()
    items = items.filter(
      n => n.client && n.client.toLowerCase() === normalizedClient
    )
  }

  if (unreadOnly) {
    items = items.filter(n => !n.read)
  }

  return items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

function markAsRead(id) {
  const notification = db.notifications.find(n => n.id === Number(id))
  if (!notification) {
    const err = new Error(`Notification not found: ${id}`)
    err.statusCode = 404
    throw err
  }
  notification.read = true
  db.save()
  return notification
}

module.exports = {
  getChannel,
  notifyNewLead,
  getNotifications,
  markAsRead
}