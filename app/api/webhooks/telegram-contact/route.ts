import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * Webhook du bot Telegram "Contacts".
 *  - /start <CODE>  → inscription (CODE = TELEGRAM_CONTACT_JOIN_CODE)
 *  - /stop          → désinscription
 * Lien à partager : https://t.me/<bot_contacts>?start=<CODE>
 */

async function reply(chatId: string, text: string) {
  const token = process.env.TELEGRAM_CONTACT_BOT_TOKEN
  if (!token) return
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text }),
  }).catch(err => console.error('[telegram-contact] reply error:', err))
}

export async function POST(req: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET
  if (!secret || req.headers.get('x-telegram-bot-api-secret-token') !== secret) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  const update = await req.json().catch(() => null)
  const msg = update?.message
  if (!msg?.chat?.id || typeof msg.text !== 'string') return NextResponse.json({ ok: true })

  const chatId   = String(msg.chat.id)
  const text     = msg.text.trim()
  const name     = [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' ') || null
  const username = msg.from?.username ?? null

  if (text.startsWith('/start')) {
    const code = text.split(/\s+/)[1] ?? ''
    const already = await db.telegramContactSubscriber.findUnique({ where: { chatId } })

    if (already) {
      await reply(chatId, '✅ Vous êtes déjà inscrit aux demandes de contact MIA Académie.\nEnvoyez /stop pour vous désinscrire.')
    } else if (code && code === process.env.TELEGRAM_CONTACT_JOIN_CODE) {
      await db.telegramContactSubscriber.create({ data: { chatId, name, username } })
      await reply(chatId, '✅ C\'est fait ! Vous recevrez ici chaque nouvelle demande de contact MIA Académie.\nEnvoyez /stop pour vous désinscrire.')
      console.log(`[telegram-contact] Nouvel inscrit : ${name ?? ''} @${username ?? ''} (${chatId})`)
    } else {
      await reply(chatId, '🔒 Accès réservé à l\'équipe MIA Académie.\nDemandez le lien d\'invitation à votre responsable.')
    }
  } else if (text === '/stop') {
    await db.telegramContactSubscriber.deleteMany({ where: { chatId } })
    await reply(chatId, '👋 Vous ne recevrez plus les demandes de contact. Rouvrez le lien d\'invitation pour vous réinscrire.')
  }

  return NextResponse.json({ ok: true })
}
