const API_KEY = process.env.EVENTBRITE_API_KEY;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!API_KEY) {
    return res.status(500).json({ error: 'Missing EVENTBRITE_API_KEY environment variable' });
  }

  const { lat, lon, query } = req.query || {};

  if (!lat || !lon) {
    return res.status(400).json({ error: 'Missing lat or lon' });
  }

  try {
    const params = new URLSearchParams({
      'location.latitude': String(lat),
      'location.longitude': String(lon),
      'location.within': '15km',
      sort_by: 'date',
      expand: 'venue'
    });
    if (query) params.set('q', query);

    const url = `https://www.eventbriteapi.com/v3/events/search/?${params.toString()}`;
    const apiRes = await fetch(url, {
      headers: {
        Authorization: `Bearer ${API_KEY}`
      }
    });

    if (!apiRes.ok) {
      const message = await apiRes.text().catch(() => apiRes.statusText);
      return res.status(apiRes.status).json({ error: message || 'Eventbrite error' });
    }

    const data = await apiRes.json();
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
