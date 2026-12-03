import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { notifyRdvReminder } from '@/lib/contact-notifications'

export const dynamic = 'force-dynamic'

/**
 * Rappel Telegram avant chaque rendez-vous pris via /planifier.
 * À appeler toutes les 5 minutes (cron-job.org) :
 *   GET /api/cron/rdv-reminders?key=<RDV_REMINDER_KEY>
 * Envoie un rappel pour chaque RDV qui commence dans les RDV_REMINDER_MINUTES
 * prochaines minutes (30 par défaut) et qui n'a pas encore été rappelé.
 */
export async function GET(request: NextRequest) {
  const key = process.env.RDV_REMINDER_KEY
  if (!key || request.nextUrl.searchParams.get('key') !== key) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const minutes = Number(process.env.RDV_REMINDER_MINUTES ?? 30)
  const now = new Date()
  const limit = new Date(now.getTime() + minutes * 60_000)

  const rdvs = await db.rdvRequest.findMany({
    where: { reminderSentAt: null, startsAt: { gt: now, lte: limit } },
    orderBy: { startsAt: 'asc' },
  })

  let sent = 0
  for (const r of rdvs) {
    try {
      const minutesLeft = Math.max(1, Math.round((r.startsAt.getTime() - now.getTime()) / 60_000))
      await notifyRdvReminder({
        firstName: r.firstName, lastName: r.lastName, email: r.email,
        phone: r.phone ?? '', date: r.date, time: r.time, message: r.message ?? '',
      }, minutesLeft)
      await db.rdvRequest.update({ where: { id: r.id }, data: { reminderSentAt: new Date() } })
      sent++
    } catch (err) {
      console.error('[rdv-reminder] Erreur pour', r.id, err)
    }
  }

  // Pour le diagnostic : nombre de RDV à venir qui attendent encore leur rappel
  const pending = await db.rdvRequest.count({
    where: { reminderSentAt: null, startsAt: { gt: now } },
  }).catch(() => null)

  return NextResponse.json({ ok: true, checked: rdvs.length, sent, pending })
}
