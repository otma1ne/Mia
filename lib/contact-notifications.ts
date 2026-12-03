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

/** Convertit une date + heure "de Paris" en instant UTC. */
export function parisToUtc(date: string, time: string): Date {
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm]  = time.split(':').map(Number)
  const guess = Date.UTC(y, m - 1, d, hh, mm)
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Paris', hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(new Date(guess)).map(p => [p.type, p.value]),
  )
  const asParis = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second)
  return new Date(guess - (asParis - guess))
}

/**
 * Envoie un texte à tous les destinataires du bot "Contacts".
 * Lève une erreur si rien n'a pu être envoyé (bot non configuré, aucun
 * destinataire, ou tous les envois refusés par Telegram) : l'appelant sait
 * ainsi que le message n'est pas parti (ex. le rappel sera retenté).
 */
export async function sendToContactBot(text: string, tag = '[contact]') {
  const token = process.env.TELEGRAM_CONTACT_BOT_TOKEN
  if (!token) {
    throw new Error(`${tag} TELEGRAM_CONTACT_BOT_TOKEN absent — pas de notification Telegram`)
  }
  const envIds = (process.env.TELEGRAM_CONTACT_CHAT_ID ?? '').split(',').map(id => id.trim()).filter(Boolean)
  const subscribers = await db.telegramContactSubscriber.findMany({ select: { chatId: true } }).catch(err => {
    console.error(`${tag} Lecture des abonnés impossible :`, err)
    return [] as { chatId: string }[]
  })
  const chatIds = [...new Set([...envIds, ...subscribers.map(s => s.chatId)])]
  if (chatIds.length === 0) {
    throw new Error(`${tag} Aucun destinataire Telegram`)
  }
  const results = await Promise.allSettled(chatIds.map(async chatId => {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    })
    if (!res.ok) throw new Error(`chat ${chatId} → ${res.status}: ${await res.text()}`)
  }))
  const failed = results.filter(r => r.status === 'rejected')
  failed.forEach(r => console.error(`${tag} Notification Telegram échouée :`, (r as PromiseRejectedResult).reason))
  console.log(`${tag} Telegram envoyé à ${chatIds.length - failed.length}/${chatIds.length} destinataire(s)`)
  if (failed.length === chatIds.length) {
    throw new Error(`${tag} Aucun message Telegram n'a pu être envoyé`)
  }
}

export async function notifyNewContact(c: ContactNotification) {
  await sendToContactBot([
    '📩 Nouvelle demande de contact',
    '',
    `👤 Nom : ${c.firstName} ${c.lastName}`,
    `📧 Email : ${c.email}`,
    `📞 Téléphone : ${c.phone || '—'}`,
    `📅 RDV souhaité : ${formatDate(c.date)} à ${c.time}`,
    '',
    `💬 Message : ${c.message || '—'}`,
  ].join('\n'))
}

export async function notifyRdvReminder(c: ContactNotification, minutesBefore: number) {
  await sendToContactBot([
    `⏰ Rappel : rendez-vous dans ${minutesBefore} min`,
    '',
    `📅 ${formatDate(c.date)} à ${c.time}`,
    `👤 ${c.firstName} ${c.lastName}`,
    `📞 ${c.phone || '—'}`,
    `📧 ${c.email}`,
    '',
    `💬 ${c.message || '—'}`,
  ].join('\n'), '[rdv-reminder]')
}
