// Projects shown in the horizontal gallery (bilingual). Pure data — Works.tsx only renders it.
//
// Section fields:
//   id        unique id
//   no        number '01'…
//   title     section title
//   tagline   one line next to the title
//   items[]   { name, meta?, tags?, link?, slug?, desc? }
//             Clicking an item opens the full-screen detail: `desc` paragraphs + `link` button,
//             or a markdown file in src/content/works/<slug>.md if one exists (see workDocs.ts).
//   awards[]  optional chips, footer optional last line
import type { Lang } from '../i18n'

export interface WorkListItem {
  name: string
  meta?: string
  tags?: string[]
  link?: string
  slug?: string
  desc?: string[]
}

export interface WorkGroup {
  heading: string
  items: string[]
}

export interface WorkSection {
  id: string
  no: string
  title: string
  tagline: string
  items?: WorkListItem[]
  groups?: WorkGroup[]
  awards?: string[]
  footer?: string
}

export interface WorksLang {
  title: string
  closeLabel: string
  openLabel: string
  hint: string
  awardsLabel: string
  visitLabel: string
  detailPlaceholder: string
  phImageLabel: string
  phButtonLabel: string
  countLabel: (n: number) => string
  sections: WorkSection[]
}

// The LO-FI Arcade this repo used to hold lives on as a static page under public/arcade/.
const ARCADE_URL = `${import.meta.env.BASE_URL}arcade/index.html`

export const WORKS: Record<Lang, WorksLang> = {
  nb: {
    title: 'Prosjekter',
    closeLabel: 'Tilbake',
    openLabel: 'Åpne',
    hint: 'Fortsett å scrolle',
    awardsLabel: 'Utmerkelser',
    visitLabel: 'Åpne',
    detailPlaceholder: 'Beskrivelse kommer',
    phImageLabel: 'Bilde / video',
    phButtonLabel: 'Lenke',
    countLabel: (n) => `${n} prosjekter`,
    sections: [
      {
        id: 'insight',
        no: '01',
        title: 'Innsikt',
        tagline: 'USN · Jernia · NFF',
        items: [
          {
            name: 'Hvorfor velger kunder netthandelsplattformer?',
            meta: 'Masteroppgave · 2021',
            tags: ['Karakter A'],
            desc: [
              'Masteroppgave ved Handelshøyskolen, Universitetet i Sørøst-Norge, skrevet i samarbeid med Jernia. Vi kartla hvilke faktorer som påvirker kunders valg, omtale og gjenkjøp ved netthandel – og om det er forskjell på tradisjonelle nettbutikker og store plattformer som Amazon og Zalando.',
              'Spørreundersøkelsen ble sendt til medlemmer av Jernias kundeklubb. Analysen viste at produktutvalg og -kvalitet, levering og omdømme påvirker kundenes valg, mens nettstedets effektivitet, tjenestetilbud, personvern og pris ikke gjorde det.',
              'Funnene gir norske netthandelsaktører innsikt de kan bruke i møte med globale konkurrenter.',
            ],
          },
          {
            name: 'Supporteropplevelsen på Ullevål',
            meta: 'Bacheloroppgave · 2019',
            tags: ['Med NFF'],
            desc: [
              'Bacheloroppgave skrevet i samarbeid med Norges Fotballforbund. Vi kartla holdninger og meninger blant supportere på Ullevål stadion på kampdag.',
              'Med bakgrunn i innsikten ga vi råd og anbefalinger om hvordan NFF kan tiltrekke flere supportere til landslagets kamper, og hvordan opplevelsen deres kan bli bedre.',
            ],
          },
        ],
      },
      {
        id: 'logistics',
        no: '02',
        title: 'Logistikk',
        tagline: 'Innomotics · Siemens',
        items: [
          {
            name: 'Ordre og prosjekter opptil 170 millioner kroner',
            meta: 'Logistikkoordinering',
            desc: [
              'Som Supply Chain Specialist i Innomotics (Siemens) har jeg ansvar for logistikkoordinering av ordre og prosjekter med verdier opptil 170 millioner kroner – over 300 millioner kroner kumulativt.',
              'Innomotics er en av verdens ledende aktører innen lav-, middels- og høyspentmotorer med tilhørende varer og tjenester. Jobben handler like mye om kunde- og leverandørforhold som om selve logistikken.',
            ],
          },
          {
            name: 'Felles KPI-rapportering for logistikkteamet',
            meta: 'Eget initiativ',
            desc: [
              'Jeg tok initiativ til, og eierskap for, rapportering av KPI-er for hele logistikkteamet – noe som tidligere ble gjort individuelt.',
            ],
          },
        ],
        footer: 'Verktøy: SAP · Power BI · Excel · MS Planner · Teams',
      },
      {
        id: 'build',
        no: '03',
        title: 'Bygget på fritiden',
        tagline: 'KI · kode · spill',
        items: [
          {
            name: 'LO-FI Arcade',
            meta: 'Nettleserspill',
            tags: ['Spill det'],
            link: ARCADE_URL,
            desc: [
              'En liten LCD-inspirert spillsamling i én enkelt HTML-fil: Snake, Don’t Blink, Mirror Twins og Polarity – med toppliste og fargetema som følger poengsummen.',
              'Bygget på fritiden sammen med KI-verktøy, for å lære hva som faktisk er mulig når man kan beskrive en idé og iterere raskt.',
            ],
          },
          {
            name: 'Denne 3D-CV-en',
            meta: 'three.js',
            desc: [
              'Siden du ser på nå: en scrolldrevet 3D-CV bygget med React Three Fiber og three.js, basert på åpen kildekode fra Sen Zheng og tilpasset med KI.',
            ],
          },
        ],
      },
      {
        id: 'community',
        no: '04',
        title: 'Engasjement',
        tagline: 'Skoger IL · borettslag',
        items: [
          {
            name: 'Økonomiansvarlig, Skoger IL',
            meta: 'Frivillig verv',
            desc: [
              'Jeg styrer økonomien til fotballklubben: budsjettering, kontingenter, bøter og rapportering av regnskap.',
              'Fotball har fulgt meg siden barndommen, og jeg spiller fortsatt aktivt for Skoger i 6. divisjon.',
            ],
          },
          {
            name: 'Styreleder i borettslaget',
            meta: 'Frivillig verv',
            desc: [
              'Overordnet ansvar for koordinering av felles vedlikehold, drift av fellestjenester og andre forhold knyttet til borettslaget.',
            ],
          },
        ],
        footer: 'Språk: norsk · engelsk · gresk',
      },
    ],
  },
  en: {
    title: 'Projects',
    closeLabel: 'Back',
    openLabel: 'Open',
    hint: 'Keep scrolling',
    awardsLabel: 'Awards',
    visitLabel: 'Open',
    detailPlaceholder: 'Description coming soon',
    phImageLabel: 'Image / video',
    phButtonLabel: 'Link',
    countLabel: (n) => `${n} projects`,
    sections: [
      {
        id: 'insight',
        no: '01',
        title: 'Insight',
        tagline: 'USN · Jernia · NFF',
        items: [
          {
            name: 'Why do customers choose e-commerce platforms?',
            meta: 'Master thesis · 2021',
            tags: ['Grade A'],
            desc: [
              'Master thesis at the USN School of Business, University of South-Eastern Norway, written with the Norwegian retailer Jernia. We mapped which factors shape customers’ choice, word of mouth and repeat purchase when shopping online — and whether traditional web shops differ from large platforms such as Amazon and Zalando.',
              'The survey went to members of Jernia’s customer club. The analysis showed that product range and quality, delivery and reputation drive customers’ choices, while site efficiency, service offering, privacy and price did not.',
              'The findings give Norwegian online retailers insight they can use against global competitors.',
            ],
          },
          {
            name: 'The supporter experience at Ullevål',
            meta: 'Bachelor thesis · 2019',
            tags: ['With the Norwegian FA'],
            desc: [
              'Bachelor thesis written with the Football Association of Norway (NFF). We mapped attitudes and opinions among supporters at Ullevål Stadium on match day.',
              'Based on that insight we advised NFF on how to attract more supporters to national-team games and how to improve their experience.',
            ],
          },
        ],
      },
      {
        id: 'logistics',
        no: '02',
        title: 'Logistics',
        tagline: 'Innomotics · Siemens',
        items: [
          {
            name: 'Orders and projects worth up to NOK 170 million',
            meta: 'Logistics coordination',
            desc: [
              'As a Supply Chain Specialist at Innomotics (Siemens) I am responsible for the logistics coordination of orders and projects worth up to NOK 170 million — more than NOK 300 million in total.',
              'Innomotics is one of the world’s leading suppliers of low-, medium- and high-voltage motors and related products and services. The job is as much about customer and supplier relationships as about the logistics itself.',
            ],
          },
          {
            name: 'Shared KPI reporting for the logistics team',
            meta: 'Own initiative',
            desc: [
              'I initiated, and took ownership of, KPI reporting for the whole logistics team — something that used to be done individually.',
            ],
          },
        ],
        footer: 'Tools: SAP · Power BI · Excel · MS Planner · Teams',
      },
      {
        id: 'build',
        no: '03',
        title: 'Built in my spare time',
        tagline: 'AI · code · games',
        items: [
          {
            name: 'LO-FI Arcade',
            meta: 'Browser games',
            tags: ['Play it'],
            link: ARCADE_URL,
            desc: [
              'A tiny LCD-style game collection in a single HTML file: Snake, Don’t Blink, Mirror Twins and Polarity — with high scores and a colour theme that follows your score.',
              'Built in my spare time together with AI tools, to learn what is actually possible when you can describe an idea and iterate fast.',
            ],
          },
          {
            name: 'This 3D résumé',
            meta: 'three.js',
            desc: [
              'The page you are looking at: a scroll-driven 3D résumé built with React Three Fiber and three.js, based on open-source code by Sen Zheng and customised with AI.',
            ],
          },
        ],
      },
      {
        id: 'community',
        no: '04',
        title: 'Community',
        tagline: 'Skoger IL · housing co-op',
        items: [
          {
            name: 'Treasurer, Skoger IL',
            meta: 'Volunteer role',
            desc: [
              'I run the football club’s finances: budgeting, membership fees, fines and financial reporting.',
              'Football has been with me since childhood, and I still play actively for Skoger in the 6th division.',
            ],
          },
          {
            name: 'Chair of the housing cooperative',
            meta: 'Volunteer role',
            desc: [
              'Overall responsibility for coordinating shared maintenance, running common services and other matters concerning the cooperative.',
            ],
          },
        ],
        footer: 'Languages: Norwegian · English · Greek',
      },
    ],
  },
}

// Section cover images (left side of each gallery card): put files in public/works/covers/
// and map them here by section id. Without a cover the card shows its big number instead.
export const SECTION_COVERS: Record<string, string> = {}

// 统计一个板块的作品数（items 或 groups 求和），用于索引行 hover 显示
export function sectionCount(section: WorkSection): number {
  if (section.items) return section.items.length
  if (section.groups) return section.groups.reduce((n, g) => n + g.items.length, 0)
  return 0
}
