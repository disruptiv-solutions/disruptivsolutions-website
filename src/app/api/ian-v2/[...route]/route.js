import { checkBotId } from 'botid/server'
import { after } from 'next/server'
import service, { allowedSites } from '../../../../../ian-v2/service.mjs'
import { assets } from '../../../../../ian-v2/platform.mjs'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 300

async function handle(request, context) {
  const {route} = await context.params
  const origin = 'https://' + request.headers.get('host')
  if (!allowedSites.has(origin) || route.some(p => !/^[\w.-]+$/.test(p) || p==='.' || p==='..')) {
    return Response.json({error:'Please use the website.'},{status:403})
  }
  const url = new URL('/'+route.join('/'),origin)
  url.search = new URL(request.url).search
  const headers = new Headers(request.headers)
  const ip = headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() || headers.get('x-real-ip')
  headers.delete('cf-connecting-ip')
  if(ip) headers.set('cf-connecting-ip',ip)
  const req = new Request(url,{method:request.method,headers,body:request.body,duplex:'half'})
  const background = task => after(async()=>{await task})
  const env = {
    checkBotId, ASSETS:assets, background,
    FIREBASE_SERVICE_ACCOUNT_KEY:process.env.FIREBASE_SERVICE_ACCOUNT_KEY,
    MAILCHIMP_API_KEY:process.env.MAILCHIMP_API_KEY,
    PREF_TOKEN_SECRET:process.env.PREF_TOKEN_SECRET,
    OPENAI_API_KEY:process.env.OPENAI_API_KEY,
    OPENROUTER_API_KEY:process.env.OPENROUTER_API_KEY,
    RESEND_API_KEY:process.env.RESEND_API_KEY,
  }
  env.DB = {FIREBASE_SERVICE_ACCOUNT_KEY:env.FIREBASE_SERVICE_ACCOUNT_KEY,background}
  return service.fetch(req,env,{waitUntil:background})
}

export { handle as GET, handle as POST, handle as HEAD, handle as OPTIONS, handle as DELETE, handle as PATCH }
