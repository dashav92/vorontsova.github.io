// Trägt die Kalendertermine und die strukturierten Daten (schema.org) in index.html und en/index.html ein.
// Das Markup entspricht dem, was site/assets/app.js im Browser erzeugt.

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const startOf = (e) => new Date(e.allDay ? `${e.start}T12:00:00Z` : e.start);
const lastMoment = (e) => new Date(e.allDay ? `${e.end}T00:00:00Z` : e.end);
const lastDay = (e) => new Date(Date.parse(`${e.end}T12:00:00Z`) - 864e5); // Ende ganztägig = exklusiv

// Texte je Sprache, Gegenstück in site/assets/app.js
const TEXT = {
  de: {
    locale: 'de-DE',
    path: '',
    time: (t) => `${t} Uhr`,
    until: (d) => `bis ${d}`,
    past: 'Vergangen',
    tickets: 'Karten & Infos',
    newTab: 'öffnet neuen Tab',
    empty: 'Zurzeit sind keine Konzerte angekündigt. Neue Termine folgen in Kürze.',
    jobTitle: ['Cembalistin', 'Pianistin'],
    german: '',
  },
  en: {
    locale: 'en-GB',
    path: 'en/',
    time: (t) => t,
    until: (d) => `until ${d}`,
    past: 'Past',
    tickets: 'Tickets & info',
    newTab: 'opens in a new tab',
    empty: 'No concerts are currently announced. New dates will follow soon.',
    jobTitle: ['Harpsichordist', 'Pianist'],
    german: ' lang="de"', // Titel und Beschreibungen kommen auf Deutsch aus dem Kalender
  },
};

function renderEvent(e, past, timeZone, t) {
  const f = (opts, d = startOf(e)) => new Intl.DateTimeFormat(t.locale, { timeZone, ...opts }).format(d);
  const weekday = f({ weekday: 'long' });
  let when = `${weekday}, ${t.time(f({ hour: '2-digit', minute: '2-digit' }))}`;
  if (e.allDay) {
    const last = lastDay(e);
    when = last > startOf(e) ? t.until(f({ day: 'numeric', month: 'long', year: 'numeric' }, last)) : weekday;
  }
  const tag = past ? 'h4' : 'h3';
  return [
    `<li class="event${past ? ' event--past' : ''}">`,
    `<time class="event__date" datetime="${esc(e.start)}"><span class="event__day">${f({ day: '2-digit' })}</span>`,
    `<span class="event__month">${f({ month: 'short', year: 'numeric' })}</span></time>`,
    `<div><${tag} class="event__title">${past ? `<span class="event__badge">${t.past}</span> ` : ''}<span${t.german}>${esc(e.title)}</span></${tag}>`,
    `<p class="event__meta"><span>${esc(when)}</span>${e.location ? `<span>${esc(e.location)}</span>` : ''}</p>`,
    e.description && !past ? `<p class="event__desc"${t.german}>${esc(e.description)}</p>` : '',
    e.url && !past ? `<a class="event__link" href="${esc(e.url)}" target="_blank" rel="noopener" aria-label="${esc(`${t.tickets}: ${e.title} (${t.newTab})`)}">${esc(t.tickets)}</a>` : '',
    '</div></li>',
  ].join('');
}

function structuredData(upcoming, siteUrl, lang) {
  const t = TEXT[lang];
  const personId = `${siteUrl}#person`;
  const person = {
    '@type': 'Person',
    '@id': personId,
    name: 'Daria Vorontsova',
    alternateName: 'Dasha Vorontsova',
    jobTitle: t.jobTitle,
    url: siteUrl,
    sameAs: ['https://www.youtube.com/@dashavorontsova2686'],
    image: `${siteUrl}assets/galerie/01-portraet-cembalo.jpg`,
  };
  const website = { '@type': 'WebSite', '@id': `${siteUrl}#website`, url: siteUrl, name: 'Daria Vorontsova', inLanguage: Object.keys(TEXT) };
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
    url: e.url || `${siteUrl}${t.path}#konzerte`,
  }));
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': [website, person, ...concerts] });
  return `<script type="application/ld+json">${json.replace(/</g, '\\u003c')}</script>`;
}

export function renderPage(template, events, { timeZone, siteUrl }, lang = 'de', now = new Date()) {
  const t = TEXT[lang];
  const upcoming = events.filter((e) => lastMoment(e) >= now);
  const past = events.filter((e) => lastMoment(e) < now).reverse(); // neueste zuerst
  const fill = (html, marker, value) => {
    if (!html.includes(marker)) throw new Error(`Platzhalter ${marker} fehlt in site/${t.path}index.html`);
    return html.replace(marker, () => value);
  };
  const empty = `<li class="events__empty">${t.empty}</li>`;
  let html = fill(template, '<!-- build:jsonld -->', structuredData(upcoming, siteUrl, lang));
  html = fill(html, '<!-- build:upcoming -->', upcoming.map((e) => renderEvent(e, false, timeZone, t)).join('\n') || empty);
  html = fill(html, '<!-- build:past -->', past.map((e) => renderEvent(e, true, timeZone, t)).join('\n'));
  return fill(html, ' hidden><!-- build:past-visible -->', past.length ? '>' : ' hidden>');
}
