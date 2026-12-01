import { motion } from 'framer-motion'
import { FOCUS_POINTS } from '../data/focusPoints'
import type { Lang } from '../i18n'

// Résumé timeline (bilingual). One entry per camera stop: the number and order of
// entries must match FOCUS_POINTS in data/focusPoints.ts.
// Source: the owner's CV (March 2024) — update here when it changes.
interface ResumeGroup {
  heading: string
  sub?: string
  items?: string[]
}
interface ResumeEntry {
  period: string
  place: string
  role?: string
  points?: string[]
  groups?: ResumeGroup[]
}
const RESUME: Record<Lang, { title: string; entries: ResumeEntry[] }> = {
  nb: {
    title: 'CV',
    entries: [
      {
        period: '2016 – 2022',
        place: 'DB Schenker · Drammen',
        role: 'Kontor- og lagermedarbeider (vikar, ca. 70 % ved siden av studiene)',
        points: [
          'Vikarierte i alle kontorstillingene på terminalen – fra resepsjon til logistikkoordinering',
          'Steppet inn for formenn, med ansvar for å fordele oppgaver',
          'Jobbet på gulvet med konstant blikk for bedre prosesser',
        ],
      },
      {
        period: '2016 – 2019',
        place: 'Universitetet i Sørøst-Norge',
        role: 'Bachelor i økonomi og ledelse · innovasjon og entreprenørskapsledelse',
        points: [
          'Bacheloroppgave i samarbeid med Norges Fotballforbund: kartla holdninger og meninger blant supportere på Ullevål stadion på kampdag',
          'Ga NFF råd om hvordan flere kan trekkes til landskampene – og få en bedre opplevelse',
          'Karakter: B',
        ],
      },
      {
        period: '2019 – 2021',
        place: 'Universitetet i Sørøst-Norge',
        role: 'Master i økonomi og ledelse (siviløkonom) · markedsføringsledelse',
        points: [
          'Masteroppgave i samarbeid med Jernia: hvorfor velger kunder store netthandelsplattformer fremfor tradisjonelle nettbutikker?',
          'Fant at produktutvalg og -kvalitet, levering og omdømme er det som driver kundenes valg',
          'Karakter: A',
        ],
      },
      {
        period: '2022 – nå',
        place: 'Innomotics (Siemens) · Oslo',
        role: 'Supply Chain Specialist',
        points: [
          'Logistikkoordinering av ordre og prosjekter på opptil 170 millioner kroner – over 300 millioner kumulativt',
          'Tok initiativ til felles KPI-rapportering for hele logistikkteamet, som tidligere ble gjort individuelt',
          'Kundekontakt fra små engangskunder til store aktører som Aker BP',
        ],
      },
      {
        period: 'Ved siden av jobben',
        place: 'Frivillige verv',
        groups: [
          {
            heading: 'Skoger IL',
            sub: 'økonomiansvarlig og spiller',
            items: [
              'Styrer økonomien i fotballklubben: budsjett, kontingenter, bøter og regnskapsrapportering',
              'Spiller fortsatt aktivt i 6. divisjon',
            ],
          },
          {
            heading: 'Borettslaget',
            sub: 'styreleder',
            items: ['Overordnet ansvar for felles vedlikehold, drift og fellestjenester'],
          },
        ],
      },
    ],
  },
  en: {
    title: 'Résumé',
    entries: [
      {
        period: '2016 – 2022',
        place: 'DB Schenker · Drammen',
        role: 'Office & warehouse associate (temp, approx. 70% alongside my studies)',
        points: [
          'Covered every office role at the terminal — from reception to logistics coordination',
          'Stood in for foremen, responsible for delegating tasks',
          'Worked the floor with a constant eye for better processes',
        ],
      },
      {
        period: '2016 – 2019',
        place: 'University of South-Eastern Norway',
        role: 'BSc in Business Administration · Innovation & Entrepreneurship',
        points: [
          'Bachelor thesis with the Football Association of Norway: mapped supporter attitudes at Ullevål Stadium on match day',
          'Advised the association on how to draw more supporters to national-team games — and improve their experience',
          'Grade: B',
        ],
      },
      {
        period: '2019 – 2021',
        place: 'University of South-Eastern Norway',
        role: 'MSc in Business Administration (siviløkonom) · Marketing Management',
        points: [
          'Master thesis with the retailer Jernia: why do customers choose large e-commerce platforms over traditional online stores?',
          'Found that product range and quality, delivery and reputation are what drive customers’ choices',
          'Grade: A',
        ],
      },
      {
        period: '2022 – now',
        place: 'Innomotics (Siemens) · Oslo',
        role: 'Supply Chain Specialist',
        points: [
          'Logistics coordination of orders and projects worth up to NOK 170 million — over NOK 300 million in total',
          'Initiated shared KPI reporting for the whole logistics team, previously done individually',
          'Customer contact ranging from one-off buyers to major accounts such as Aker BP',
        ],
      },
      {
        period: 'Alongside work',
        place: 'Volunteering',
        groups: [
          {
            heading: 'Skoger IL',
            sub: 'treasurer and player',
            items: [
              'Run the football club’s finances: budgeting, membership fees, fines and financial reporting',
              'Still playing actively in the 6th division',
            ],
          },
          {
            heading: 'Housing cooperative',
            sub: 'chair of the board',
            items: ['Overall responsibility for shared maintenance, operations and common services'],
          },
        ],
      },
    ],
  },
}

const POINT_ORDER = FOCUS_POINTS

const EASE = [0.22, 1, 0.36, 1]
const containerV = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } },
}
const itemV = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
}

function Group({ group }: { group: ResumeGroup }) {
  return (
    <motion.div className="tl-group" variants={itemV}>
      <div className="tl-group-head">
        <span>{group.heading}</span>
        {group.sub && <span className="tl-group-sub">{group.sub}</span>}
      </div>
      {group.items && (
        <ul className="tl-points">
          {group.items.map((it, i) => (
            <li key={i}>{it}</li>
          ))}
        </ul>
      )}
    </motion.div>
  )
}

function Entry({ entry, index }: { entry: ResumeEntry; index: number }) {
  return (
    <motion.div
      className="tl-entry"
      data-point={POINT_ORDER[index]}
      variants={containerV}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-12% 0px -12% 0px' }}
    >
      <motion.span className="tl-dot" variants={itemV} aria-hidden="true" />
      {/* tl-body 包住文字内容（点保持在外做时间轴标记）：移动端可给它加卡片衬底，
          且它紧贴内容高度，不含 tl-entry 用于排布的大 padding。
          用普通 div（非 motion）：framer 变体经 React context 穿透它，叶子元素仍是
          tl-entry 的直接 stagger 子级，入场动画与包裹前完全一致。 */}
      <div className="tl-body">
        <motion.div className="tl-period" variants={itemV}>
          {entry.period}
        </motion.div>
        <motion.div className="tl-head" variants={itemV}>
          <h3 className="tl-place">{entry.place}</h3>
        </motion.div>
        {entry.role && (
          <motion.div className="tl-role" variants={itemV}>
            {entry.role}
          </motion.div>
        )}
        {entry.points && (
          <motion.ul className="tl-points" variants={itemV}>
            {entry.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </motion.ul>
        )}
        {entry.groups && entry.groups.map((g, i) => <Group key={i} group={g} />)}
      </div>
    </motion.div>
  )
}

export default function Resume({ lang }: { lang: Lang }) {
  const data = RESUME[lang]
  return (
    <section className="resume" lang={lang}>
      <motion.h2
        className="resume-title"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        {data.title}
      </motion.h2>
      <div className="timeline">
        {data.entries.map((e, i) => (
          <Entry key={i} entry={e} index={i} />
        ))}
      </div>
    </section>
  )
}
