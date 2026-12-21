#!/usr/bin/env node
/**
 * ARIBAZ — générateur statique minimaliste.
 * Aucune dépendance : Node 18+ suffit.
 *
 *   node tools/build.mjs
 *
 * Source  : content/posts/*.md  (frontmatter + markdown)
 * Sortie  : index.html, articles/*.html, feed.xml, sitemap.xml, robots.txt
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import { servicePage, servicePath } from './service-pages.mjs';
import { i18nPages, i18nUrls, PATHS, servicePaths, langSwitchHtml, hreflangLinks, gearSection } from './i18n-pages.mjs';
import { GEAR_FR } from './i18n-data.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const POSTS_DIR = path.join(ROOT, 'content', 'posts');
const LOGO_MANIFEST = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'img', 'logos', 'manifest.json'), 'utf8'));

// Version des assets : évite qu'un vieux CSS en cache casse une page neuve.
const assetHash = (rel) => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex').slice(0, 10);
const CSS_V = assetHash('assets/css/style.css');
const JS_V = assetHash('assets/js/app.js');

const SITE = {
  name: 'ARIBAZ',
  author: 'ARIBAZ',
  url: 'https://aribaz.com',
  tagline: 'La tech utile, testée à la main.',
  description:
    "Des astuces concrètes pour un numérique plus simple, plus sûr et plus propre : outils gratuits, vie privée, filtrage familial et productivité.",
  whatsapp: 'https://whatsapp.com/channel/0029VavhmewLtOjKNl2a3f1S',
  github: 'https://github.com/arielbaz',
  linkedin: 'https://www.linkedin.com/in/arielbaz20/',
  email: 'arielelbaz20@gmail.com',
  phone: '+972 55 773 1349',
  phoneRaw: '972557731349',
  waDirect: 'https://wa.me/972557731349',
  city: 'Jérusalem',
  intro: "Bonjour ARIBAZ, besoin d'un coup de main : ",
};

const CATEGORIES = [
  { name: 'Productivité', slug: 'productivite', art: 'art-produ', blurb: 'Raccourcis, outils de bureau, bureautique : gagner du temps chaque jour.' },
  { name: 'Sécurité', slug: 'securite', art: 'art-secu', blurb: 'Mots de passe, fuites de données, navigateurs : reprendre la main sur sa vie privée.' },
  { name: 'Filtrage', slug: 'filtrage', art: 'art-filtre', blurb: 'DNS, contrôle parental, filtres d\u2019images : un internet plus sain à la maison.' },
  { name: 'Alternatives', slug: 'alternatives', art: 'art-alter', blurb: 'Remplacer les services par défaut par des outils libres, gratuits et respectueux.' },
  { name: 'Mobile', slug: 'mobile', art: 'art-mobile', blurb: 'iPhone, Android, eSIM, appels Wi-Fi : les réglages qui changent le quotidien.' },
  { name: 'Religion', slug: 'religion', art: 'art-religion', blurb: 'Étude, prière, halakha : des outils pour accompagner la pratique au quotidien.' },
];

/* Projets open source — le premier est mis en avant sur l’accueil. */
const PROJECTS = [
  {
    art: 'atguard',
    featured: true,
    badge: 'Bêta ouverte',
    kicker: 'Android · Windows · Chrome · Edge · Brave',
    title: 'AtGuard Filter : un internet propre, sur l’appareil',
    text: 'Un filtre à liste blanche : seuls les sites autorisés passent, SafeSearch est imposé, et la navigation ne part jamais vers un serveur. Sept niveaux, une console pour les parents, une équipe qui répond quand un site utile est bloqué.',
    tags: ['Liste blanche', 'Filtrage local', 'SafeSearch imposé', 'Socle gratuit'],
    meta: 'Bêta ouverte · socle gratuit',
    logo: 'atguard.svg',
    bare: true,
    href: '/services/filtres/',
    links: [
      { label: 'Découvrir', href: '/services/filtres/', internal: true },
      { label: 'Essayer — c’est gratuit', href: 'https://atguard.aribaz.com/fr' },
          ],
  },
  {
    art: 'tehilim',
    badge: 'Nouveau',
    kicker: 'Web · s’installe sur le téléphone',
    title: 'Tehilims partagé : finir le livre ensemble',
    text: 'On crée un livre de Tehilim pour une refoua chelema ou une occasion, on partage un lien, et chacun prend les psaumes qui restent. Le partage se répartit tout seul, chaque jour a son lien, et une page d’administration suit l’avancée. Texte hébreu complet, en clair ou en sombre.',
    tags: ['Tehilim', 'Partage par lien', 'Cloudflare Workers', 'Hébreu'],
    meta: 'Web · Cloudflare Workers',
    logo: 'projects/tehilim.png',
    href: 'https://tehilim.aribaz.com',
    links: [
      { label: 'Ouvrir', href: 'https://tehilim.aribaz.com' },
    ],
  },
  {
    art: 'nohehout',
    badge: 'Nouveau',
    kicker: 'Android · Web',
    title: 'Nohehout : le pointage du Collel',
    text: 'Un bouton à l’arrivée, un au départ, pour les deux sedarim. L’appli fait le total des minutes de retard du mois (dimanche → jeudi), rappelle chaque matin et peut tout reporter dans Google Agenda. En français et en hébreu, sans compte ni serveur : les données restent dans le téléphone.',
    tags: ['Kotlin', 'PWA', 'Hors ligne', 'Français · עברית'],
    meta: 'Android · Web · données locales',
    logo: 'projects/nohehout.png',
    href: 'https://nohehout.aribaz.com',
    links: [
      { label: 'Ouvrir la version web', href: 'https://nohehout.aribaz.com' },
      { label: 'Télécharger l’APK', href: 'https://github.com/arielbaz/nohehout/releases/latest' },
      { label: 'Code source', href: 'https://github.com/arielbaz/nohehout' },
    ],
  },
  {
    art: 'netgear',
    badge: 'Nouveau',
    kicker: 'macOS · Point d’accès Wi-Fi',
    title: 'Utilise ta clé Wi‑Fi sur Mac en point d’accès ou en répéteur Wi\u2011Fi',
    text: 'Branche une clé Wi-Fi USB à puce MediaTek MT7612U sur ton Mac : elle sert de point d’accès ou de répéteur Wi-Fi et partage la connexion du Mac, avec WPA2, DHCP et NAT. Tout tourne en espace utilisateur : aucune extension noyau, le SIP reste activé. Une app de barre des menus règle le nom, le mot de passe et le partage, jusqu’à 127 appareils.',
    note: 'Encore expérimental : le 2,4 GHz est testé, le 5 GHz pas encore validé. Le paquet n’est pas signé : clic droit → Ouvrir au premier lancement.',
    tags: ['macOS Apple silicon', 'MediaTek MT7612U', 'Sans kext', 'GPL-3.0'],
    meta: 'C · GPL-3.0 · 127 clients',
    logo: 'projects/netgear-a6210.png',
    href: 'https://github.com/arielbaz/usb-wifi-network-manager',
    links: [
      { label: 'Code source', href: 'https://github.com/arielbaz/usb-wifi-network-manager' },
      { label: 'Télécharger le .pkg', href: 'https://github.com/arielbaz/usb-wifi-network-manager/releases' },
    ],
  },
  {
    art: 'plume',
    kicker: 'macOS · Windows · Android',
    title: 'Plume : tes cours transcrits en local',
    text: 'Un shiur d’une heure, un MP3 de téléphone : Plume en sort un texte propre et un Word mis en page. Whisper tourne sur la machine, l’hébreu et l’araméen passent en RTL, et les corrections sont mémorisées d’une transcription à l’autre. 100 % hors ligne.',
    tags: ['Rust', 'Tauri', 'Whisper', 'MIT'],
    meta: 'Rust · MIT · 8 980 mots de lexique',
    logo: 'projects/plume.png',
    href: 'https://github.com/arielbaz/plume',
    links: [
      { label: 'Code source', href: 'https://github.com/arielbaz/plume' },
      { label: 'Télécharger', href: 'https://github.com/arielbaz/plume/releases' },
    ],
  },
  {
    art: 'aribaz',
    kicker: 'Ce site',
    title: 'ARIBAZ : un site statique qui ne dépend de rien',
    text: 'Le site que tu lis tient dans un générateur Node sans une seule dépendance : articles en Markdown, pages, RSS, sitemap et images de partage régénérés à chaque commit. Zéro cookie, zéro traqueur, zéro base de données.',
    tags: ['Node.js', 'Markdown', 'RSS', 'GitHub Pages'],
    meta: 'Node.js · statique · GitHub Pages',
    logo: 'logo.svg',
    wideLogo: true,
    href: 'https://github.com/arielbaz/arielbaz.github.io',
    links: [
      { label: 'Code source', href: 'https://github.com/arielbaz/arielbaz.github.io' },
      { label: 'Voir le site', href: '/', internal: true },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* Icônes SVG                                                                 */
/* -------------------------------------------------------------------------- */
const STROKE = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
const ICONS = {
  shield: `<path d="M12 3 4.5 6v6c0 4.6 3.2 7.8 7.5 9 4.3-1.2 7.5-4.4 7.5-9V6L12 3Z" ${STROKE}/><path d="m9 12 2.2 2.2L15.5 10" ${STROKE}/>`,
  globe: `<circle cx="12" cy="12" r="8.5" ${STROKE}/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.3 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.3-3.6-8.5S9.6 5.9 12 3.5Z" ${STROKE}/>`,
  lock: `<rect x="4.8" y="10.5" width="14.4" height="10" rx="2.6" ${STROKE}/><path d="M8.4 10.5V8a3.6 3.6 0 0 1 7.2 0v2.5" ${STROKE}/><circle cx="12" cy="15.5" r="1.3" ${STROKE}/>`,
  folder: `<path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h3.4l1.8 2.2h7.8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7.5Z" ${STROKE}/><path d="M9 13.5h6M12 10.5v6" ${STROKE}/>`,
  camera: `<rect x="3.2" y="6.8" width="17.6" height="12.4" rx="2.6" ${STROKE}/><circle cx="12" cy="13" r="3.4" ${STROKE}/><path d="M8.5 6.8 9.8 4.6h4.4l1.3 2.2" ${STROKE}/>`,
  text: `<path d="M6 4.5h12M12 4.5v15M8.5 19.5h7" ${STROKE}/>`,
  mic: `<rect x="9" y="3.2" width="6" height="11" rx="3" ${STROKE}/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6" ${STROKE}/>`,
  book: `<path d="M4 5.2A1.7 1.7 0 0 1 5.7 3.5H11v16.8H5.7A1.7 1.7 0 0 0 4 22V5.2Z" ${STROKE}/><path d="M20 5.2a1.7 1.7 0 0 0-1.7-1.7H13v16.8h5.3A1.7 1.7 0 0 1 20 22V5.2Z" ${STROKE}/><path d="M7 8h1.6M15.4 8H17" ${STROKE}/>`,
  usb: `<path d="M12 21V5M12 5l-2.6 2.8M12 5l2.6 2.8" ${STROKE}/><rect x="9.4" y="12.5" width="5.2" height="4" rx="1" ${STROKE}/><path d="M6 16.5V13l2-1M18 15.5V12l-2-1" ${STROKE}/>`,
  eye: `<path d="M2.6 12S6 5.8 12 5.8 21.4 12 21.4 12 18 18.2 12 18.2 2.6 12 2.6 12Z" ${STROKE}/><circle cx="12" cy="12" r="3.1" ${STROKE}/>`,
  'eye-off': `<path d="M3 3l18 18" ${STROKE}/><path d="M10.6 6.1A9.9 9.9 0 0 1 12 6c6 0 9.4 6 9.4 6a17 17 0 0 1-3 3.6M6.4 7.5A16.6 16.6 0 0 0 2.6 12S6 18 12 18a9.7 9.7 0 0 0 4.1-.9" ${STROKE}/><path d="M9.9 10a3 3 0 0 0 4.2 4.2" ${STROKE}/>`,
  wifi: `<path d="M2.5 9.2a14 14 0 0 1 19 0M5.8 12.6a9.4 9.4 0 0 1 12.4 0M9 16a4.7 4.7 0 0 1 6 0" ${STROKE}/><circle cx="12" cy="19.2" r="1.1" fill="currentColor" stroke="none"/>`,
  phone: `<rect x="6.5" y="2.8" width="11" height="18.4" rx="2.8" ${STROKE}/><path d="M10.6 5.6h2.8" ${STROKE}/><path d="M15.6 12.4c-.5 3-3 5.2-6 5.4" ${STROKE} opacity=".55"/>`,
  image: `<rect x="3.2" y="4.8" width="17.6" height="14.4" rx="2.6" ${STROKE}/><circle cx="8.6" cy="9.8" r="1.6" ${STROKE}/><path d="m4.4 17 4.6-4.4 3.3 3 2.5-2.2 4.2 4" ${STROKE}/>`,
  breach: `<path d="M12 3.2 3.6 6.6v5.6c0 4.6 3.4 7.6 8.4 8.9 5-1.3 8.4-4.3 8.4-8.9V6.6L12 3.2Z" ${STROKE}/><path d="M12 8.6v4.2" ${STROKE}/><circle cx="12" cy="16" r=".9" fill="currentColor" stroke="none"/>`,
  clipboard: `<rect x="5.6" y="4.6" width="12.8" height="16.2" rx="2.4" ${STROKE}/><path d="M9.4 4.6V3.4h5.2v1.2" ${STROKE}/><path d="M9 10h6M9 13.6h6M9 17.2h3.6" ${STROKE}/>`,
  sim: `<path d="M6.4 3.6h7.2l4 4v12.8H6.4V3.6Z" ${STROKE}/><rect x="9.6" y="11" width="4.8" height="5.2" rx="1" ${STROKE}/>`,
  layers: `<path d="m12 3.4 8.4 4.4L12 12.2 3.6 7.8 12 3.4Z" ${STROKE}/><path d="m3.6 12.2 8.4 4.4 8.4-4.4M3.6 16.6l8.4 4.4 8.4-4.4" ${STROKE}/>`,
  search: `<circle cx="11" cy="11" r="6.4" ${STROKE}/><path d="m20 20-4.4-4.4" ${STROKE}/>`,
  arrow: `<path d="M4 12h15M13 5.5 19.5 12 13 18.5" ${STROKE}/>`,
  'arrow-up-right': `<path d="M7 17 17 7M9 7h8v8" ${STROKE}/>`,
  whatsapp: `<path d="M20.5 11.6a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.6-4.4A8.4 8.4 0 1 1 20.5 11.6Z" ${STROKE}/><path d="M8.8 8.1c-.3.1-.8.5-.8 1.4 0 2 2.6 5 5.5 5.6 1.3.3 1.9-.1 2.3-.5.3-.4.5-1 .3-1.2l-1.3-.7c-.2-.1-.5 0-.7.2l-.5.6c-.2.2-.4.2-.6.1-.7-.3-2.3-1.6-2.7-2.4-.1-.2 0-.4.2-.5l.6-.5c.2-.2.2-.4.1-.6l-.7-1.4c-.2-.3-.5-.3-.8-.2Z" ${STROKE}/>`,
  rss: `<path d="M5 19a1 1 0 1 0 0-.01" ${STROKE}/><path d="M4.5 11.5A8 8 0 0 1 12.5 19.5M4.5 5a14.5 14.5 0 0 1 14.5 14.5" ${STROKE}/>`,
  linkedin: `<rect x="3.5" y="3.5" width="17" height="17" rx="3.2" ${STROKE}/><path d="M8.2 10.4V16M8.2 7.9v.1M11.8 16v-3.3a2.1 2.1 0 0 1 4.2 0V16M11.8 10.4V16" ${STROKE}/>`,
  github: `<path d="M9.2 20.4v-2.6c-2.7.6-3.4-1.2-3.4-1.2-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 0 1.5 1 1.5 1 .9 1.5 2.4 1.1 3 .8.1-.7.4-1.1.7-1.4-2.2-.2-4.5-1.1-4.5-4.9 0-1.1.4-2 1-2.7-.1-.2-.4-1.3.1-2.6 0 0 .8-.3 2.7 1a9.3 9.3 0 0 1 4.9 0c1.9-1.3 2.7-1 2.7-1 .5 1.3.2 2.4.1 2.6.6.7 1 1.6 1 2.7 0 3.8-2.3 4.7-4.5 4.9.4.3.7.9.7 1.9v3.1" ${STROKE}/>`,
  link: `<path d="M10 13.8a4.2 4.2 0 0 0 6 0l2.6-2.6a4.2 4.2 0 0 0-6-6l-1.5 1.5" ${STROKE}/><path d="M14 10.2a4.2 4.2 0 0 0-6 0L5.4 12.8a4.2 4.2 0 0 0 6 6l1.5-1.5" ${STROKE}/>`,
  clock: `<circle cx="12" cy="12" r="8.4" ${STROKE}/><path d="M12 7.6V12l3 1.8" ${STROKE}/>`,
  sun: `<circle cx="12" cy="12" r="4.2" ${STROKE}/><path d="M12 2.6v2M12 19.4v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.6 12h2M19.4 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" ${STROKE}/>`,
  plus: `<path d="M12 5v14M5 12h14" ${STROKE}/>`,
  laptop: `<rect x="4.5" y="5" width="15" height="10.5" rx="1.8" ${STROKE}/><path d="M2.5 19h19" ${STROKE}/>`,
  megaphone: `<path d="M3.5 10.5v3a1 1 0 0 0 1 1H7l7.5 4V5.5L7 9.5H4.5a1 1 0 0 0-1 1Z" ${STROKE}/><path d="M18 9.2a4.2 4.2 0 0 1 0 5.6M7 14.5l1.3 4.5h2.4" ${STROKE}/>`,
  home: `<path d="M4 11 12 4l8 7v8.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5Z" ${STROKE}/><path d="M10 21v-5.5h4V21" ${STROKE}/>`,
  /* Clé : tracé de l'icône « tool » de Feather Icons (MIT, © Cole Bemis). */
  wrench: `<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" ${STROKE}/>`,
  chip: `<rect x="7" y="7" width="10" height="10" rx="2" ${STROKE}/><path d="M10 3.5v3M14 3.5v3M10 17.5v3M14 17.5v3M3.5 10h3M3.5 14h3M17.5 10h3M17.5 14h3" ${STROKE}/>`,
  bike: `<circle cx="6" cy="17" r="3.2" ${STROKE}/><circle cx="18" cy="17" r="3.2" ${STROKE}/><path d="m9 17 3-7h4M12 10l3.5 7M14 7h3" ${STROKE}/>`,
  music: `<path d="M9 18V5l10-2v13" ${STROKE}/><circle cx="6.5" cy="18" r="2.6" ${STROKE}/><circle cx="16.5" cy="16" r="2.6" ${STROKE}/>`,
  code: `<path d="m8.5 8-4.5 4 4.5 4M15.5 8l4.5 4-4.5 4M13.5 5l-3 14" ${STROKE}/>`,
  heart: `<path d="M12 20s-7.5-4.4-7.5-9.6A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 7.5 2.8C19.5 15.6 12 20 12 20Z" ${STROKE}/>`,
  check: `<path d="m5 12.5 4.5 4.5L19 7" ${STROKE}/>`,
};

function icon(name, cls = '') {
  const body = ICONS[name] || ICONS.layers;
  return `<svg viewBox="0 0 24 24" aria-hidden="true"${cls ? ` class="${cls}"` : ''}>${body}</svg>`;
}


/* -------------------------------------------------------------------------- */
/* Plateformes                                                                */
/* -------------------------------------------------------------------------- */
const APPLE = `<path d="M16.4 12.6c0-2 1.6-3 1.7-3-.9-1.4-2.3-1.5-2.8-1.6-1.2-.1-2.3.7-2.9.7-.6 0-1.5-.7-2.5-.7-1.3 0-2.5.8-3.2 2-1.4 2.4-.4 6 1 8 .7 1 1.4 2 2.4 2 1 0 1.3-.6 2.5-.6s1.5.6 2.5.6 1.7-.9 2.3-1.9c.7-1 1-2 1-2.1-.1 0-2-.8-2-3.3Z"/><path d="M14.6 6.6c.5-.6.9-1.5.8-2.4-.8.1-1.8.5-2.4 1.2-.5.6-.9 1.5-.8 2.3.9.1 1.8-.5 2.4-1.1Z"/>`;
const LAPTOP = (inner) => `<rect x="2.9" y="4.2" width="18.2" height="11.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M1.4 17.4h21.2l-1.3 1.9H2.7Z" fill="currentColor"/>${inner}`;
const PHONE = (inner) => `<rect x="6.4" y="2.3" width="11.2" height="19.4" rx="2.8" fill="none" stroke="currentColor" stroke-width="1.5"/>${inner}`;

const PLATFORMS = {
  mac: {
    label: 'macOS', cls: 'plat-mac',
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true">${LAPTOP(`<g transform="translate(7.9 6.2) scale(0.34)" fill="currentColor">${APPLE}</g>`)}</svg>`,
  },
  windows: {
    label: 'Windows', cls: 'plat-win',
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true">${LAPTOP(`<g fill="currentColor"><rect x="9.1" y="7.3" width="3" height="3" rx="0.35"/><rect x="12.6" y="7.3" width="3" height="3" rx="0.35"/><rect x="9.1" y="10.8" width="3" height="3" rx="0.35"/><rect x="12.6" y="10.8" width="3" height="3" rx="0.35"/></g>`)}</svg>`,
  },
  android: {
    label: 'Android', cls: 'plat-android',
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true">${PHONE(`<g fill="currentColor"><rect x="8.4" y="10.1" width="7.2" height="4.5" rx="1.3"/><path d="M9.4 9.9 8.5 8.3M14.6 9.9l.9-1.6" stroke="currentColor" stroke-width="0.9" fill="none" stroke-linecap="round"/><circle cx="10.4" cy="12.1" r="0.55" fill="#fff"/><circle cx="13.6" cy="12.1" r="0.55" fill="#fff"/></g>`)}</svg>`,
  },
  ios: {
    label: 'iPhone / iPad', cls: 'plat-ios',
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true">${PHONE(`<g transform="translate(8.4 8.2) scale(0.3)" fill="currentColor">${APPLE}</g>`)}</svg>`,
  },
  chrome: {
    label: 'Extension Chrome', cls: 'plat-chrome',
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 5.5A1.5 1.5 0 0 1 5.5 4h4.2v2.1a1.7 1.7 0 1 0 3.4 0V4h4.2A1.5 1.5 0 0 1 19 5.5v4.2h-2.1a1.7 1.7 0 1 0 0 3.4H19v4.2a1.5 1.5 0 0 1-1.5 1.5h-4.2v-2.1a1.7 1.7 0 1 0-3.4 0v2.1H5.5A1.5 1.5 0 0 1 4 17.7v-4.2h2.1a1.7 1.7 0 1 0 0-3.4H4Z"/></svg>`,
  },
  web: {
    label: 'Dans le navigateur', cls: 'plat-web',
    svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3.6 12h16.8M12 3.6c2.4 2.4 3.6 5.3 3.6 8.4s-1.2 6-3.6 8.4c-2.4-2.4-3.6-5.3-3.6-8.4S9.6 6 12 3.6Z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`,
  },
};

const PLAT_ORDER = ['windows', 'mac', 'ios', 'android', 'chrome', 'web'];

function platforms(post) {
  const list = Array.isArray(post.platforms)
    ? post.platforms.filter((k) => PLATFORMS[k]).sort((a, b) => PLAT_ORDER.indexOf(a) - PLAT_ORDER.indexOf(b))
    : [];
  if (!list.length) return '';
  const names = list.map((k) => PLATFORMS[k].label).join(', ');
  return `<span class="platforms" role="img" aria-label="Compatible : ${esc(names)}" title="Compatible : ${esc(names)}">${list
    .map((k) => `<span class="plat ${PLATFORMS[k].cls}" aria-hidden="true">${PLATFORMS[k].svg}</span>`)
    .join('')}</span>`;
}


/* -------------------------------------------------------------------------- */
/* Traductions                                                                */
/* -------------------------------------------------------------------------- */
const TRANSLATIONS = { bitchat: ['en', 'he'] };
const LANG_META = {
  fr: { short: 'FR', dir: 'ltr', locale: 'fr_FR', label: 'Français' },
  en: { short: 'EN', dir: 'ltr', locale: 'en_US', label: 'English' },
  he: { short: 'HE', dir: 'rtl', locale: 'he_IL', label: 'עברית' },
};
const LANG_STRINGS = {
  en: { back: 'Back to all articles', readIn: 'Read in', source: 'Official site', journal: 'The journal', min: 'min read' },
  he: { back: 'חזרה לכל הכתבות', readIn: 'לקריאה ב', source: 'האתר הרשמי', journal: 'הכתבות', min: 'דקות קריאה' },
};

function loadTranslation(slug, lang) {
  const file = path.join(ROOT, 'content', 'i18n', `${slug}.${lang}.md`);
  if (!fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return null;
  const meta = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([a-zA-Z_]+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].replace(/^["']|["']$/g, '');
  }
  return { title: meta.title || '', excerpt: meta.excerpt || '', html: markdown(m[2].trim()) };
}

function langSwitch(post, current) {
  const langs = ['fr', ...(TRANSLATIONS[post.slug] || [])];
  return `<div class="lang-switch" role="group" aria-label="Langue">${langs.map((l) => {
    const href = l === 'fr' ? `/articles/${post.slug}.html` : `/${l}/articles/${post.slug}.html`;
    return l === current
      ? `<span aria-current="true">${LANG_META[l].short}</span>`
      : `<a href="${href}" hreflang="${l}" lang="${l}" title="${LANG_META[l].label}">${LANG_META[l].short}</a>`;
  }).join('')}</div>`;
}

function translatedArticlePage(post, lang) {
  const t = loadTranslation(post.slug, lang);
  if (!t) return null;
  const L = LANG_META[lang];
  const T = LANG_STRINGS[lang] || LANG_STRINGS.en;
  const url = `/${lang}/articles/${post.slug}.html`;
  const title = `${t.title} — ${SITE.name}`;
  const alts = ['fr', ...(TRANSLATIONS[post.slug] || [])]
    .map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE.url}${l === 'fr' ? '' : '/' + l}/articles/${post.slug}.html">`)
    .join('\n');
  const extra = `${alts}\n<link rel="alternate" hreflang="x-default" href="${SITE.url}/articles/${post.slug}.html">`;
  return head({ title, description: t.excerpt, url, image: `/assets/img/cards/${post.slug}.jpg`, type: 'article', lang, dir: L.dir, locale: L.locale, extra }) + `
<div class="lang-page">
  <header class="lang-top">
    <a class="brand" href="/"><img src="/assets/img/logo.svg" alt="${SITE.name}" width="100" height="27"></a>
    ${langSwitch(post, lang)}
  </header>
  <article class="lang-article">
    <span class="pill" data-cat="${esc(post.category)}">${esc(post.category)}</span>
    <h1>${esc(t.title)}</h1>
    <p class="dek">${esc(t.excerpt)}</p>
    <img class="lang-hero" src="/assets/img/cards/${post.slug}.jpg" alt="" width="1600" height="900">
    <div class="article-body lang-body">${t.html}</div>
    ${post.source ? `<div class="source-box"><div><div class="k">${T.source}</div><div class="v">${esc(post.sourceLabel || post.source)}</div></div><a class="btn btn-primary" href="${post.source}" target="_blank" rel="noopener">${SITE.name} ${icon('arrow-up-right')}</a></div>` : ''}
    <div class="lang-foot">
      <a class="link-arrow" href="/${lang}/">← ${T.back}</a>
      <a class="link-arrow" href="${SITE.whatsapp}" target="_blank" rel="noopener">WhatsApp ${icon('arrow-up-right')}</a>
    </div>
  </article>
</div>
<script src="/assets/js/app.js" defer></script>
</body>
</html>`;
}

/* Cartes des articles traduits (pour les accueils en anglais et en hébreu). */
function translatedCards(lang) {
  return Object.keys(TRANSLATIONS).filter((slug) => (TRANSLATIONS[slug] || []).includes(lang)).map((slug) => {
    const post = posts.find((p) => p.slug === slug);
    const t = loadTranslation(slug, lang);
    if (!post || !t) return '';
    return `<a class="post-card" href="/${lang}/articles/${slug}.html">
      <div class="card-art ${post.cat.art}">${artVisual(post)}</div>
      <div class="card-body">
        <div class="card-meta"><span class="pill" data-cat="${esc(post.category)}">${esc(post.category)}</span><span>${fmtDate(post.date)}</span></div>
        <h3>${esc(t.title)}</h3>
        <p>${esc(t.excerpt)}</p>
      </div>
    </a>`;
  }).join('');
}

function langIndexPage(lang) {
  const L = LANG_META[lang];
  const T = LANG_STRINGS[lang] || LANG_STRINGS.en;
  const list = Object.keys(TRANSLATIONS).filter((slug) => (TRANSLATIONS[slug] || []).includes(lang));
  const labels = lang === 'he'
    ? { title: 'ARIBAZ — הכתבות', lede: 'מדריכים קצרים, כלים חינמיים ואינטרנט נקי יותר. בינתיים באנגלית ובעברית.', all: 'הכל' }
    : { title: 'ARIBAZ — Articles', lede: 'Short guides, free tools and a cleaner internet. Translated progressively.', all: 'All' };
  return head({ title: labels.title, description: labels.lede, url: `/${lang}/`, lang, dir: L.dir, locale: L.locale }) + `
<div class="lang-page">
  <header class="lang-top">
    <a class="brand" href="/"><img src="/assets/img/logo.svg" alt="${SITE.name}" width="100" height="27"></a>
    <div class="lang-switch"><a href="/" hreflang="fr" lang="fr">FR</a><span aria-current="true">${L.short}</span></div>
  </header>
  <article class="lang-article">
    <h1>${labels.title}</h1>
    <p class="dek">${labels.lede}</p>
    <div class="card-grid" style="margin-top:30px">
      ${list.map((slug) => {
        const post = posts.find((p) => p.slug === slug);
        const t = loadTranslation(slug, lang);
        if (!post || !t) return '';
        return `<a class="post-card" href="/${lang}/articles/${slug}.html">
          <div class="card-art ${post.cat.art}">${artVisual(post)}</div>
          <div class="card-body">
            <div class="card-meta"><span class="pill" data-cat="${esc(post.category)}">${esc(post.category)}</span><span>${fmtDate(post.date)}</span></div>
            <h3>${esc(t.title)}</h3>
            <p>${esc(t.excerpt)}</p>
          </div>
        </a>`;
      }).join('')}
    </div>
  </article>
</div>
<script src="/assets/js/app.js" defer></script>
</body>
</html>`;
}

/* -------------------------------------------------------------------------- */
/* Utilitaires                                                                */
/* -------------------------------------------------------------------------- */
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

function fmtDate(iso) {
  const d = new Date(iso + 'T12:00:00Z');
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
function rfcDate(iso) {
  return new Date(iso + 'T09:00:00Z').toUTCString();
}
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function stripTags(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

/* -------------------------------------------------------------------------- */
/* Markdown (sous-ensemble)                                                    */
/* -------------------------------------------------------------------------- */
function inline(md) {
  let s = esc(md);
  s = s.replace(/`([^`]+)`/g, (_, c) => `<code>${c}</code>`);
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|[^\s)]+)\)/g, (_, t, u) => {
    const ext = /^https?:/.test(u);
    return `<a href="${u}"${ext ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  return s;
}

function markdown(src) {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;
  let firstPara = true;

  const flushList = (ordered) => {
    const tag = ordered ? 'ol' : 'ul';
    const items = [];
    while (i < lines.length) {
      const line = lines[i];
      const m = ordered ? line.match(/^\s*\d+\.\s+(.*)$/) : line.match(/^\s*[-*]\s+(.*)$/);
      if (!m) break;
      items.push(`<li>${inline(m[1])}</li>`);
      i++;
    }
    out.push(`<${tag}>${items.join('')}</${tag}>`);
  };

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) { i++; continue; }

    // Encart / callout
    const tip = line.match(/^:::(\w+)\s*(.*)$/);
    if (tip) {
      const label = tip[2] || 'Le bon réflexe';
      i++;
      const buf = [];
      while (i < lines.length && !/^:::\s*$/.test(lines[i])) { buf.push(lines[i]); i++; }
      i++;
      const inner = buf.join('\n').split(/\n{2,}/).map((p) => `<p>${inline(p.replace(/\n/g, ' '))}</p>`).join('');
      out.push(`<div class="protip"><div class="label">${icon('check')}${esc(label)}</div>${inner}</div>`);
      continue;
    }

    if (/^\s*---+\s*$/.test(line)) { out.push('<hr>'); i++; continue; }

    const h = line.match(/^(#{2,3})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      out.push(`<h${level}>${inline(h[2])}</h${level}>`);
      i++;
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) { flushList(false); continue; }
    if (/^\s*\d+\.\s+/.test(line)) { flushList(true); continue; }

    if (/^\s*>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      out.push(`<blockquote>${markdown(buf.join('\n'))}</blockquote>`);
      continue;
    }

    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^(#{2,3}\s|:::|\s*[-*]\s|\s*\d+\.\s|>|---)/.test(lines[i])) {
      buf.push(lines[i].trim());
      i++;
    }
    if (buf.length) {
      const cls = firstPara ? ' class="lead"' : '';
      out.push(`<p${cls}>${inline(buf.join(' '))}</p>`);
      firstPara = false;
    }
  }
  return out.join('\n');
}

/* -------------------------------------------------------------------------- */
/* Lecture des articles                                                        */
/* -------------------------------------------------------------------------- */
function parsePost(file) {
  const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8').replace(/\r\n/g, '\n');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`Frontmatter manquant : ${file}`);
  const meta = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([a-zA-Z_]+):\s*(.*)$/);
    if (!kv) continue;
    let val = kv[2].trim();
    if (val.startsWith('[') && val.endsWith(']')) {
      val = val.slice(1, -1).split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    } else {
      val = val.replace(/^["']|["']$/g, '');
    }
    meta[kv[1]] = val;
  }
  const bodyMd = m[2].trim();
  const bodyHtml = markdown(bodyMd);
  const words = stripTags(bodyHtml).split(/\s+/).filter(Boolean).length;
  const cat = CATEGORIES.find((c) => c.name === meta.category) || CATEGORIES[0];
  return {
    ...meta,
    tags: Array.isArray(meta.tags) ? meta.tags : [],
    file,
    bodyHtml,
    bodyMd,
    words,
    readTime: Math.max(2, Math.round(words / 210)),
    cat,
  };
}

const posts = fs
  .readdirSync(POSTS_DIR)
  .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
  .map(parsePost)
  .sort((a, b) => (a.date < b.date ? 1 : -1));

if (!posts.length) throw new Error('Aucun article trouvé.');

/* -------------------------------------------------------------------------- */
/* Fragments de page                                                          */
/* -------------------------------------------------------------------------- */
const THEME_BOOT = `<script>(function(){try{var t=localStorage.getItem('aribaz-theme');var d=(t==='dark')?'dark':'light';document.documentElement.setAttribute('data-theme',d);document.documentElement.style.colorScheme=d;}catch(e){document.documentElement.setAttribute('data-theme','light');}})();</script>`;

function head({ title, description, url, image = '/assets/img/og.png', type = 'website', extra = '', lang = 'fr', dir = 'ltr', locale = 'fr_FR' }) {
  const full = url.startsWith('http') ? url : SITE.url + url;
  const ogImage = SITE.url + image;
  return `<!doctype html>
<html lang="${lang}" dir="${dir}" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${full}">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:locale" content="${locale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${full}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${ogImage}">
<meta name="author" content="${SITE.author}">
<link rel="icon" href="/assets/img/favicon.png" type="image/png" sizes="64x64">
<link rel="icon" href="/assets/img/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="${SITE.name} — Flux RSS" href="/feed.xml">
<link rel="stylesheet" href="/assets/css/style.css">
${THEME_BOOT}
${extra}
</head>
<body>`;
}

function nav(active, paths = { fr: '/', en: '/en/', he: '/he/' }) {
  const links = [
    ['/', 'Actus', 'home'],
    ['/#projets', 'Projets', 'projets'],
    ['/services.html', 'Services', 'services'],
    ['/contact.html', 'Contact', 'contact'],
    ['/apropos.html', 'À propos', 'apropos'],
  ];
  return `<a class="skip-link" href="#contenu">Aller au contenu</a>
<header class="nav">
  <div class="nav-inner">
      <button class="nav-toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="menu" aria-label="Ouvrir le menu">
        <svg class="i-menu" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        <svg class="i-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
        <span class="nav-toggle-label"><span class="l-open">Menu</span><span class="l-close">Fermer</span></span>
      </button>
    <a class="brand" href="/" aria-label="${SITE.name} — accueil">
      <img src="/assets/img/logo.svg" alt="${SITE.name}" width="100" height="27">
    </a>
    <nav class="nav-links" id="menu" aria-label="Navigation principale">
      ${links.map(([href, label, key]) => `<a href="${href}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`).join('\n      ')}
      <a class="nav-cta" href="${SITE.waDirect}?text=${encodeURIComponent(SITE.intro)}" target="_blank" rel="noopener"><span>Devis gratuit</span> ${icon('arrow-up-right', 'ico-inline')}</a>
    </nav>
    <div class="nav-actions">
      ${langSwitchHtml('fr', paths)}
      <a class="icon-btn" href="/feed.xml" aria-label="Flux RSS" title="Flux RSS">${icon('rss')}</a>
      <button class="icon-btn" type="button" data-theme-toggle aria-label="Changer de thème">${icon('sun')}</button>
    </div>
  </div>
</header>`;
}

function footer() {
  const cats = CATEGORIES.map((c) => `<a href="/#${c.slug}">${c.name}</a>`).join('');
  return `<footer class="footer">
  <div class="wrap">
    <div class="footer-top">
      <div class="footer-brand">
        <a class="brand" href="/"><img src="/assets/img/logo.svg" alt="${SITE.name}" width="104" height="32"></a>
        <p>Je fouille internet, parfois je trouve des trucs. Une sélection d'outils, de réglages et d'astuces testés, publiés deux à quatre fois par mois.</p>
      </div>
      <div class="footer-cols">
        <div class="footer-col">
          <h4>Explorer</h4>
          <a href="/">Toutes les actus</a>
          <a href="/#projets">Projets</a>
          <a href="/invitation.html">Invitation</a>
          <a href="/services.html">Services</a>
          <a href="/services/filtres/">AtGuard Filter</a>
          <a href="/apropos.html">À propos</a>
          <a href="/contact.html">Contact</a>
          <a href="/feed.xml">Flux RSS</a>
        </div>
        <div class="footer-col">
          <h4>Thèmes</h4>
          ${cats}
        </div>
        <div class="footer-col">
          <h4>Suivre</h4>
          <a href="${SITE.whatsapp}" target="_blank" rel="noopener">Chaîne WhatsApp</a>
          <a href="${SITE.waDirect}" target="_blank" rel="noopener">WhatsApp direct</a>
          <a href="mailto:${SITE.email}">${SITE.email}</a>
          <a href="${SITE.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
          <a href="${SITE.github}" target="_blank" rel="noopener">GitHub</a>
        </div>
      </div>
    </div>
    <div class="footer-word" aria-hidden="true">ARIBAZ</div>
    <div class="footer-bottom">
      <span>© ${new Date().getFullYear()} ${SITE.name}. Écrit et testé à la main.</span>
      <span><a href="/feed.xml">RSS</a> · <a href="${SITE.github}" target="_blank" rel="noopener">Code source</a></span>
    </div>
  </div>
</footer>
<a class="btn btn-wa wa-fab" href="${SITE.waDirect}?text=${encodeURIComponent(SITE.intro)}" target="_blank" rel="noopener" aria-label="Demander un devis sur WhatsApp">${icon('whatsapp')} Devis gratuit</a>`;
}

function artVisual(post) {
  if (!post.logo) return icon(post.icon);
  const full = LOGO_MANIFEST[post.logo] && LOGO_MANIFEST[post.logo].full;
  return `<span class="app-tile${full ? ' full' : ''}"><img src="/assets/img/logos/${post.logo}.png" alt="" loading="lazy" width="256" height="256"></span><span class="art-shine" aria-hidden="true"></span>`;
}

function card(post, { reveal = true, delay = 0 } = {}) {
  return `<a class="post-card${reveal ? ' reveal' : ''}" href="/articles/${post.slug}.html" data-post data-cat="${esc(post.category)}" data-search="${esc([post.title, post.excerpt, post.tags.join(' '), post.category].join(' '))}" style="transition-delay:${delay}ms">
  <div class="card-art ${post.cat.art}">${artVisual(post)}</div>
  <div class="card-body">
    <div class="card-meta"><span class="pill" data-cat="${esc(post.category)}">${esc(post.category)}</span><span>${fmtDate(post.date)}</span></div>
    <h3>${esc(post.title)}</h3>
    <p>${esc(post.excerpt)}</p>
    <div class="card-foot"><span>${post.readTime} min de lecture</span><span class="card-end">${platforms(post)}<span class="go">Lire ${icon('arrow')}</span></span></div>
  </div>
</a>`;
}

function ctaBand() {
  return `<section class="section-tight"><div class="wrap">
  <div class="cta-band reveal">
    <h2>Les actus arrivent d'abord sur WhatsApp.</h2>
    <p>Deux à quatre publications par mois, sans spam : des outils gratuits, des réglages utiles et des astuces testées. Le site garde tout, la chaîne te prévient.</p>
    <div class="hero-actions" style="margin-bottom:0">
      <a class="btn btn-wa" href="${SITE.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')} Rejoindre la chaîne ARIBAZ</a>
      <a class="btn btn-ghost" href="/feed.xml">${icon('rss')} S'abonner par RSS</a>
    </div>
  </div>
</div></section>`;
}

function projectCard(p) {
  const dims = p.wideLogo ? 'width="305" height="78"' : 'width="256" height="256"';
  const links = p.links
    .map((l) => `<a href="${l.href}"${l.internal ? '' : ' target="_blank" rel="noopener"'}>${l.label} ${icon('arrow-up-right')}</a>`)
    .join('');
  const badge = p.badge ? `    <span class="proj-badge">${p.badge}</span>\n` : '';
  const note = p.note
    ? `    <p class="proj-note"><span class="proj-note-label">À savoir</span><span>${p.note}</span></p>\n`
    : '';
  return `<article class="proj${p.featured ? ' proj-featured' : ''} reveal">
  <div class="proj-art proj-art-${p.art}">
${badge}    <span class="proj-tile${p.wideLogo ? ' wide' : ''}${p.bare ? ' bare' : ''}"><img src="/assets/img/${p.logo}" ${dims} alt="" loading="lazy"></span>
  </div>
  <div class="proj-body">
    <span class="proj-kicker">${p.kicker}</span>
    <h3><a href="${p.href}"${p.href.startsWith('/') ? '' : ' target="_blank" rel="noopener"'}>${p.title}</a></h3>
    <p>${p.text}</p>
${note}    <ul class="proj-tags">${p.tags.map((t) => `<li>${t}</li>`).join('')}</ul>
    <div class="proj-foot">
      <span class="proj-meta">${p.meta}</span>
      <span class="proj-actions">${links}</span>
    </div>
  </div>
</article>`;
}

function projectsSection() {
  return `<section class="section" id="projets">
    <div class="wrap">
      <div class="section-head">
        <div><h2>Ce que je <span class="accent">construis</span></h2><p>Des outils libres, nés d\u2019un problème réel. Le code est sur GitHub ; ici, je raconte ce qu\u2019il fait.</p></div>
        <a class="link-arrow" href="${SITE.github}" target="_blank" rel="noopener">Tout sur GitHub ${icon('arrow-up-right')}</a>
      </div>
      <div class="proj-grid">
        ${PROJECTS.map(projectCard).join('\n        ')}
      </div>
    </div>
  </section>`;
}

/* -------------------------------------------------------------------------- */
/* Pages                                                                      */
/* -------------------------------------------------------------------------- */
const latest = posts.slice(0, 6);
const featured = posts.find((p) => p.featured === true || p.featured === 'true') || posts[0];
const others = latest.filter((p) => p !== featured).slice(0, 5);
const others_all = posts.filter((p) => p !== featured);

/* Données structurées de l'accueil : le site + l'activité locale (infos déjà publiques sur le site). */
function homeJsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE.url}/#site`,
        url: `${SITE.url}/`,
        name: SITE.name,
        description: SITE.description,
        inLanguage: 'fr',
        publisher: { '@id': `${SITE.url}/#business` },
      },
      {
        '@type': 'LocalBusiness',
        '@id': `${SITE.url}/#business`,
        name: SITE.name,
        url: `${SITE.url}/`,
        logo: `${SITE.url}/assets/img/logo.png`,
        image: `${SITE.url}/assets/img/og.png`,
        description: "Réparation électronique et micro-soudure, sites web, cartes de mariage numériques, DevOps et filtrage internet. Jérusalem et à distance.",
        telephone: SITE.phone,
        email: SITE.email,
        address: { '@type': 'PostalAddress', addressLocality: SITE.city, addressCountry: 'IL' },
        areaServed: [{ '@type': 'City', name: SITE.city }],
        knowsAbout: ['Réparation électronique', 'Micro-soudure', 'Création de sites web', 'DevOps', 'Filtrage internet', 'Sonorisation', 'Publicité en ligne', 'Vidéosurveillance', 'Infrastructure réseau'],
        sameAs: [SITE.whatsapp, SITE.github, SITE.linkedin],
      },
    ],
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

/* Bandeau défilant des logos des outils testés dans les articles. */
function logoStrip() {
  const tiles = posts.filter((p) => p.logo).map((p) => {
    const full = LOGO_MANIFEST[p.logo] && LOGO_MANIFEST[p.logo].full;
    const name = esc(String(p.title).split(/[:—]/)[0].trim());
    return `<a class="logo-tile${full ? ' full' : ''}" href="/articles/${p.slug}.html" title="${name}"><img src="/assets/img/logos/${p.logo}.png" alt="${name}" loading="lazy" width="64" height="64"></a>`;
  }).join('');
  return `<div class="logo-marquee"><div class="logo-track">${tiles}${tiles}</div></div>`;
}

function homePage() {
  const title = `${SITE.name} — Réparation électronique & services numériques à Jérusalem`;
  const desc = 'Réparation électronique, micro-soudure, sites web, vidéosurveillance et infrastructure réseau à Jérusalem et à distance. Plus des astuces tech testées à la main.';
  const ticker = ['Productivité', 'Sécurité', 'Filtrage', 'Alternatives', 'Mobile', 'Religion', 'Zéro pub', 'Zéro cookie', 'Open source', 'Sans abonnement'];
  const tickerHtml = ticker.map((t) => `<span>${t}</span><span class="sep">✦</span>`).join('');
  const body = `${nav('home', PATHS.home)}
<main id="contenu">
  <section class="hero">
    <div class="hero-bg" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span></div>
    <span class="hero-float f1" aria-hidden="true">${icon('wrench')} Réparer d'abord</span>
    <span class="hero-float f2" aria-hidden="true">${icon('check')} 0 cookie · 0 pub</span>
    <span class="hero-float f3" aria-hidden="true">${icon('code')} Open source</span>
    <div class="wrap">
      <a class="eyebrow" href="/articles/${posts[0].slug}.html"><span class="dot"></span>Nouvelle actu · ${fmtDate(posts[0].date)}<svg viewBox="0 0 24 24" aria-hidden="true" class="eyebrow-arrow"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
      <h1 class="display" style="max-width:20ch">
        <span class="line"><span>Testé. Cassé.</span></span>
        <span class="line"><span><span class="gradient-text">Réparé. Expliqué.</span></span></span>
      </h1>
      <p class="lede">Je fouille internet. Parfois je trouve des trucs. Des outils gratuits, des réglages précis et les pièges évités — testés avant d'atterrir ici.</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="/articles/${posts[0].slug}.html">Voir ce qui vient de sortir ${icon('arrow')}</a>
        <a class="btn btn-ghost" href="${SITE.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')} La chaîne WhatsApp</a>
      </div>
      <div class="hero-meta">
        <span>${icon('layers')} <b data-count-to="${posts.length}">0</b>&nbsp;actus publiées</span>
        <span>${icon('clock')} <b>2 à 4</b>&nbsp;par mois</span>
        <span>${icon('check')} <b>0</b>&nbsp;cookie, <b>0</b>&nbsp;pub</span>
        <span>${icon('heart')} <b>100&nbsp;%</b>&nbsp;passion</span>
      </div>
      <a class="scroll-cue" href="#journal" aria-label="Voir les actus"><span></span></a>
    </div>
  </section>

  <div class="marquee" aria-hidden="true"><div class="marquee-track">${tickerHtml}${tickerHtml}</div></div>

  <section class="section" style="padding-bottom:0">
    <div class="wrap">
      <div class="pf reveal">
        <div class="pf-body">
          <div class="pf-badges"><span class="pill">Produit phare</span><span class="pf-new">Bêta ouverte</span></div>
          <h2>AtGuard Filter</h2>
          <p class="pf-tag">Un internet propre, partout dans la maison.</p>
          <p>Il ne laisse passer que les sites autorisés. Le filtre tourne sur l'appareil lui-même : ta navigation ne transite par aucun serveur, ni les nôtres ni ceux d'un géant.</p>
          <ul class="pf-chips"><li>Android</li><li>Windows</li><li>Chrome · Edge · Brave</li><li>iPhone, iPad et Mac en préparation</li></ul>
          <div class="hero-actions" style="margin-bottom:0;justify-content:flex-start">
            <a class="btn btn-primary" href="/services/filtres/">Découvrir ${icon('arrow')}</a>
            <a class="btn btn-ghost" href="${FILTER_APP}/fr">Commencer — c'est gratuit</a>
          </div>
        </div>
        <div class="pf-art pf-logo" aria-hidden="true"><img src="/assets/img/atguard.svg" alt="" width="220" height="220"></div>
      </div>
    </div>
  </section>

  <section class="section" style="padding-block:6px 0">
    <div class="wrap">
      <p class="logos-label">Outils testés et passés au crible ici</p>
      ${logoStrip()}
    </div>
  </section>

  <section class="section" data-featured-section>
    <div class="wrap">
      <div class="section-head">
        <div><h2>Le dossier <span class="accent">du moment</span></h2><p>Si tu ne lis qu'une chose cette semaine, prends celle-là.</p></div>
        <a class="link-arrow" href="#journal">Parcourir ${icon('arrow')}</a>
      </div>
      <a class="featured reveal" href="/articles/${featured.slug}.html">
        <div class="card-art ${featured.cat.art}">${artVisual(featured)}</div>
        <div class="featured-body">
          <div class="card-meta"><span class="pill" data-cat="${esc(featured.category)}">${esc(featured.category)}</span><span>${fmtDate(featured.date)}</span><span>${featured.readTime} min</span></div>
          <h3>${esc(featured.title)}</h3>
          <p>${esc(featured.excerpt)}</p>
          <div class="featured-foot">
            <span class="link-arrow">Lire l'article ${icon('arrow')}</span>
            ${platforms(featured)}
          </div>
        </div>
      </a>
    </div>
  </section>

  <section class="section" id="journal" style="padding-top:0">
    <div class="wrap">
      <div class="section-head">
        <div><h2>Toutes les <span class="accent">actus</span></h2><p>${posts.length} fiches pratiques. Un problème du quotidien, une réponse en cinq minutes.</p></div>
        <span class="result-count" data-count>${posts.length} articles</span>
      </div>
      <div class="toolbar">
        <div class="search">
          ${icon('search')}
          <input type="search" data-search placeholder="Rechercher un outil, un thème…" aria-label="Rechercher un article" autocomplete="off">
        </div>
        <div class="chips" role="group" aria-label="Filtrer par thème">
          <button class="chip" type="button" data-filter="Tous" data-slug="tous" aria-pressed="true">Tous</button>
          ${CATEGORIES.map((c) => `<button class="chip" type="button" data-filter="${esc(c.name)}" data-slug="${c.slug}" aria-pressed="false">${esc(c.name)}</button>`).join('')}
        </div>
      </div>
      <div class="card-grid">
        ${others_all.map((p, i) => card(p, { delay: i * 30 })).join('\n        ')}
      </div>
      <div class="empty-state" data-empty hidden>Aucun article ne correspond à cette recherche. Essaie un autre mot-clé.</div>
    </div>
  </section>

  <section class="section section-soft">
    <div class="wrap">
      <div class="section-head">
        <div><h2>Six tiroirs, <span class="accent">pas un de plus.</span></h2><p>Gagner du temps, fermer la porte, filtrer la maison, quitter les géants, régler ton téléphone, nourrir sa pratique.</p></div>
      </div>
      <div class="value-grid">
        ${CATEGORIES.map((c) => {
          const n = posts.filter((p) => p.category === c.name).length;
          return `<a class="value reveal" href="/#${c.slug}" style="text-decoration:none;color:inherit">
            <div class="ico" style="background:var(--bg-soft)">${icon(iconForCat(c.name))}</div>
            <h3>${c.name}</h3>
            <p>${c.blurb}</p>
            <p style="margin-top:12px;font-size:12.5px;color:var(--ink-faint)">${n} article${n > 1 ? 's' : ''}</p>
          </a>`;
        }).join('\n        ')}
      </div>
    </div>
  </section>

  ${projectsSection()}

  <section class="section" style="padding-top:0">
    <div class="wrap">
      <div class="cta-band reveal" style="background:linear-gradient(120deg,#0a1220,#131b33 55%,#1b1030)">
        <h2>Un truc cassé ? Un site à lancer ?</h2>
        <p>Réparation, micro-soudure, sites web, cartes de mariage, filtrage, DevOps. Le même soin que dans les articles, appliqué à ton matériel.</p>
        <div class="hero-actions" style="margin-bottom:0">
          <a class="btn btn-primary" href="/services.html">Voir les services ${icon('arrow')}</a>
          <a class="btn btn-ghost" href="/services.html#contact">Demander un devis</a>
        </div>
      </div>
    </div>
  </section>

  ${ctaBand()}
</main>
${footer()}
<script src="/assets/js/app.js" defer></script>
</body>
</html>`;
  return head({ title, description: desc, url: '/', extra: `${homeJsonLd()}\n${hreflangLinks(SITE.url, PATHS.home)}` }) + body;
}

function iconForCat(name) {
  const map = { Productivité: 'boltless', Sécurité: 'shield', Filtrage: 'eye', Alternatives: 'layers', Mobile: 'phone', Religion: 'book' };
  const v = map[name];
  return ICONS[v] ? v : (name === 'Productivité' ? 'clipboard' : 'layers');
}

function articlesPage() {
  return `<!doctype html>
<html lang="fr" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Toutes les actus — ${SITE.name}</title>
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="${SITE.url}/">
<meta http-equiv="refresh" content="0; url=/">
<script>if(location.hash)location.replace("/"+location.hash);</script>
<style>
  body { margin:0; min-height:100vh; display:grid; place-items:center; font-family:ui-sans-serif,-apple-system,"SF Pro Text",Helvetica,Arial,sans-serif; background:#fff; color:#1d1d1f; text-align:center; padding:24px; }
  @media (prefers-color-scheme: dark) { body { background:#000; color:#f5f5f7; } }
  img { height:38px; margin:0 auto 28px; }
  p { color:#6e6e73; font-size:15px; }
  a { color:#0071e3; }
</style>
</head>
<body>
  <div>
    <img src="/assets/img/logo.svg" alt="${SITE.name}">
    <p>Toutes les actus sont maintenant sur la page d'accueil.</p>
    <p><a href="/">Continuer vers ${SITE.name}</a></p>
  </div>
</body>
</html>`;
}

/* Schémas explicatifs ajoutés dans le corps de chaque article.
   Les images sont générées par tools/make-article-figures.py. */
const ARTICLE_FIGURES = {
  'ublock-origin': {
    alt: "Schéma : le navigateur demande une page, les listes bloquent les domaines publicitaires, la page s’affiche sans publicité.",
    caption: "Les listes de blocage agissent avant le rendu de la page : la publicité n’est jamais chargée.",
  },
  brave: {
    alt: "Schéma : le bouclier intégré de Brave arrête les pubs et les traqueurs avant l’affichage.",
    caption: "Le bouclier est intégré au navigateur : aucune extension n’est nécessaire.",
  },
  signal: {
    alt: "Schéma : le message est chiffré sur le téléphone, relayé par le serveur puis déchiffré par le destinataire.",
    caption: "Le chiffrement de bout en bout protège le contenu ; les métadonnées, elles, restent visibles du serveur.",
  },
  localsend: {
    alt: "Schéma : deux appareils sur le même Wi-Fi s’échangent un fichier directement, sans serveur.",
    caption: "Les deux appareils doivent être sur le même réseau local : les fichiers ne passent pas par internet.",
  },
  sharex: {
    alt: "Schéma : capture d’écran, retouche puis export dans ShareX.",
    caption: "Capture, retouche et export s’enchaînent dans la même fenêtre.",
  },
  onlyoffice: {
    alt: "Trois fichiers DOCX, XLSX et PPTX validés, face à un abonnement barré et à un prix de zéro euro.",
    caption: "Les formats .docx, .xlsx et .pptx sont ouverts directement, sans conversion forcée.",
  },
  handy: {
    alt: "Schéma : la voix est transcrite localement par l’IA puis insérée dans l’application active.",
    caption: "La transcription se fait sur l’appareil : aucun audio n’est envoyé à un service en ligne.",
  },
  notebooklm: {
    alt: "Schéma : des documents sont analysés par l’IA puis transformés en podcast audio.",
    caption: "Le podcast est construit uniquement à partir des sources déposées dans le carnet.",
  },
  'owc-copy-that': {
    alt: "Schéma : un iPhone copie sa galerie vers un disque USB branché, sans passer par iCloud.",
    caption: "Le câble fait le transfert ; iCloud n’est pas sollicité.",
  },
  'family-link': {
    alt: "Schéma : un compte enfant, des règles de temps d’écran puis le suivi depuis le téléphone parent.",
    caption: "Family Link se configure depuis le téléphone parent et s’applique au compte enfant.",
  },
  'dns-cloudflare': {
    alt: "Schéma : le DNS 1.1.1.3 filtre les requêtes de tous les appareils du réseau.",
    caption: "Le filtrage DNS s’applique à toutes les requêtes du réseau, avant le chargement des pages.",
  },
  'appels-wifi': {
    alt: "Schéma : un appel passe par le Wi-Fi et la box puis rejoint le réseau de l’opérateur.",
    caption: "L’appel passe par la box internet puis rejoint le réseau de l’opérateur.",
  },
  wizmage: {
    alt: "Schéma : les images d’une page sont floutées, puis révélées une par une au clic.",
    caption: "Chaque image est floutée individuellement jusqu’au clic.",
  },
  'nsfw-filter': {
    alt: "Schéma : une IA locale analyse les images dans le navigateur et les masque sans les envoyer.",
    caption: "L’analyse se fait dans le navigateur : les images ne sont pas téléversées.",
  },
  'have-i-been-pwned': {
    alt: "Schéma : une adresse e-mail est comparée aux fuites connues, puis un résultat s’affiche.",
    caption: "La vérification porte sur l’adresse e-mail, jamais sur le mot de passe.",
  },
  'presse-papiers': {
    alt: "Schéma : plusieurs copies sont conservées dans un historique puis collées au choix.",
    caption: "L’historique garde plusieurs entrées, mais reste local à la machine.",
  },
  esim: {
    alt: "Schéma : un QR code installe un profil eSIM dans le téléphone, sans carte plastique.",
    caption: "Le profil eSIM est téléchargé dans la puce intégrée ; aucune carte plastique n’est nécessaire.",
  },
  bitchat: {
    alt: "Schéma : un message passe de téléphone en téléphone par Bluetooth, sans serveur central.",
    caption: "Chaque téléphone peut relayer le message, jusqu’à sept sauts.",
  },
};

function articleFigure(slug) {
  const fig = ARTICLE_FIGURES[slug];
  if (!fig) return '';
  return `<figure class="article-figure">
  <button class="article-figure-zoom" type="button" data-figure-zoom data-caption="${esc(fig.caption)}" aria-label="Agrandir l’illustration explicative">
    <img src="/assets/img/articles/${slug}.svg" alt="${esc(fig.alt)}" width="1200" height="900" loading="lazy" decoding="async">
    <span class="zoom-hint">Agrandir</span>
  </button>
  <figcaption>${esc(fig.caption)}</figcaption>
</figure>`;
}

function articlePage(post, prev, next) {
  const related = posts.filter((p) => p !== post && p.category === post.category).slice(0, 3);
  const fill = posts.filter((p) => p !== post && p.category !== post.category && !related.includes(p)).slice(0, 3 - related.length);
  const rel = [...related, ...fill];
  const title = `${post.title} — ${SITE.name}`;
  const figure = articleFigure(post.slug);
  const bodyHtml = figure
    ? post.bodyHtml.replace(/(<h2\b[^>]*>)/, `${figure}\n$1`)
    : post.bodyHtml;
  const trans = TRANSLATIONS[post.slug] || [];
  const hreflang = [`<link rel="alternate" hreflang="fr" href="${SITE.url}/articles/${post.slug}.html">`]
    .concat(trans.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE.url}/${l}/articles/${post.slug}.html">`))
    .join('\n');
  const jsonld = `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.date,
    author: { '@type': 'Person', name: SITE.author },
    publisher: { '@type': 'Organization', name: SITE.name },
    mainEntityOfPage: `${SITE.url}/articles/${post.slug}.html`,
    articleSection: post.category,
    keywords: post.tags.join(', '),
  })}</script>`;

  return head({ title, description: post.excerpt, url: `/articles/${post.slug}.html`, type: 'article', image: `/assets/img/cards/${post.slug}.jpg`, extra: hreflang + '\n' + jsonld }) + `${nav('articles')}
<div class="progress" aria-hidden="true"></div>
<main id="contenu">
  <article>
    <header class="article-hero">
      <div class="wrap wrap-narrow">
        <div class="meta">
          <a class="pill" data-cat="${esc(post.category)}" href="/#${post.cat.slug}">${esc(post.category)}</a>
          <span>${fmtDate(post.date)}</span>
          <span>·</span>
          <span>${post.readTime} min de lecture</span>
          ${trans.length ? langSwitch(post, 'fr') : ''}
        </div>
        <h1>${esc(post.title)}</h1>
        <p class="dek">${esc(post.excerpt)}</p>
      </div>
      <div class="wrap">
        <figure class="article-art">
          <img src="/assets/img/cards/${post.slug}.jpg" alt="${esc(post.excerpt)}" width="1600" height="900">
        </figure>
      </div>
    </header>

    <div class="wrap">
      <div class="article-body">
        ${bodyHtml}
      </div>

      ${post.source ? `<div class="source-box">
        <div>
          <div class="k">Site officiel</div>
          <div class="v">${esc(post.sourceLabel || post.source.replace(/^https?:\/\//, ''))}</div>
        </div>
        <a class="btn btn-primary" href="${post.source}" target="_blank" rel="noopener">Ouvrir le site ${icon('arrow-up-right')}</a>
      </div>` : ''}

      ${post.platforms && post.platforms.length ? `<div class="article-plats"><span class="k">Disponible sur</span>${platforms(post)}</div>` : ''}

      <div class="article-footer">
        <div class="tags">
          ${post.tags.map((t) => `<span class="tag">#${esc(t)}</span>`).join('')}
        </div>
        <div class="share">
          <span class="muted" style="font-size:13px">Partager</span>
          <a class="icon-btn" href="https://wa.me/?text=${encodeURIComponent(post.title + ' ' + SITE.url + '/articles/' + post.slug + '.html')}" target="_blank" rel="noopener" aria-label="Partager sur WhatsApp">${icon('whatsapp')}</a>
          <button class="icon-btn" type="button" data-share="${SITE.url}/articles/${post.slug}.html" aria-label="Copier le lien">${icon('link')}</button>
        </div>
      </div>

      <nav class="post-nav" aria-label="Articles voisins">
        ${next ? `<a href="/articles/${next.slug}.html"><span class="dir">← Plus récent</span><span class="t">${esc(next.title)}</span></a>` : '<span></span>'}
        ${prev ? `<a class="next" href="/articles/${prev.slug}.html"><span class="dir">Plus ancien →</span><span class="t">${esc(prev.title)}</span></a>` : '<span></span>'}
      </nav>
    </div>
  </article>

  <section class="section">
    <div class="wrap">
      <div class="section-head">
        <div><h2>À lire ensuite</h2><p>Dans le même esprit.</p></div>
        <a class="link-arrow" href="/">Toutes les actus ${icon('arrow')}</a>
      </div>
      <div class="card-grid">${rel.map((p) => card(p, { reveal: false })).join('')}</div>
    </div>
  </section>

  ${ctaBand()}
</main>
${footer()}
<script src="/assets/js/app.js" defer></script>
</body>
</html>`;
}


/* -------------------------------------------------------------------------- */
/* Services                                                                    */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/* Détails des services (fiches)                                              */
/* -------------------------------------------------------------------------- */
const SLUG = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const SERVICE_DETAILS = {
  'Réparation ordinateur & Mac': {
    detail: "Diagnostic complet avant toute intervention : alimentation, disque, mémoire, écran, nappe, oxydation. On remplace ce qui est mort, on sauvegarde ce qui vit encore, et on teste sous charge avant de rendre la machine.",
    includes: ['Diagnostic détaillé et devis avant intervention', 'Remplacement SSD, RAM, batterie, écran', 'Sauvegarde préalable des données', 'Test de charge et vérification finale'],
    delai: '48 à 72 h selon les pièces',
  },
  'Micro-soudure & carte mère': {
    detail: "Quand la carte mère est déclarée morte, on regarde au microscope : composant manquant, piste coupée, connecteur arraché. Je répare au composant, pas au remplacement de carte.",
    includes: ['Diagnostic au composant, courts-circuits', 'Remplacement de connecteurs et de circuits', 'Reprise de pistes et de soudures', 'Test sous charge après réparation'],
    delai: '1 à 2 semaines selon les pièces',
  },
  'Électronique & mobilité électrique': {
    detail: "Vélos électriques, trottinettes, batteries : contrôleur qui chauffe, batterie qui coupe, écran muet. Diagnostic au multimètre et remplacement des éléments défaillants, sans tout jeter.",
    includes: ['Diagnostic contrôleur / batterie / capteurs', 'Montage double batterie et autonomie', 'Réparation de faisceaux et connecteurs', 'Personnalisation d\u2019affichages'],
    delai: '3 à 7 jours',
  },
  'Sites web & e-commerce': {
    detail: "Un site qui charge vite, se lit sur téléphone et que tu peux faire évoluer sans moi. Vitrine, boutique, multilingue — avec paiement et facturation quand il faut.",
    includes: ['Design et intégration sur mesure', 'WordPress / WooCommerce ou site statique', 'Paiement Stripe, facturation régionale', 'Prise en main pour modifier tes pages'],
    delai: '2 à 4 semaines',
  },
  'Cartes de mariage numériques': {
    detail: "Un lien unique et élégant qui remplace le PDF : les infos, le plan, le compte à rebours et les réponses en ligne. Aussi beau sur un téléphone que sur un grand écran.",
    includes: ['Design sur mesure : couleurs, typographie', 'RSVP adultes / enfants', 'Itinéraire Waze et Google Maps', 'Aperçu soigné au partage WhatsApp'],
    delai: '5 à 10 jours',
  },
  'Technicien son': {
    detail: "Sonorisation d\u2019événement, captation de voix, nettoyage et mixage. Le bon son est celui qu\u2019on ne remarque pas — jusqu\u2019au moment où il porte la salle.",
    includes: ['Sonorisation de salle ou d\u2019extérieur', 'Captation et montage', 'Nettoyage de bruit, égalisation, mixage', 'Livraison de fichiers prêts à diffuser'],
    delai: 'selon l\u2019événement',
  },
  'Automatisation & scripts': {
    detail: "Tout ce que tu fais trois fois par semaine peut être fait par une machine. Sauvegardes, synchronisation, renommage, extraction : on l\u2019écrit une fois, ça tourne ensuite tout seul.",
    includes: ['Scripts bash / zsh', 'Sauvegardes planifiées et vérifiées', 'Synchronisation entre machines', 'Documentation de ce qui tourne'],
    delai: '2 à 5 jours',
  },
  'DevOps & auto-hébergement': {
    detail: "Proxmox, NAS, Docker : une infrastructure qui redémarre toute seule et dont les sauvegardes ont déjà été testées. Le genre de setup qu\u2019on oublie parce qu\u2019il ne tombe jamais.",
    includes: ['Installation Proxmox / OMV / Docker', 'Sauvegardes 3-2-1 et test de restauration', 'Monitoring et alertes', 'Documentation et accès complets'],
    delai: '1 à 2 semaines',
  },
  'Filtrage internet & contrôle parental': {
    detail: "DNS filtrants, contrôle parental, filtres d\u2019images : un web plus sain, sans transformer la maison en prison. On règle, on explique, et on vérifie que ça tient.",
    includes: ['Configuration DNS familiale', 'Family Link et contrôle parental', 'Filtres d\u2019images dans le navigateur', 'Réglages IPv4 et IPv6'],
    delai: '1 à 2 h',
  },
  'Infrastructure réseau & Wi-Fi': {
    detail: "Câblage, baie, 10 GbE, PoE et Wi-Fi maillé : la pièce du fond mérite aussi du bon débit. On mesure avant, on mesure après.",
    includes: ['Étude et câblage', 'Baie de brassage et switch PoE', 'Wi-Fi maillé et couverture réelle', 'Tests de débit et de latence'],
    delai: '1 à 3 jours',
  },
  'Installation de vidéosurveillance': {
    detail: "Caméras IP, enregistreur et accès à distance : on étudie les angles, on tire les câbles proprement, on configure tout, et tu peux regarder depuis ton téléphone.",
    includes: ['Étude des emplacements et des angles', 'Pose des caméras et câblage PoE', 'Enregistreur et stockage des vidéos', 'Accès à distance sur téléphone', 'Explication de l’utilisation'],
    delai: 'selon le chantier',
  },
  'Publicité dans Atguard': {
    detail: "Ton annonce s’affiche directement dans le logiciel Atguard, auprès de tous les utilisateurs de la version gratuite : des milliers de personnes chaque mois, au moment où elles utilisent l’outil. Le format et le tarif se calent sur ton besoin.",
    includes: ['Emplacement visible par tous les utilisateurs Free', 'Des milliers de vues chaque mois', 'Annonce adaptée au format du logiciel', 'Tarif et durée sur devis'],
    delai: 'selon la campagne',
  },
  'Conseil & audit': {
    detail: "Avant d\u2019acheter, demande. Un audit de trente minutes évite souvent trois cents euros de matériel inutile — et quelques mauvaises surprises.",
    includes: ['Choix de matériel adapté', 'Audit sauvegardes et sécurité', 'Détection d\u2019arnaques et de faux sites', 'Recommandations écrites'],
    delai: '48 h',
  },
};

function serviceDialog(it, family) {
  const slug = SLUG(it.title);
  const d = SERVICE_DETAILS[it.title] || { detail: it.text, includes: it.bullets, delai: 'sur devis' };
  const waText = encodeURIComponent('Bonjour ARIBAZ, je voudrais un devis pour : ' + it.title);
  return `<dialog class="svc-dialog" id="svc-${slug}" aria-labelledby="svc-${slug}-t" style="--brand:${family.color}">
  <div class="svc-dialog-inner">
    <button class="dlg-close" type="button" data-close aria-label="Fermer">✕</button>
    <span class="dlg-kicker" style="color:${family.color}">${esc(family.brand)}</span>
    <h3 id="svc-${slug}-t">${esc(it.title)}</h3>
    <p class="dlg-detail">${esc(d.detail)}</p>
    <h4>Ce qui est inclus</h4>
    <ul class="dlg-list">${d.includes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <div class="dlg-meta">
      <span>${icon('clock')} Délai : ${esc(d.delai)}</span>
      <span>${icon('check')} Devis gratuit</span>
    </div>
    ${it.href ? `<a class="dlg-link" href="${it.href}">${esc(it.hrefLabel || 'En savoir plus')} ${icon('arrow')}</a>` : ''}
    <div class="dlg-actions">
      <a class="btn btn-wa" href="${SITE.waDirect}?text=${waText}" target="_blank" rel="noopener">${icon('whatsapp')} Demander un devis</a>
      <a class="btn btn-ghost" href="mailto:${SITE.email}?subject=${encodeURIComponent('Devis — ' + it.title)}">Par email</a>
    </div>
  </div>
</dialog>`;
}

const SERVICES = [
  {
    brand: 'ARIBAZ Electronics', slug: 'electronics', color: '#0a84ff',
    chips: ['Micro-soudure', 'Diagnostic au composant', 'Multimètre', 'SSD · RAM', 'Batteries 48 V'],
    tagline: 'Le matériel, réparé au bon niveau.',
    desc: 'Du composant à la machine complète : diagnostic, micro-soudure, réparation. Ce qui peut être sauvé le sera.',
    items: [
      { icon: 'laptop', title: 'Réparation ordinateur & Mac', text: 'Diagnostic complet, SSD, RAM, batterie, écran, nappes. Sauvegarde des données incluse quand c\u2019est possible.', bullets: ['Diagnostic honnête, pas de devis à l\u2019aveugle', 'Récupération de données', 'Nettoyage & pâte thermique'] },
      { icon: 'chip', title: 'Micro-soudure & carte mère', text: 'Quand le devis officiel dit « irréparable », il reste souvent quelque chose à tenter.', bullets: ['Diagnostic au composant', 'Remplacement de connecteurs', 'Réparation d\u2019alimentations'] },
      { icon: 'bike', title: 'Électronique & mobilité électrique', text: 'Vélos électriques, contrôleurs, batteries, affichages : le même métier, avec du couple en plus.', bullets: ['Contrôleurs 48V', 'Double batterie & autonomie', 'Diagnostic de capteurs'] },
    ],
  },
  {
    brand: 'ARIBAZ Events', slug: 'events', color: '#bf5af2',
    chips: ['Faire-part digital', 'RSVP', 'Waze · Google Maps', 'Sonorisation', 'Mixage'],
    tagline: 'Les grands moments, en mieux.',
    desc: 'Invitations digitales, cartes de mariage, sonorisation : ce qui se voit et ce qui s\u2019entend, sans fausse note.',
    items: [
      { icon: 'heart', title: 'Cartes de mariage numériques', text: 'Un lien élégant, avec les infos, le plan et les réponses — plutôt qu\u2019un PDF illisible sur téléphone.', bullets: ['Design sur mesure', 'RSVP en ligne', 'Compte à rebours & plan'], href: '/invitation.html', hrefLabel: 'Voir la page Invitation' },
      { icon: 'music', title: 'Technicien son', text: 'Sonorisation d\u2019événement, captation, nettoyage et mixage de voix.', bullets: ['Sonorisation événement', 'Enregistrement & montage', 'Restauration audio'] },
    ],
  },
  {
    brand: 'ARIBAZ Web', slug: 'web', color: '#30b0c7',
    chips: ['WordPress', 'WooCommerce', 'Stripe', 'SEO', 'Bash · zsh · cron', 'Atguard'],
    tagline: 'Des sites qui tiennent debout.',
    desc: 'Vitrines, boutiques, outils internes, publicité en ligne : rapide, lisible, et modifiable sans moi.',
    items: [
      { icon: 'globe', title: 'Sites web & e-commerce', text: 'Vitrine, boutique, multilingue. Conçu pour être rapide, lisible et modifiable sans moi.', bullets: ['WordPress / WooCommerce', 'Paiement Stripe & facturation', 'Performance & SEO de base'] },
      { icon: 'code', title: 'Automatisation & scripts', text: 'Tout ce que tu fais trois fois par semaine peut être fait par une machine.', bullets: ['Bash / zsh / cron', 'Sauvegardes automatiques', 'Synchronisation de fichiers'] },
      { icon: 'megaphone', title: 'Publicité dans Atguard', text: 'Ton annonce affichée directement dans le logiciel Atguard, devant tous les utilisateurs de la version gratuite : des milliers de personnes chaque mois.', bullets: ['Visible par tous les utilisateurs Free', 'Des milliers de vues par mois', 'Tarif sur devis'] },
    ],
  },
  {
    brand: 'ARIBAZ Systems', slug: 'systems', color: '#ff9f0a',
    chips: ['Proxmox', 'OMV', 'Docker', '10 GbE · PoE', 'Wi-Fi maillé', 'Caméras IP', 'DNS filtrants'],
    tagline: 'L\u2019infrastructure qui ne se voit pas.',
    desc: 'Réseau, vidéosurveillance, sauvegardes, filtrage : ce qui doit tourner sans toi, et sans dépendre d\u2019un géant.',
    items: [
      { icon: 'layers', title: 'DevOps & auto-hébergement', text: 'Proxmox, NAS, Docker, sauvegardes : une infrastructure qui tient debout et se répare toute seule.', bullets: ['Proxmox / OMV / Docker', 'Sauvegardes 3-2-1 vérifiées', 'Monitoring & alertes'] },
      { icon: 'eye', title: 'Filtrage internet & contrôle parental', text: 'DNS, filtres d\u2019images, contrôle parental : un web plus sain, sans transformer la maison en prison.', bullets: ['DNS filtrants', 'Family Link & co.', 'Filtres navigateur'], href: '/services/filtres/', hrefLabel: 'Voir la page AtGuard Filter' },
      { icon: 'wifi', title: 'Infrastructure réseau & Wi-Fi', text: 'Du câble, du 10 GbE, du PoE, et un Wi-Fi qui couvre vraiment la pièce du fond.', bullets: ['Câblage & baie', 'SFP+ / PoE', 'Wi-Fi maillé'] },
      { icon: 'camera', title: 'Installation de vidéosurveillance', text: 'Caméras IP, enregistreur et accès à distance sur ton téléphone : une installation propre, câblée et configurée.', bullets: ['Caméras IP & enregistreur', 'Câblage PoE propre', 'Accès à distance sur téléphone'] },
      { icon: 'shield', title: 'Conseil & audit', text: 'Avant d\u2019acheter, demande. Ça coûte moins cher que de se tromper.', bullets: ['Choix de matériel', 'Audit sécurité & sauvegardes', 'Détection d\u2019arnaques'] },
    ],
  },
];

const FAQ_FR = [
  ['Le devis est-il vraiment gratuit ?', "Oui. Tu me décris le besoin, je te réponds avec un prix clair avant de commencer. Le prix annoncé est le prix payé ; si un imprévu change la donne, je te préviens avant de continuer, jamais après."],
  ['Où interviens-tu ?', "À Jérusalem sur place, et à distance pour le web, les systèmes, le réseau et le conseil : en France, en Israël, partout où il y a une connexion."],
  ['En combien de temps réponds-tu ?', "Je réponds moi-même, sous 24 h ouvrées. WhatsApp reste le canal le plus rapide : une photo, deux lignes, et on avance."],
  ["Et si ce n'est pas réparable ?", "Je te le dis franchement après le diagnostic. Quand le devis officiel dit « irréparable », il reste parfois quelque chose à tenter — mais je préfère ne pas facturer de l'espoir."],
  ['Mes données sont-elles protégées pendant une réparation ?', "La sauvegarde des données est incluse quand c'est possible. Et je documente ce que je fais, pour que tu ne dépendes pas de moi."],
  ['Quelles langues parles-tu ?', "Français, hébreu et anglais."],
  ['Comment passer une annonce dans Atguard ?', "Demande un devis : le format, la durée et le tarif se calent sur ton besoin. Ton annonce est visible par tous les utilisateurs de la version gratuite."],
];

function faqJsonLd(faq) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

function servicesPage() {
  const title = `Services — ${SITE.name}`;
  const desc = "Réparation, micro-soudure, sites web, cartes de mariage, sonorisation, DevOps, infrastructure réseau, vidéosurveillance, filtrage internet, publicité dans Atguard. Du travail propre, expliqué sans jargon.";
  const body = `${nav('services', PATHS.services)}
<main id="contenu">
  <section class="page-hero">
    <div class="wrap">
      <span class="eyebrow"><span class="dot"></span>Services</span>
      <h1 class="display" style="font-size:clamp(36px,6vw,64px);max-width:18ch">Un cerveau, <span class="gradient-text">dix doigts.</span></h1>
      <p class="lede" style="margin-inline:0;max-width:52ch">J'aime toucher à tout, je garde toujours espoir et je suis têtu : le trio idéal pour réparer des trucs. Ton besoin n'est pas dans la liste ? Écris quand même : c'est justement là que ça devient intéressant.</p>
      <div class="hero-meta" style="justify-content:flex-start">
        <span>${icon('check')} Jérusalem & à distance</span>
        <span>${icon('clock')} Réponse sous 24 h</span>
        <span>${icon('shield')} Devis gratuit</span>
      </div>
    </div>
  </section>

  <section class="section" style="padding-top:26px">
    <div class="wrap">
      ${SERVICES.map((f) => `<div class="family" id="${f.slug}" style="--brand:${f.color}">
        <div class="family-head">
          <span class="brand-dot" aria-hidden="true"></span>
          <div><span class="family-num">ARIBAZ</span><h2>${f.brand.replace('ARIBAZ ', '')}</h2></div>
        </div>
        <p><strong>${f.tagline}</strong> ${f.desc}</p>
        <ul class="pf-chips">${f.chips.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        <div class="svc-grid">
          ${f.items.map((it, i) => `<article class="svc reveal" style="--brand:${f.color};animation-delay:${i * 70}ms">
            <div class="svc-art">
              <span class="svc-tile">${icon(it.icon)}</span>
              <span class="svc-mini mini-a">${icon('clock')}</span>
              <span class="svc-mini mini-b">${icon('check')}</span>
            </div>
            <div class="svc-body">
              <span class="svc-brand">${f.brand}</span>
              <h3>${it.title}</h3>
              <p>${it.text}</p>
              <div class="svc-foot">
                <span>${it.href ? 'Produit maison' : 'Sur devis'}</span>
                <span style="display:inline-flex;align-items:center;gap:14px">
                  <a class="svc-more svc-open" href="${it.href || servicePath(SLUG, it)}">${it.href ? 'Découvrir' : 'Voir la page'} ${icon('arrow')}</a>
                </span>
              </div>
            </div>
          </article>`).join('')}
        </div>
      </div>`).join('\n      ')}
    </div>
  </section>

  <section class="section section-soft">
    <div class="wrap">
      <div class="section-head"><div><h2>Comment ça se passe</h2><p>Quatre étapes, aucune surprise.</p></div></div>
      <div class="steps">
        <div class="step"><h3>Tu racontes</h3><p>Une photo, un symptôme, une idée. Pas besoin de vocabulaire technique.</p></div>
        <div class="step"><h3>Je diagnostique</h3><p>Réponse rapide, devis clair, et la vérité si ce n'est pas réparable.</p></div>
        <div class="step"><h3>On avance</h3><p>Intervention, livraison, mise en ligne. Tu suis l'avancement.</p></div>
        <div class="step"><h3>Je reste là</h3><p>Les questions arrivent après. C'est normal, je réponds.</p></div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap wrap-narrow">
      <div class="section-head"><div><h2>Ce que je ne fais pas</h2><p>Autant le dire tout de suite.</p></div></div>
      <ul class="dont" style="padding:0">
        <li>${icon('check')}<span><b>Réparer à l'aveugle.</b> Pas de « ça sera la carte mère » sans test.</span></li>
        <li>${icon('check')}<span><b>Un devis surprise.</b> Le prix annoncé est le prix payé.</span></li>
        <li>${icon('check')}<span><b>Vendre du vent.</b> Si un antivirus suffit, je le dis.</span></li>
        <li>${icon('check')}<span><b>Te rendre dépendant.</b> Je documente ce que je fais.</span></li>
      </ul>
    </div>
  </section>

  <section class="section" id="faq" style="padding-top:0">
    <div class="wrap wrap-narrow">
      <div class="section-head"><div><h2>Questions fréquentes</h2><p>Les réponses avant que tu ne les poses.</p></div></div>
      <div class="inv-faq">
        ${FAQ_FR.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}
      </div>
    </div>
  </section>

  <section class="section" id="contact" style="padding-top:0">
    <div class="wrap">
      <div class="section-head"><div><h2>Parlons de ton projet</h2><p>Décris-moi le problème en deux lignes, je te dis si je peux aider.</p></div></div>
      <div class="contact-grid">
        <div class="contact-card wa">
          <h3>${icon('whatsapp')} WhatsApp — le plus rapide</h3>
          <p>Une photo du problème, deux lignes d'explication, et je te dis quoi faire. ${SITE.phone}</p>
          <a class="btn btn-wa" href="${SITE.waDirect}?text=${encodeURIComponent(SITE.intro)}" target="_blank" rel="noopener">Écrire sur WhatsApp ${icon('arrow-up-right')}</a>
        </div>
        <div class="contact-card">
          <h3>${icon('link')} Email</h3>
          <p>Pour un devis détaillé, des photos ou un cahier des charges. Réponse sous 24 h ouvrées.</p>
          <a class="btn btn-primary" href="mailto:${SITE.email}?subject=${encodeURIComponent('Demande de devis — ARIBAZ')}">${SITE.email}</a>
        </div>
      </div>
    </div>
  </section>

  ${ctaBand()}
</main>
${footer()}
<script src="/assets/js/app.js" defer></script>
</body>
</html>`;
  return head({ title, description: desc, url: '/services.html', extra: `${faqJsonLd(FAQ_FR)}\n${hreflangLinks(SITE.url, PATHS.services)}` }) + body;
}


/* -------------------------------------------------------------------------- */
/* AtGuard Filter — fiche service /services/filtres/                           */
/* -------------------------------------------------------------------------- */
/* L'application vit encore sur son URL Vercel provisoire (docs/RENOMMAGE-ARIBAZ.md).
   Le jour où elle passe sur un domaine définitif, seule cette constante change. */
const FILTER_APP = 'https://atguard.aribaz.com'; /* ancien domaine atfilter.aribaz.com : redirige ici */
const FILTER_REPO = 'https://github.com/arielbaz/Geder';

const FILTER_PLATFORMS = [
  { key: 'android', name: 'Android', state: 'Disponible' },
  { key: 'windows', name: 'Windows', state: 'Disponible' },
  { key: 'chrome', name: 'Chrome, Edge, Brave', state: 'Extension' },
  { key: 'ios', name: 'iPhone et iPad', state: 'En préparation' },
  { key: 'mac', name: 'Mac', state: 'En préparation' },
];

const FILTER_TRUST = [
  { icon: 'shield', title: 'Aucun site pour adultes', text: 'Sur tous les appareils, navigation privée comprise. Ce n\u2019est pas une case à cocher : c\u2019est le plancher, et il ne se décoche pas.' },
  { icon: 'search', title: 'SafeSearch imposé', text: 'Les moteurs de recherche filtrent leurs résultats, sans option pour l\u2019enlever — même quand on ouvre une fenêtre privée.' },
  { icon: 'image', title: 'Images analysées sur l\u2019appareil', text: 'Les images sont examinées localement. Elles ne partent pas chez nous pour être regardées.' },
  { icon: 'eye', title: 'Rien ne se coupe en silence', text: 'Si la protection s\u2019arrête, tu es prévenu sur l\u2019appareil, et la console le voit aussi. Pas de panne invisible.' },
];

const FILTER_WHY = [
  { icon: 'lock', title: 'Une liste blanche hermétique', text: 'Tout ce qui n\u2019est pas autorisé est bloqué, y compris les contournements connus : VPN, DNS chiffré, navigateurs à proxy, adresses codées en dur.' },
  { icon: 'layers', title: 'Le filtre tourne chez toi', text: 'Sur l\u2019appareil, pas dans un cloud. Aucune de tes requêtes ne transite par nos serveurs : nous recevons seulement les demandes d\u2019ouverture que tu choisis d\u2019envoyer.' },
  { icon: 'sim', title: 'Des niveaux, pas un interrupteur', text: 'Sept niveaux cumulatifs, du socle Essentiel à la messagerie seule. On change d\u2019un curseur, et le plancher reste le plancher.' },
  { icon: 'clock', title: 'Une équipe qui répond', text: 'Un site utile est bloqué ? Une demande en un clic, traitée par l\u2019équipe de filtrage selon une charte écrite — pas un ticket qui disparaît.' },
];

const FILTER_STEPS = [
  { title: 'Tu crées ton espace', text: 'Une adresse e-mail suffit : tu reçois un code, pas de mot de passe à retenir.' },
  { title: 'Tu installes sur chaque appareil', text: 'Le guide pas à pas, avec un code à recopier. Besoin d\u2019aide ? On le fait avec toi.' },
  { title: 'Tu gardes la main', text: 'Appareils, demandes d\u2019ouverture, chaînes vidéo : tout se règle depuis la console.' },
];

const FILTER_WHO = [
  { icon: 'folder', title: 'Famille', text: 'Toute la famille, sur tous ses appareils. Une console pour les parents, les demandes de chacun au même endroit.' },
  { icon: 'lock', title: 'Personnel', text: 'Un adulte et son tiers de confiance : le code est détenu par un conjoint, un ami, un Rav. Seul, on ne peut pas l\u2019enlever.' },
  { icon: 'layers', title: 'Institution', text: 'Écoles, yeshivot, entreprises : une licence par poste et plusieurs administrateurs.' },
];

function filtresPage() {
  const title = `AtGuard Filter — le filtre Internet de la maison — ${SITE.name}`;
  const desc = "AtGuard Filter ne laisse passer que les sites autorisés : liste blanche, SafeSearch imposé, filtrage sur l'appareil, aucune navigation envoyée à un serveur. Android, Windows, iPhone, iPad, Mac et navigateurs.";
  const waFilter = `${SITE.waDirect}?text=${encodeURIComponent('Bonjour ARIBAZ, je voudrais des renseignements sur AtGuard Filter : ')}`;

  const platformCards = FILTER_PLATFORMS.map((p) => {
    const plat = PLATFORMS[p.key];
    const color = p.state === 'Disponible' ? 'var(--green)' : p.state === 'Extension' ? 'var(--blue)' : 'var(--ink-faint)';
    return `<div class="value" style="padding:22px;display:flex;gap:14px;align-items:flex-start">
      <span class="plat ${plat.cls}" style="width:26px;height:26px;flex:none" aria-hidden="true">${plat.svg}</span>
      <div><h3 style="margin:0 0 4px">${esc(p.name)}</h3>
      <p style="font-size:13px;color:${color}">${esc(p.state)}</p></div>
    </div>`;
  }).join('');

  const body = `${nav('services', PATHS.filter)}
<main id="contenu">
  <section class="page-hero">
    <div class="wrap">
      <img class="product-logo" src="/assets/img/atguard.svg" alt="" width="64" height="64">
      <span class="eyebrow"><span class="dot"></span>ARIBAZ Systems · AtGuard Filter</span>
      <h1 class="display" style="font-size:clamp(36px,6vw,64px);max-width:20ch">Les bons sites passent. <span class="gradient-text">Le reste, non.</span></h1>
      <p class="lede" style="margin-inline:0;max-width:56ch">AtGuard Filter ne laisse passer que les sites autorisés. Le filtre tourne sur l\u2019appareil lui-même : ta navigation ne transite par aucun serveur, ni les nôtres ni ceux d\u2019un géant. Android, Windows, iPhone, iPad, Mac, et les navigateurs Chrome, Edge et Brave.</p>
      <div class="hero-actions" style="justify-content:flex-start">
        <a class="btn btn-primary" href="${FILTER_APP}/fr">Commencer — c\u2019est gratuit ${icon('arrow')}</a>
        <a class="btn btn-ghost" href="#comment">${icon('layers')} Comment ça marche</a>
      </div>
      <div class="hero-meta" style="justify-content:flex-start">
        <span>${icon('check')} Socle gratuit, pour toujours</span>
        <span>${icon('shield')} Filtrage local, sans cloud</span>
        <span>${icon('clock')} Bêta ouverte</span>
      </div>
      <p class="muted" style="font-size:13px;margin:18px 0 0">Android et Windows aujourd\u2019hui ; iPhone, iPad et Mac en préparation. <a class="link-arrow" href="${FILTER_REPO}" target="_blank" rel="noopener">Code source sur GitHub ${icon('arrow-up-right')}</a></p>
    </div>
  </section>

  <section class="section section-soft">
    <div class="wrap">
      <div class="section-head"><div><h2>Ce qui est garanti, partout</h2><p>Le plancher du produit, sur chaque appareil — navigation privée comprise.</p></div></div>
      <div class="value-grid" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">
        ${FILTER_TRUST.map((v) => `<div class="value reveal"><span class="ico">${icon(v.icon)}</span><h3>${esc(v.title)}</h3><p>${esc(v.text)}</p></div>`).join('\n        ')}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section-head"><div><h2>Pourquoi une liste blanche</h2><p>Bloquer ce qui est interdit ne suffit pas : on autorise ce qui est utile, et le reste n\u2019existe pas.</p></div></div>
      <div class="value-grid grid-2" style="margin-top:34px">
        ${FILTER_WHY.map((v) => `<div class="value reveal"><span class="ico">${icon(v.icon)}</span><h3>${esc(v.title)}</h3><p>${esc(v.text)}</p></div>`).join('\n        ')}
      </div>
    </div>
  </section>

  <section class="section section-soft" id="appareils">
    <div class="wrap">
      <div class="section-head"><div><h2>Sur tous les appareils de la maison</h2><p>La même protection, du téléphone de l\u2019enfant à l\u2019ordinateur du bureau. Sans réinitialisation pour commencer.</p></div></div>
      <div class="value-grid" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr));margin-top:26px">
        ${platformCards}
      </div>
      <p class="muted" style="font-size:13.5px;margin-top:18px">L\u2019iPhone et le Mac arrivent après la bêta Android/Windows : le profil de filtrage y est posé sans effacer l\u2019appareil. Sur iPhone, sans verrou de supervision, le profil DNS et l\u2019extension Safari restent retirables depuis le téléphone — on le dit clairement plutôt que de le cacher.</p>
    </div>
  </section>

  <section class="section" id="comment">
    <div class="wrap">
      <div class="section-head"><div><h2>Trois étapes, c\u2019est tout</h2><p>Pas de routeur à configurer, pas de compte à rallonge.</p></div></div>
      <div class="steps" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">
        ${FILTER_STEPS.map((s) => `<div class="step reveal"><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`).join('\n        ')}
      </div>
    </div>
  </section>

  <section class="section section-soft">
    <div class="wrap">
      <div class="section-head"><div><h2>Pour qui</h2><p>Trois façons d\u2019utiliser le même filtre.</p></div></div>
      <div class="value-grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">
        ${FILTER_WHO.map((v) => `<div class="value reveal"><span class="ico">${icon(v.icon)}</span><h3>${esc(v.title)}</h3><p>${esc(v.text)}</p></div>`).join('\n        ')}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap wrap-narrow">
      <div class="section-head"><div><h2>Ce qu\u2019AtGuard Filter ne fera pas</h2><p>Autant le dire tout de suite.</p></div></div>
      <ul class="dont" style="padding:0">
        <li>${icon('check')}<span><b>Lire ta navigation.</b> Le filtre tourne sur l\u2019appareil : aucune requête ne remonte chez nous.</span></li>
        <li>${icon('check')}<span><b>Te vendre un VPN.</b> Ce n\u2019est pas un tunnel de plus, c\u2019est un filtre qui décide avant que la page s\u2019ouvre.</span></li>
        <li>${icon('check')}<span><b>Promettre l\u2019impossible.</b> Sans verrou de supervision, un profil iPhone reste retirable : c\u2019est écrit, pas caché.</span></li>
        <li>${icon('check')}<span><b>Cacher le prix.</b> Le socle est gratuit pour toujours ; l\u2019abonnement ajoute les niveaux et l\u2019équipe, et se résilie depuis la console.</span></li>
      </ul>
    </div>
  </section>

  <section class="section-tight"><div class="wrap">
    <div class="cta-band reveal">
      <h2>Un web plus sain, sans transformer la maison en prison.</h2>
      <p>Crée ton espace en deux minutes, installe sur un appareil, et regarde ce que ça change. Une question avant de commencer ? Écris-moi, c\u2019est moi qui réponds.</p>
      <div class="hero-actions" style="margin-bottom:0">
        <a class="btn btn-primary" href="${FILTER_APP}/fr">Protéger ma maison ${icon('arrow')}</a>
        <a class="btn btn-wa" href="${waFilter}" target="_blank" rel="noopener">${icon('whatsapp')} Poser une question</a>
        <a class="btn btn-ghost" href="${FILTER_REPO}" target="_blank" rel="noopener">${icon('github')} Voir le code</a>
      </div>
    </div>
  </div></section>

  <section class="section" style="padding-top:0">
    <div class="wrap">
      <a class="link-arrow" href="/services.html">${icon('arrow')} Retour à tous les services</a>
    </div>
  </section>
</main>
${footer()}
<script src="/assets/js/app.js" defer></script>
</body>
</html>`;
  return head({ title, description: desc, url: '/services/filtres/', extra: hreflangLinks(SITE.url, PATHS.filter) }) + body;
}

function aboutPage() {
  const title = `À propos — ${SITE.name}`;
  const desc = "Ariel, artisan du numérique à Jérusalem : réparation, micro-soudure, sites web, systèmes et invitations. Un atelier, un terminal, et ce que j'en raconte.";
  const body = `${nav('apropos', PATHS.about)}
<main id="contenu">
  <section class="page-hero">
    <div class="wrap about-hero">
      <div>
        <span class="eyebrow"><span class="dot"></span>À propos</span>
        <h1 class="display" style="max-width:22ch">Je répare ce qui casse. <span class="gradient-text">Je construis ce qui manque.</span></h1>
        <p class="lede" style="margin-inline:0">Ariel, à Jérusalem, avec un pied en France. Électronique, web, systèmes : un atelier, un terminal, et l'envie de comprendre comment tout fonctionne.</p>
      </div>
      <figure class="about-photo" style="margin:0">
        <img src="/assets/img/ariel.png" alt="Portrait cartoon d'Ariel" width="520" height="520" decoding="async">
        <span class="about-pill p1">${icon('home')} Jérusalem</span>
        <span class="about-pill p2">${icon('wrench')} Fait main</span>
      </figure>
    </div>
  </section>

  <section class="section" style="padding-top:12px">
    <div class="wrap">
      <div class="about-grid">
        <div class="prose">
          <p class="lead">Je gagne ma vie en réparant, en construisant et en expliquant des choses techniques. Pas de poste de consultant, pas de startup : un atelier.</p>

          <p>Des machines à remettre en route, des sites à livrer, des invitations à dessiner, des serveurs à faire tourner. Le point commun, c'est toujours le même : comprendre un système, trouver ce qui cloche, et le remettre en état — proprement.</p>

          <h2>Ce que je fais, concrètement</h2>
          <p><strong>ARIBAZ Electronics.</strong> Diagnostic au composant, micro-soudure, réparation de cartes mères, de contrôleurs et de batteries de vélos électriques. Quand le devis du fabricant dit « irréparable », c'est souvent là que ça devient intéressant.</p>
          <p><strong>ARIBAZ Web &amp; Systems.</strong> Sites, boutiques, automatisations. Proxmox, NAS, sauvegardes testées, réseau 10 GbE. Le genre d'infrastructure qui ne fait pas de bruit parce qu'elle ne tombe jamais.</p>
          <p><strong>ARIBAZ Events.</strong> Invitations digitales, cartes de mariage, sonorisation. Des projets où le détail se voit tout de suite — et où il faut donc qu'il soit juste.</p>
          <p><a class="link-arrow" href="/services.html">Voir les services en détail ${icon('arrow')}</a></p>

          <h2>Comment je travaille</h2>
          <p><strong>Le diagnostic avant le devis.</strong> Je ne remplace pas une pièce pour voir ce que ça donne. On mesure, on teste, puis on décide.</p>
          <p><strong>Le prix annoncé est le prix payé.</strong> Si un imprévu change la donne, je préviens avant de continuer — jamais après.</p>
          <p><strong>Je documente ce que je fais.</strong> Un système qu'on ne comprend pas est un système dont on dépend. Ce n'est pas le but.</p>
          <p><strong>Je dis quand je ne sais pas.</strong> Et quand ce n'est pas réparable, je le dis aussi. C'est plus utile que de facturer de l'espoir.</p>

          <div class="quote-block">« Le meilleur matériel, c'est celui qu'on n'a pas encore jeté. <span>Et le meilleur logiciel, c'est celui qu'on peut lire.</span> »</div>

          <h2>Ce que je crois, techniquement</h2>
          <p>Open source, auto-hébergement, chiffrement, souveraineté des données. Pas par idéologie : parce que ce sont les seules options qui me laissent propriétaire de mes outils. Un abonnement cloud, c'est une location. Une sauvegarde qu'on ne sait pas restaurer, c'est une décoration.</p>
          <p>C'est aussi pour ça que je répare. Une machine réparée, c'est une machine de plus qui ne finit pas en décharge, et un utilisateur de plus qui ne dépend pas d'un remplacement tous les deux ans.</p>

          <h2>Le reste</h2>
          <p>La psychologie humaine, la communication, l'éducation, les mécanismes du commerce. Comprendre comment les gens apprennent et décident m'aide autant à réparer un ordinateur qu'à expliquer une astuce sur WhatsApp. C'est le même métier : rendre le complexe évident.</p>

          <h2>Pourquoi ce site</h2>
          <p>Je fouille internet. Parfois je trouve des trucs. C'est toute la méthode : pas de veille payante, pas de liste prédigérée — de la curiosité, des tests, et un tri sévère.</p>
          <p>Les actus partent d'abord sur une chaîne WhatsApp, parce que c'est là que les gens sont. Mais un fil de discussion n'est pas une bibliothèque : ce site range tout, corrige les coquilles, et garde les bonnes astuces trouvables deux ans plus tard.</p>
          <p>Deux à quatre publications par mois. Aucun cookie, aucun traqueur, aucune publicité. Ça aussi, c'est un choix de conception.</p>
        </div>

        <aside>
          <div class="fact-list">
            <div class="fact"><span class="n" data-count-to="3">0</span><span class="l">activités : Electronics, Web &amp; Systems, Events</span></div>
            <div class="fact"><span class="n" data-count-to="2">0</span><span class="l">pays, un aller-retour permanent entre la France et Israël</span></div>
            <div class="fact"><span class="n" data-count-to="10">0</span><span class="l">gigabits par seconde sur le réseau de la maison</span></div>
            <div class="fact"><span class="n" data-count-to="64">0</span><span class="l">Go de RAM ECC, parce que les erreurs silencieuses existent</span></div>
            <div class="fact"><span class="n" data-count-to="24">0</span><span class="l">Go de VRAM sur la RTX 3090 Ti</span></div>
            <div class="fact"><span class="n" data-count-to="4">0</span><span class="l">To de SSD sur ma machine de travail</span></div>
            <div class="fact"><span class="n" data-count-to="48">0</span><span class="l">volts, la tension préférée des vélos qu'on bricole</span></div>
            <div class="fact"><span class="n" data-count-to="0">0</span><span class="l">abonnement cloud propriétaire pour mes données</span></div>
          </div>
          <div style="margin-top:18px;display:grid;gap:10px">
            <a class="btn btn-primary" href="/services.html" style="width:100%">Voir les services ${icon('arrow')}</a>
            <a class="btn btn-ghost" href="/contact.html" style="width:100%">Me contacter</a>
            <a class="btn btn-ghost" href="${SITE.linkedin}" target="_blank" rel="noopener" style="width:100%">${icon('linkedin')} LinkedIn</a>
          </div>
        </aside>
      </div>

      <div class="value-grid" style="margin-top:56px">
        <div class="value reveal"><div class="ico">${icon('wrench')}</div><h3>Réparer d'abord</h3><p>La meilleure machine est celle qui fonctionne encore. Diagnostic avant remplacement, toujours.</p></div>
        <div class="value reveal"><div class="ico">${icon('code')}</div><h3>Comprendre le système</h3><p>Du code bas niveau à l'architecture réseau : si on ne sait pas comment ça marche, on ne sait pas pourquoi ça casse.</p></div>
        <div class="value reveal"><div class="ico">${icon('shield')}</div><h3>Reprendre le contrôle</h3><p>Open source, auto-hébergé, chiffré. Des outils qui t'appartiennent vraiment.</p></div>
      </div>

      ${gearSection({ icon, esc }, GEAR_FR)}

      <div class="hero-actions" style="justify-content:flex-start;margin-top:36px">
        <a class="btn btn-wa" href="${SITE.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')} Rejoindre la chaîne</a>
        <a class="btn btn-ghost" href="${SITE.linkedin}" target="_blank" rel="noopener">${icon('linkedin')} LinkedIn</a>
        <a class="btn btn-ghost" href="/">Lire les actus ${icon('arrow')}</a>
      </div>
    </div>
  </section>
</main>
${footer()}
<script src="/assets/js/app.js" defer></script>
</body>
</html>`;
  return head({ title, description: desc, url: '/apropos.html', extra: hreflangLinks(SITE.url, PATHS.about) }) + body;
}

function contactPage() {
  const title = `Contact — ${SITE.name}`;
  const desc = "Une réparation, un site, une carte de mariage, un projet de filtrage : écris-moi sur WhatsApp ou par email, réponse sous 24 h.";
  const body = `${nav('contact', PATHS.contact)}
<main id="contenu">
  <section class="page-hero">
    <div class="wrap">
      <span class="eyebrow"><span class="dot"></span>Contact</span>
      <h1 class="display" style="max-width:16ch">Ça ne marche plus ? <span class="gradient-text">Écris-moi.</span></h1>
      <p class="lede" style="margin-inline:0">Deux lignes suffisent pour commencer. Je réponds moi-même, sous 24 h ouvrées — et franchement, si je ne peux pas t'aider, je te le dis tout de suite.</p>
    </div>
  </section>

  <section class="section" style="padding-top:10px">
    <div class="wrap">
      <div class="contact-grid contact-grid-wide">
        <div class="stack-lg">
          <div class="contact-card wa">
            <h3>${icon('whatsapp')} WhatsApp</h3>
            <p>Le canal le plus rapide : une photo, une description, et on avance.</p>
            <a class="btn btn-wa" href="${SITE.waDirect}?text=${encodeURIComponent(SITE.intro)}" target="_blank" rel="noopener">${SITE.phone} ${icon('arrow-up-right')}</a>
          </div>
          <div class="contact-card">
            <h3>${icon('link')} Email</h3>
            <p>Pour les devis détaillés, les documents et les projets qui demandent un cahier des charges.</p>
            <a class="btn btn-ghost" href="mailto:${SITE.email}">${SITE.email}</a>
          </div>
          <div class="contact-card">
            <h3>${icon('clock')} En pratique</h3>
            <p style="margin:0">${SITE.city} · interventions sur place et à distance (France, Israël, partout où il y a un réseau).<br>Réponse sous 24 h ouvrées · devis gratuit · français, hébreu, anglais.</p>
          </div>
          <div class="contact-card">
            <h3>${icon('link')} Retrouve-moi</h3>
            <p style="margin:0 0 14px">Pour le parcours, les projets et le code.</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <a class="btn btn-ghost" href="${SITE.linkedin}" target="_blank" rel="noopener">${icon('linkedin')} LinkedIn</a>
              <a class="btn btn-ghost" href="${SITE.github}" target="_blank" rel="noopener">${icon('github')} GitHub</a>
            </div>
          </div>
        </div>

        <form class="contact-form" data-contact-form data-wa="${SITE.waDirect}" data-mail="${SITE.email}" novalidate>
          <h2 style="margin:0 0 6px;font-size:24px;letter-spacing:-0.025em">Préparer ma demande</h2>
          <p class="muted" style="margin:0 0 18px;font-size:14.5px">Tu écris ici, on t'ouvre WhatsApp ou ton email avec le message déjà rédigé. Rien ne passe par un serveur.</p>

          <label class="field">
            <span>Ton nom</span>
            <input type="text" name="name" autocomplete="name" placeholder="Ariel, Sarah…">
          </label>

          <label class="field">
            <span>Ton besoin</span>
            <select name="need">
              <option>Réparation d'un ordinateur</option>
              <option>Micro-soudure / carte mère</option>
              <option>Création de site web</option>
              <option>Carte de mariage numérique</option>
              <option>Filtrage internet / contrôle parental</option>
              <option>Réseau, Wi-Fi, serveur</option>
              <option>Sonorisation / audio</option>
              <option>Autre</option>
            </select>
          </label>

          <label class="field">
            <span>Le message</span>
            <textarea name="message" rows="5" placeholder="Le matériel, le symptôme, le délai… le plus simple possible."></textarea>
          </label>

          <div class="form-actions">
            <button class="btn btn-wa" type="submit" data-send="wa">${icon('whatsapp')} Envoyer sur WhatsApp</button>
            <button class="btn btn-ghost" type="submit" data-send="mail">Par email</button>
          </div>
          <p class="form-hint" data-form-hint hidden></p>
        </form>
      </div>
    </div>
  </section>

  ${ctaBand()}
</main>
${footer()}
<script src="/assets/js/app.js" defer></script>
</body>
</html>`;
  return head({ title, description: desc, url: '/contact.html', extra: hreflangLinks(SITE.url, PATHS.contact) }) + body;
}


/* -------------------------------------------------------------------------- */
/* Invitation                                                                  */
/* -------------------------------------------------------------------------- */
function invitationPage() {
  const title = `Invitation — ${SITE.name} Events`;
  const desc = "Faire-part et sites d'invitation digitaux : design sur mesure, musique, itinéraire, RSVP adultes/enfants, galerie photo. Livré par un simple lien WhatsApp.";
  const features = [
    { icon: 'heart', t: 'Design sur mesure', d: 'Jamais un modèle : vos couleurs, vos prénoms, votre histoire.' },
    { icon: 'music', t: 'Musique à l\u2019ouverture', d: 'Une mélodie choisie avec vous, qui accompagne le premier regard.' },
    { icon: 'wifi', t: 'Itinéraire en un clic', d: 'Waze ou Google Maps, un bouton par lieu. Plus personne ne se perd.' },
    { icon: 'check', t: 'RSVP par famille et par sexe', d: 'Les deux côtés, chaque famille, hommes et femmes, adultes et enfants : le récap tombe juste pour le traiteur.' },
    { icon: 'image', t: 'Galerie photo', d: 'Avant, pendant, après : les souvenirs se déposent au même endroit.' },
    { icon: 'whatsapp', t: 'Aperçu WhatsApp soigné', d: 'Un lien qui s\u2019ouvre avec un beau visuel, pas une URL nue.' },
  ];
  const steps = [
    ['On échange sur WhatsApp', 'Date, lieux, style, nombre d\u2019invités. Deux messages suffisent pour démarrer.'],
    ['Je crée, tu reçois un lien', 'Un premier aperçu en 48 h, à ouvrir sur ton téléphone.'],
    ['Ajustements illimités', 'Les prénoms, les couleurs, une phrase, un horaire : on peaufine jusqu\u2019au bon rendu.'],
    ['Le lien définitif', 'En ligne à vie, sans abonnement. Tu le partages, c\u2019est tout.'],
  ];
  const prices = [
    { t: 'Faire-part digital', d: 'Le classique, envoyé sur WhatsApp.', tag: '', main: false, items: ['Design personnalisé', 'PDF haute définition + image', 'Deux séries d\u2019ajustements'] },
    { t: 'Site d\u2019invitation', d: 'La formule la plus demandée.', tag: 'Le plus choisi', main: true, items: ['Tout le faire-part', 'RSVP deux côtés, familles, H/F, adultes/enfants', 'Itinéraire Waze & Maps', 'Musique et galerie photo'] },
    { t: 'Vidéo d\u2019invitation', d: 'Une animation courte, à partager.', tag: '', main: false, items: ['15 à 30 secondes', 'Musique et typographie', 'Formats WhatsApp & Instagram'] },
  ];
  const faq = [
    ['Combien de temps pour recevoir mon invitation ?', 'Compte 5 à 10 jours selon la formule, à partir du moment où j\u2019ai la date, les lieux et le style. Si c\u2019est urgent, dis-le : on peut souvent accélérer.'],
    ['Et si je change d\u2019avis sur le design ?', 'Les ajustements sont illimités avant validation : couleurs, typographie, textes, ordre des sections. On ne publie que quand c\u2019est juste.'],
    ['Le lien reste en ligne combien de temps ?', 'À vie, sans abonnement. Le lien reste actif après l\u2019événement, pour les photos et les souvenirs.'],
    ['Peut-on gérer les deux côtés et compter les enfants ?', 'Oui. Le RSVP distingue le côté de la mariée et celui du marié, chaque famille, les hommes et les femmes, puis les adultes et les enfants. Le récap se génère en un clic pour le traiteur.'],
    ['Ça marche sans installer d\u2019application ?', 'Oui, c\u2019est un simple lien : il s\u2019ouvre dans le navigateur, sur iPhone comme sur Android.'],
  ];
  const body = `${nav('invitation', PATHS.invitation)}
<main id="contenu">
  <section class="inv-hero">
    <div class="wrap">
      <div class="inv-hero-grid">
        <div>
          <span class="eyebrow"><span class="dot"></span>${SITE.name} Events</span>
          <h1>Chaque invitation <span class="gradient-text">raconte une histoire.</span></h1>
          <p class="lede">Un lien élégant à envoyer sur WhatsApp : la date, le lieu, l\u2019itinéraire, la musique et les réponses de vos invités. Sans application, sans PDF illisible.</p>
          <div class="hero-actions" style="justify-content:flex-start">
            <a class="btn btn-ghost" href="/invitation/demo.html">Voir la démo ${icon('arrow')}</a>
            <a class="btn btn-wa" href="${SITE.waDirect}?text=${encodeURIComponent("Bonjour ARIBAZ, je voudrais une invitation pour :")}" target="_blank" rel="noopener">${icon('whatsapp')} Préparer mon invitation</a>
          </div>
          <div class="hero-meta" style="justify-content:flex-start;margin-top:26px">
            <span>${icon('clock')} Livré en 5 à 10 jours</span>
            <span>${icon('check')} Ajustements illimités</span>
            <span>${icon('shield')} Lien en ligne à vie</span>
          </div>
        </div>
        <div class="inv-mock" aria-hidden="true">
          <div>
            <p class="m-kicker">Nous nous marions</p>
            <p class="m-names">Sarah<br><em>&</em><br>David</p>
            <div class="m-rule"></div>
            <p class="m-date">14 juin 2027</p>
            <p class="m-place">Jérusalem</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="section section-soft">
    <div class="wrap">
      <div class="section-head"><div><h2>Ce qui est <span class="accent">inclus</span></h2><p>Pas une page blanche avec deux prénoms. Une vraie invitation, pensée pour le téléphone.</p></div></div>
      <div class="inv-features">
        ${features.map((f) => `<div class="inv-feature reveal"><div class="ico">${icon(f.icon)}</div><h3>${f.t}</h3><p>${f.d}</p></div>`).join('')}
      </div>
      <div class="hero-actions" style="justify-content:flex-start;margin-top:34px">
        <a class="btn btn-primary" href="/invitation/demo.html">Ouvrir l\u2019invitation de démonstration ${icon('arrow')}</a>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section-head"><div><h2>Comment ça marche</h2><p>Quatre étapes, aucune plateforme à apprendre.</p></div></div>
      <div class="steps">
        ${steps.map(([t, d]) => `<div class="step"><h3>${t}</h3><p>${d}</p></div>`).join('')}
      </div>
    </div>
  </section>

  <section class="section section-soft">
    <div class="wrap">
      <div class="section-head"><div><h2>Pour quels <span class="accent">événements</span></h2><p>Le même soin, quel que soit le prétexte.</p></div></div>
      <div class="chips" style="gap:10px">
        ${['Mariage', 'Bar & Bat Mitsva', 'Brit Mila', 'Naissance', 'Anniversaire', 'Fiançailles'].map((t) => `<span class="chip" style="padding:10px 18px;font-size:14px">${t}</span>`).join('')}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section-head"><div><h2>Trois formules</h2><p>Sur devis, selon le nombre de sections et les options.</p></div></div>
      <div class="inv-price-grid">
        ${prices.map((p) => `<div class="inv-price${p.main ? ' is-main' : ''}">
          ${p.tag ? `<span class="tag-main">${p.tag}</span>` : ''}
          <h3>${p.t}</h3>
          <p class="p-desc">${p.d}</p>
          <ul>${p.items.map((i) => `<li>${i}</li>`).join('')}</ul>
          <div class="p-foot"><span class="p-price">Sur devis</span><a class="link-arrow" href="${SITE.waDirect}?text=${encodeURIComponent('Bonjour ARIBAZ, je voudrais un devis pour : ' + p.t)}" target="_blank" rel="noopener">Demander ${icon('arrow')}</a></div>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <section class="section section-soft">
    <div class="wrap">
      <div class="section-head"><div><h2>Les questions <span class="accent">qu\u2019on me pose</span></h2><p>Et les réponses honnêtes.</p></div></div>
      <div class="inv-faq">
        ${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
      </div>
    </div>
  </section>

  <section class="section" id="contact">
    <div class="wrap">
      <div class="section-head"><div><h2>Parlons de votre événement</h2><p>Deux lignes, une date, et je vous dis ce qui est possible.</p></div></div>
      <div class="contact-grid">
        <div class="contact-card wa">
          <h3>${icon('whatsapp')} WhatsApp</h3>
          <p>Le plus simple : envoyez la date et les lieux. Je réponds sous 24 h. ${SITE.phone}</p>
          <a class="btn btn-wa" href="${SITE.waDirect}?text=${encodeURIComponent("Bonjour ARIBAZ, je voudrais une invitation pour :")}" target="_blank" rel="noopener">Écrire sur WhatsApp ${icon('arrow-up-right')}</a>
        </div>
        <div class="contact-card">
          <h3>${icon('link')} Email</h3>
          <p>Pour un devis détaillé ou des références.</p>
          <a class="btn btn-primary" href="mailto:${SITE.email}?subject=${encodeURIComponent('Invitation — demande de devis')}">${SITE.email}</a>
        </div>
      </div>
    </div>
  </section>
</main>
${footer()}
<script src="/assets/js/app.js" defer></script>
</body>
</html>`;
  return head({ title, description: desc, url: '/invitation.html', extra: hreflangLinks(SITE.url, PATHS.invitation) }) + body;
}

function invitationDemoPage() {
  const title = `Sarah & David — 14 juin 2027 (démo) — ${SITE.name}`;
  const desc = "Invitation de démonstration : compte à rebours, programme, itinéraire et réponses en ligne.";
  const maps = 'https://www.google.com/maps/search/?api=1&query=J%C3%A9rusalem';
  const waze = 'https://waze.com/ul?q=J%C3%A9rusalem&navigate=yes';
  const body = `<div class="invite">
  <header class="invite-top">
    <a href="/invitation.html">← ${SITE.name} Events</a>
    <span class="tag">Invitation de démonstration</span>
  </header>

  <main>
    <section class="invite-hero">
      <p class="invite-kicker">Nous nous marions</p>
      <h1 class="invite-names">Sarah <em>&</em> David</h1>
      <p class="invite-sub">14 juin 2027 · Jérusalem</p>

      <div class="invite-countdown" data-countdown="2027-06-14T17:00:00+03:00" aria-label="Compte à rebours">
        <div><b data-cd="days">—</b><span>jours</span></div>
        <div><b data-cd="hours">—</b><span>heures</span></div>
        <div><b data-cd="minutes">—</b><span>minutes</span></div>
        <div><b data-cd="seconds">—</b><span>secondes</span></div>
      </div>

      <a class="btn btn-primary" href="#rsvp">Répondre à l\u2019invitation</a>
    </section>

    <section class="invite-section">
      <h2>Notre histoire</h2>
      <p>Tout a commencé par un message envoyé à 23 h 47, un dimanche, à propos d\u2019un film que personne n\u2019avait vu. Six ans plus tard, on se marie — et on a très envie que vous soyez là.</p>
    </section>

    <section class="invite-section">
      <h2>Le programme</h2>
      <div class="invite-program">
        <div class="step-row"><span class="h">17 h 00</span><div><h3>Cérémonie</h3><p>Sous les pins, au coucher du soleil.</p></div></div>
        <div class="step-row"><span class="h">18 h 30</span><div><h3>Cocktail</h3><p>Sur la terrasse, verres et mezze.</p></div></div>
        <div class="step-row"><span class="h">20 h 30</span><div><h3>Dîner &amp; danse</h3><p>Jusqu\u2019au bout de la nuit, promis.</p></div></div>
      </div>
    </section>

    <section class="invite-section">
      <h2>Le lieu</h2>
      <div class="invite-venue">
        <p class="addr">Domaine des Pins — Route de Jérusalem, Israël</p>
        <div class="maps">
          <a class="btn btn-ghost" href="${waze}" target="_blank" rel="noopener">Ouvrir dans Waze</a>
          <a class="btn btn-ghost" href="${maps}" target="_blank" rel="noopener">Google Maps</a>
        </div>
      </div>
    </section>

    <section class="invite-section" id="rsvp">
      <h2>Répondre</h2>
      <p style="margin-bottom:26px">Dites-nous de quel côté vous venez, combien vous êtes — et combien de petits gourmands vous amenez.</p>
      <form class="invite-rsvp" data-invite-rsvp data-wa="${SITE.waDirect}" data-mail="${SITE.email}" novalidate>
        <label>Votre nom
          <input type="text" name="name" placeholder="Nom et prénom" autocomplete="name">
        </label>
        <div class="row">
          <label>Côté
            <select name="side"><option>Côté Sarah</option><option>Côté David</option></select>
          </label>
          <label>Vous êtes
            <select name="gender"><option>Femme</option><option>Homme</option></select>
          </label>
        </div>
        <div class="row">
          <label>Présence
            <select name="presence"><option>Oui, avec plaisir</option><option>Non, avec regret</option></select>
          </label>
          <label>Adultes
            <select name="adults"><option>1</option><option>2</option><option>3</option><option>4</option></select>
          </label>
        </div>
        <label>Enfants
          <select name="kids"><option>0</option><option>1</option><option>2</option><option>3</option><option>4</option></select>
        </label>
        <label>Un mot pour les mariés
          <textarea name="message" rows="3" placeholder="Facultatif"></textarea>
        </label>
        <div class="actions">
          <button class="btn btn-wa" type="submit" data-send="wa">Envoyer sur WhatsApp</button>
          <button class="btn btn-ghost" type="submit" data-send="mail">Par email</button>
        </div>
        <p class="form-hint" data-form-hint hidden></p>
      </form>
    </section>
  </main>

  <footer class="invite-foot">Invitation de démonstration — la vôtre sera à votre image. <a href="/invitation.html">En savoir plus</a></footer>
</div>
<script src="/assets/js/app.js" defer></script>
</body>
</html>`;
  return head({ title, description: desc, url: '/invitation/demo.html' }) + body;
}

function notFoundPage() {
  return head({ title: `Page introuvable — ${SITE.name}`, description: 'Cette page n\u2019existe pas (ou plus).', url: '/404.html' }) + `${nav('')}
<main id="contenu">
  <section class="hero" style="text-align:center">
    <div class="wrap">
      <span class="eyebrow"><span class="dot" style="background:var(--orange)"></span>Erreur 404</span>
      <h1 class="display">Rien ici. <span class="gradient-text">Tout le reste est là-bas.</span></h1>
      <p class="lede">Le lien est peut-être périmé. Tout le journal reste accessible depuis la page des actus.</p>
      <div class="hero-actions"><a class="btn btn-primary" href="/articles/">Voir toutes les actus ${icon('arrow')}</a></div>
    </div>
  </section>
</main>
${footer()}
<script src="/assets/js/app.js" defer></script>
</body>
</html>`;
}

/* -------------------------------------------------------------------------- */
/* Flux & SEO                                                                 */
/* -------------------------------------------------------------------------- */
function feed() {
  const items = posts.slice(0, 20).map((p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${SITE.url}/articles/${p.slug}.html</link>
      <guid isPermaLink="true">${SITE.url}/articles/${p.slug}.html</guid>
      <pubDate>${rfcDate(p.date)}</pubDate>
      <category>${esc(p.category)}</category>
      <description>${esc(p.excerpt)}</description>
      <content:encoded><![CDATA[${p.bodyHtml}]]></content:encoded>
    </item>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${SITE.name} — ${SITE.tagline}</title>
    <link>${SITE.url}/</link>
    <description>${esc(SITE.description)}</description>
    <language>fr-FR</language>
    <lastBuildDate>${rfcDate(posts[0].date)}</lastBuildDate>
    <atom:link href="${SITE.url}/feed.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>`;
}

function sitemap() {
  const urls = [
    { loc: '/', pri: '1.0', mod: posts[0].date },
    { loc: '/services.html', pri: '0.7', mod: posts[0].date },
    { loc: '/services/filtres/', pri: '0.8', mod: posts[0].date },
    ...SERVICES.flatMap((f) => f.items.filter((it) => !it.href).map((it) => ({ loc: servicePath(SLUG, it), pri: '0.7', mod: posts[0].date }))),
    { loc: '/invitation.html', pri: '0.8', mod: posts[0].date },
    { loc: '/invitation/demo.html', pri: '0.6', mod: posts[0].date },
    { loc: '/contact.html', pri: '0.6', mod: posts[0].date },
    { loc: '/apropos.html', pri: '0.5', mod: posts[0].date },
    ...posts.map((p) => ({ loc: `/articles/${p.slug}.html`, pri: '0.8', mod: p.date })),
    ...Object.keys(TRANSLATIONS).flatMap((slug) => (TRANSLATIONS[slug] || []).map((l) => ({ loc: `/${l}/articles/${slug}.html`, pri: '0.6', mod: posts[0].date }))),
    ...i18nUrls(I18N_CTX).map((loc) => ({ loc, pri: '0.6', mod: posts[0].date })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE.url}${u.loc}</loc><lastmod>${u.mod}</lastmod><priority>${u.pri}</priority></url>`).join('\n')}
</urlset>`;
}

/* -------------------------------------------------------------------------- */
/* Écriture                                                                   */
/* -------------------------------------------------------------------------- */
function write(rel, content) {
  if (rel.endsWith('.html')) {
    content = content
      .replaceAll('/assets/css/style.css', `/assets/css/style.css?v=${CSS_V}`)
      .replaceAll('/assets/js/app.js', `/assets/js/app.js?v=${JS_V}`);
  }
  const dest = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content);
}

fs.mkdirSync(path.join(ROOT, 'articles'), { recursive: true });

write('index.html', homePage());
write('articles/index.html', articlesPage());
Object.keys(TRANSLATIONS).forEach((slug) => {
  const p = posts.find((x) => x.slug === slug);
  if (!p) return;
  (TRANSLATIONS[slug] || []).forEach((lang) => {
    const page = translatedArticlePage(p, lang);
    if (page) write(`${lang}/articles/${p.slug}.html`, page);
  });
});
/* Pages traduites : accueil, services (+ une page par service), à propos, contact. */
const I18N_CTX = { SITE, SLUG, SERVICES, head, icon, esc, filterApp: FILTER_APP, articleCards: translatedCards, logoStrip, PLATFORMS, filterRepo: FILTER_REPO };
Object.entries(i18nPages(I18N_CTX)).forEach(([rel, html]) => write(rel, html));

posts.forEach((p, idx) => {
  const prev = posts[idx + 1] || null; // plus ancien
  const next = posts[idx - 1] || null; // plus récent
  write(`articles/${p.slug}.html`, articlePage(p, prev, next));
});
write('apropos.html', aboutPage());
write('services.html', servicesPage());
write('services/filtres/index.html', filtresPage());
/* Une page dédiée pour chaque service qui n'a pas déjà la sienne. */
const SERVICE_CTX = {
  SITE, SERVICE_DETAILS, SLUG, head, nav, footer, ctaBand, icon, esc,
  pathsFor: (item) => servicePaths(SLUG, item),
  hreflang: (item) => hreflangLinks(SITE.url, servicePaths(SLUG, item)),
};
for (const family of SERVICES) {
  for (const item of family.items.filter((it) => !it.href)) {
    write(servicePath(SLUG, item).replace(/^\//, ''), servicePage(SERVICE_CTX, family, item));
  }
}
write('contact.html', contactPage());
write('invitation.html', invitationPage());
write('invitation/demo.html', invitationDemoPage());
write('404.html', notFoundPage());
write('feed.xml', feed());
write('sitemap.xml', sitemap());
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
write('.nojekyll', '');
write('data/posts.json', JSON.stringify(posts.map((p) => ({
  title: p.title, slug: p.slug, date: p.date, category: p.category,
  tags: p.tags, excerpt: p.excerpt, readTime: p.readTime, url: `/articles/${p.slug}.html`,
})), null, 2));

console.log(`✓ ${posts.length} articles générés`);
console.log(`  index.html, articles/ (${posts.length + 1} pages), apropos.html, feed.xml, sitemap.xml`);
console.log(`  dernier : ${posts[0].date} — ${posts[0].title}`);
