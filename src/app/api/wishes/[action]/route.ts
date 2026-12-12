import {initFirebaseAdmin} from "@/lib/firebase-admin";
import {wishes} from "@/lib/wishes";
export const maxDuration = 25;

async function serve(request: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  const post = request.method === 'POST';
  if (!(post ? ['gallery', 'open', 'new'] : ['feed', 'wish']).includes(action)) {
    return Response.json({ error: 'Unknown action.' }, { status: 404 });
  }
  const src = new URL(request.url);
  let body;
  if (post) {
    if (request.headers.get('origin') !== src.protocol + '//' + request.headers.get('host') || request.headers.get('content-type') !== 'application/json') {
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
