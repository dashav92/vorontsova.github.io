// Trägt die Kalendertermine und die strukturierten Daten (schema.org) in index.html ein.
// Das Markup entspricht dem, was site/assets/app.js im Browser erzeugt.

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const startOf = (e) => new Date(e.allDay ? `${e.start}T12:00:00Z` : e.start);
const lastMoment = (e) => new Date(e.allDay ? `${e.end}T00:00:00Z` : e.end);
const lastDay = (e) => new Date(Date.parse(`${e.end}T12:00:00Z`) - 864e5); // Ende ganztägig = exklusiv

function renderEvent(e, past, timeZone) {
  const f = (opts, d = startOf(e)) => new Intl.DateTimeFormat('de-DE', { timeZone, ...opts }).format(d);
  const weekday = f({ weekday: 'long' });
  let when = `${weekday}, ${f({ hour: '2-digit', minute: '2-digit' })} Uhr`;
  if (e.allDay) {
    const last = lastDay(e);
    when = last > startOf(e) ? `bis ${f({ day: 'numeric', month: 'long', year: 'numeric' }, last)}` : weekday;
  }
  const tag = past ? 'h4' : 'h3';
  return [
    `<li class="event${past ? ' event--past' : ''}">`,
    `<time class="event__date" datetime="${esc(e.start)}"><span class="event__day">${f({ day: '2-digit' })}</span>`,
    `<span class="event__month">${f({ month: 'short', year: 'numeric' })}</span></time>`,
    `<div><${tag} class="event__title">${past ? '<span class="event__badge">Vergangen</span> ' : ''}${esc(e.title)}</${tag}>`,
    `<p class="event__meta"><span>${esc(when)}</span>${e.location ? `<span>${esc(e.location)}</span>` : ''}</p>`,
    e.description && !past ? `<p class="event__desc">${esc(e.description)}</p>` : '',
    e.url && !past ? `<a class="event__link" href="${esc(e.url)}" target="_blank" rel="noopener">Karten &amp; Infos</a>` : '',
    '</div></li>',
  ].join('');
}

function structuredData(upcoming, siteUrl) {
  const personId = `${siteUrl}#person`;
  const person = {
    '@type': 'Person',
    '@id': personId,
    name: 'Daria Vorontsova',
    alternateName: 'Dasha Vorontsova',
    jobTitle: ['Cembalistin', 'Pianistin'],
    url: siteUrl,
    image: `${siteUrl}assets/galerie/01-portraet-cembalo.jpg`,
  };
  const website = { '@type': 'WebSite', '@id': `${siteUrl}#website`, url: siteUrl, name: 'Daria Vorontsova', inLanguage: 'de' };
  // Google verlangt für Veranstaltungen einen Ort
  const concerts = upcoming.filter((e) => e.location).map((e) => ({
    '@type': 'MusicEvent',
    name: e.title,
    startDate: e.start,
    endDate: e.allDay ? lastDay(e).toISOString().slice(0, 10) : e.end,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: e.location.split(',')[0].trim(), address: e.location },
    performer: { '@id': personId },
    ...(e.description && { description: e.description }),
    url: e.url || `${siteUrl}#konzerte`,
  }));
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': [website, person, ...concerts] });
  return `<script type="application/ld+json">${json.replace(/</g, '\\u003c')}</script>`;
}

export function renderPage(template, events, { timeZone, siteUrl }, now = new Date()) {
  const upcoming = events.filter((e) => lastMoment(e) >= now);
  const past = events.filter((e) => lastMoment(e) < now).reverse(); // neueste zuerst
  const fill = (html, marker, value) => {
    if (!html.includes(marker)) throw new Error(`Platzhalter ${marker} fehlt in site/index.html`);
    return html.replace(marker, () => value);
  };
  const empty = '<li class="events__empty">Zurzeit sind keine Konzerte angekündigt. Neue Termine folgen in Kürze.</li>';
  let html = fill(template, '<!-- build:jsonld -->', structuredData(upcoming, siteUrl));
  html = fill(html, '<!-- build:upcoming -->', upcoming.map((e) => renderEvent(e, false, timeZone)).join('\n') || empty);
  html = fill(html, '<!-- build:past -->', past.map((e) => renderEvent(e, true, timeZone)).join('\n'));
  return fill(html, ' hidden><!-- build:past-visible -->', past.length ? '>' : ' hidden>');
}
