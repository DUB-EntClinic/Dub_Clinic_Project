const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const maxBytes = 1500000;
export function createHandler(client, sanitizeImage) {
    return async request => {
        const reply = (status, error) => new Response(JSON.stringify({ error }), { status, headers });
        if (request.method === 'OPTIONS') return new Response(null, { headers });
        if (request.method !== 'POST') return reply(405, 'Use POST.');
        try {
            const token = request.headers.get('Authorization')?.match(/^Bearer (.+)$/i)?.[1];
            if (!token) return reply(401, 'Sign in first.');
            const { data, error } = await client.auth.getUser(token);
            if (error || !data?.user) return reply(401, 'Sign in again.');
            const { data: staff, error: staffError } = await client.from('staff').select('role, is_active').eq('id', data.user.id).maybeSingle();
            if (staffError || !staff?.is_active || !['admin', 'doctor', 'secretary'].includes(staff.role)) return reply(403, 'Upload not permitted.');
            if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'image/jpeg') return reply(415, 'Upload a prepared JPEG picture.');
            if (Number(request.headers.get('Content-Length')) > maxBytes) return reply(413, 'Picture is too large.');
            if (!request.body) return reply(400, 'Picture is empty.');
            const reader = request.body.getReader();
            const chunks = [];
            let size = 0;
            try {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    size += value.length;
                    if (size > maxBytes) { await reader.cancel(); return reply(413, 'Picture is too large.'); }
                    chunks.push(value);
                }
            } finally { reader.releaseLock(); }
            const input = new Uint8Array(size);
            let offset = 0;
            for (const chunk of chunks) { input.set(chunk, offset); offset += chunk.length; }
            if (size < 4 || input[0] !== 255 || input[1] !== 216 || input[2] !== 255) return reply(400, 'Invalid JPEG picture.');
            let clean;
            try { clean = await sanitizeImage(input); }
            catch { return reply(400, 'Invalid or oversized image dimensions.'); }
            if (!clean?.length || clean.length > maxBytes) return reply(413, 'Prepared picture is too large.');
            const path = `records/${crypto.randomUUID()}.jpg`;
            const { error: uploadError } = await client.storage.from('PatientRecordUploads').upload(path, clean, { contentType: 'image/jpeg', upsert: false });
            if (uploadError) return reply(500, 'Unable to store picture. Try again.');
            return new Response(JSON.stringify({ path }), { status: 200, headers });
        } catch {
            // Do not log requests, tokens, image contents or provider errors.
            return reply(500, 'Picture service unavailable. Try again.');
        }
    };
}
