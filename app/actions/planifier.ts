'use server'

import { sendPlanifierNotification, sendPlanifierConfirmationEmail } from '@/lib/email'
import { createCalendarEvent }       from '@/lib/google-calendar'
import { notifyNewContact, parisToUtc } from '@/lib/contact-notifications'
import { db }                        from '@/lib/db'

export interface PlanifierInput {
  firstName: string
  lastName:  string
  email:     string
  phone:     string
  date:      string   // "YYYY-MM-DD"
  time:      string   // "HH:MM"
  message:   string
}

function buildCalendarUrl(input: PlanifierInput): string {
  const pad  = (s: string | number) => String(s).padStart(2, '0')
  const stamp = (date: string, time: string) =>
    date.replace(/-/g, '') + 'T' + time.replace(':', '') + '00'

  const [h, m] = input.time.split(':').map(Number)
  const start  = stamp(input.date, input.time)
  const end    = stamp(input.date, `${pad(h + 1)}:${pad(m)}`)

  const title   = encodeURIComponent(`Échange conseil — ${input.firstName} ${input.lastName}`)
  const details = encodeURIComponent(
    `Rendez-vous conseil MIA Académie\n\n` +
    `Nom : ${input.firstName} ${input.lastName}\n` +
    `Email : ${input.email}\n` +
    `Téléphone : ${input.phone || '—'}\n\n` +
    `Message :\n${input.message || '—'}`,
  )

  return (
    `https://calendar.google.com/calendar/render?action=TEMPLATE` +
    `&text=${title}` +
    `&dates=${start}/${end}` +
    `&details=${details}` +
    `&sf=true`
  )
}

export async function submitPlanifier(input: PlanifierInput) {
  if (!input.firstName || !input.lastName || !input.email || !input.date || !input.time) {
    return { success: false, error: 'Veuillez remplir tous les champs obligatoires.' }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
    return { success: false, error: 'Adresse email invalide.' }
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || !/^\d{2}:\d{2}$/.test(input.time)) {
    return { success: false, error: 'Date ou heure invalide.' }
  }

  // Le créneau (heure de Paris) doit être dans le futur : sinon aucun rappel
  // ne pourrait être envoyé avant le rendez-vous.
  const startsAt = parisToUtc(input.date, input.time)
  if (isNaN(startsAt.getTime()) || startsAt.getTime() <= Date.now()) {
    return { success: false, error: 'Ce créneau est déjà passé. Veuillez choisir une date et une heure futures.' }
  }

  const eventTitle = `Échange conseil — ${input.firstName} ${input.lastName}`
  const eventDesc  =
    `Rendez-vous conseil MIA Académie\n\n` +
    `Nom : ${input.firstName} ${input.lastName}\n` +
    `Email : ${input.email}\n` +
    `Téléphone : ${input.phone || '—'}\n\n` +
    `Message :\n${input.message || '—'}`

  // Create event in admin's Google Calendar (non-fatal on failure)
  let eventCreated = false
  try {
    await createCalendarEvent({
      summary:     eventTitle,
      description: eventDesc,
      date:        input.date,
      time:        input.time,
    })
    eventCreated = true
  } catch (err) {
    console.error('[planifier] Google Calendar error:', err)
  }

  // Send email notification (non-fatal on failure)
  try {
    await sendPlanifierNotification(input)
  } catch (err) {
    console.error('[planifier] Email error:', err)
  }

  // Email de confirmation à la personne (non bloquant en cas d'échec)
  try {
    await sendPlanifierConfirmationEmail(input)
  } catch (err) {
    console.error('[planifier] Confirmation email error:', err)
  }

  // Enregistrement en base (sert aux rappels Telegram avant le RDV)
  try {
    await db.rdvRequest.create({
      data: {
        firstName: input.firstName,
        lastName:  input.lastName,
        email:     input.email,
        phone:     input.phone || null,
        date:      input.date,
        time:      input.time,
        message:   input.message || null,
        startsAt,
      },
    })
  } catch (err) {
    console.error('[planifier] Enregistrement RDV impossible :', err)
  }

  // Notification Telegram (bot "Contacts", non bloquant)
  try {
    await notifyNewContact(input)
  } catch (err) {
    console.error('[planifier] Telegram error:', err)
  }

  return {
    success:      true,
    eventCreated,
    calendarUrl:  buildCalendarUrl(input),
  }
}
