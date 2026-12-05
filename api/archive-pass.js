import {timingSafeEqual} from 'node:crypto';

export default function archivePass(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.writeHead(405).end();
  }

  const override = process.env.ARCHIVE_FRIEND_CODE?.trim();
  const configured = override && /^\d{4}$/.test(override) ? override : '1379';

  const guess = /^Bearer (\d{4})$/.exec(request.headers.authorization ?? '')?.[1];
  const matches = guess && timingSafeEqual(Buffer.from(guess), Buffer.from(configured));
  return response.writeHead(matches ? 204 : 403).end();
}
