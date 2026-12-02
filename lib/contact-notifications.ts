import { db } from '@/lib/db'

/**
 * Alerte Telegram "nouvelle demande de contact" (formulaire /planifier),
 * envoyée par un bot dédié, distinct du bot des leads.
 *
 *  TELEGRAM_CONTACT_BOT_TOKEN  → token du bot "Contacts"
 *  TELEGRAM_CONTACT_CHAT_ID    → destinataires fixes, séparés par des virgules (optionnel)
 *  + les personnes inscrites via le lien d'invitation (TelegramContactSubscriber)
 */

export interface ContactNotification {
  firstName: string
  lastName:  string
  email:     string
  phone:     string
  date:      string // YYYY-MM-DD
  time:      string // HH:MM
  message:   string
}

function formatDate(date: string) {
  const d = new Date(`${date}T12:00:00`)
  return isNaN(d.getTime())
    ? date
    : d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

export async function notifyNewContact(c: ContactNotification) {
  const token = process.env.TELEGRAM_CONTACT_BOT_TOKEN
  if (!token) {
    console.warn('[contact] TELEGRAM_CONTACT_BOT_TOKEN absent — pas de notification Telegram')
    return
  }

  const envIds = (process.env.TELEGRAM_CONTACT_CHAT_ID ?? '').split(',').map(id => id.trim()).filter(Boolean)
  const subscribers = await db.telegramContactSubscriber.findMany({ select: { chatId: true } }).catch(err => {
    console.error('[contact] Lecture des abonnés impossible :', err)
    return [] as { chatId: string }[]
  })
  const chatIds = [...new Set([...envIds, ...subscribers.map(s => s.chatId)])]
  if (chatIds.length === 0) {
    console.warn('[contact] Aucun destinataire Telegram (personne inscrite au bot Contacts)')
    return
  }

  const text = [
    '📩 Nouvelle demande de contact',
    '',
    `👤 Nom : ${c.firstName} ${c.lastName}`,
    `📧 Email : ${c.email}`,
    `📞 Téléphone : ${c.phone || '—'}`,
    `📅 RDV souhaité : ${formatDate(c.date)} à ${c.time}`,
    '',
    `💬 Message : ${c.message || '—'}`,
  ].join('\n')

  const results = await Promise.allSettled(chatIds.map(async chatId => {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    })
    if (!res.ok) throw new Error(`chat ${chatId} → ${res.status}: ${await res.text()}`)
  }))
  const failed = results.filter(r => r.status === 'rejected')
  failed.forEach(r => console.error('[contact] Notification Telegram échouée :', (r as PromiseRejectedResult).reason))
  console.log(`[contact] Notification Telegram envoyée à ${chatIds.length - failed.length}/${chatIds.length} destinataire(s)`)
}
