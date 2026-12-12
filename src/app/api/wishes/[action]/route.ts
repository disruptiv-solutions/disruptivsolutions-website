import {initFirebaseAdmin} from "@/lib/firebase-admin";
import {wishes} from "@/lib/wishes";
export const maxDuration = 25;

// Legacy tabs follow the old Site's redirects. No cross-origin cookies or wildcards.
const legacy = 'https://a-thousand-wishes.disruptivsolutions.chatgpt.site';
const cors = {
  'Access-Control-Allow-Origin': legacy,
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Vary': 'Origin',
};
type Context = {params: Promise<{action: string}>};
export function OPTIONS() {
  return new Response(null, {status:204, headers:cors});
}
async function serve(request:Request, context:Context) {
  const response=await handle(request, context);
  for(const [key,value] of Object.entries(cors))response.headers.set(key,value);
  return response;
}

async function handle(request: Request, { params }: Context) {
  const { action } = await params;
  const post = request.method === 'POST';
  if (!(post ? ['gallery', 'open', 'new'] : ['feed', 'wish', 'total']).includes(action)) {
    return Response.json({ error: 'Unknown action.' }, { status: 404 });
  }
  const src = new URL(request.url);
  let body;
  if (post) {
    if (![legacy, src.protocol + '//' + request.headers.get('host')].includes(request.headers.get('origin') || '') || request.headers.get('content-type') !== 'application/json') {
      return Response.json({ error: 'Request refused.' }, { status: 403 });
    }
    if (Number(request.headers.get('content-length')) > 4096) return new Response(null, {status: 413});
    body = await request.text();
    if (new TextEncoder().encode(body).length > 4096) return new Response(null, {status: 413});
  }
  try {
    const root=initFirebaseAdmin().adminDb?.doc("experiences/thousand-wishes");
    if(!root)throw Error("Storage unavailable");
    return await wishes(root, action, src, body);
  } catch {
    return Response.json({ error: 'The ocean is out of reach. Please try again.' }, { status: 503 });
  }
}
export { serve as GET, serve as POST };
