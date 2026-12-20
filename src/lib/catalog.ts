import culture from './content/culture.json'
import economie from './content/economie.json'
import geographie from './content/geographie.json'
import histoire from './content/histoire.json'
import litterature from './content/litterature.json'
import nature from './content/nature.json'
import sante from './content/sante.json'
import science from './content/science.json'
import sport from './content/sport.json'
import technologie from './content/technologie.json'

export type Lang = 'fr' | 'en'
type L10n = Record<Lang, string>
type ThemeTexts = Record<Lang, string[]>

export interface CatalogTheme { id: string; name: L10n }
export interface CatalogCategory { id: string; name: L10n; themes: CatalogTheme[] }

const t = (id: string, fr: string, en: string): CatalogTheme => ({ id, name: { fr, en } })

export const CATALOG: CatalogCategory[] = [
  { id: 'technologie', name: { fr: 'Technologie', en: 'Technology' }, themes: [
    t('ia', 'Intelligence artificielle', 'Artificial intelligence'), t('cloud', 'Informatique en nuage', 'Cloud computing'),
    t('cybersecurite', 'Cybersécurité', 'Cybersecurity'), t('blockchain', 'Blockchain', 'Blockchain'),
    t('robotique', 'Robotique', 'Robotics'), t('internet', "Histoire d'internet", 'History of the internet') ] },
  { id: 'science', name: { fr: 'Science', en: 'Science' }, themes: [
    t('astronomie', 'Astronomie', 'Astronomy'), t('physique', 'Physique', 'Physics'), t('chimie', 'Chimie', 'Chemistry'),
    t('mathematiques', 'Mathématiques', 'Mathematics'), t('genetique', 'Génétique', 'Genetics'), t('energie', 'Énergies renouvelables', 'Renewable energy') ] },
  { id: 'nature', name: { fr: 'Nature', en: 'Nature' }, themes: [
    t('oceans', 'Les océans', 'The oceans'), t('forets', 'Les forêts', 'Forests'), t('animaux', 'Le monde animal', 'The animal kingdom'),
    t('climat', 'Le climat', 'Climate'), t('volcans', 'Les volcans', 'Volcanoes'), t('biodiversite', 'La biodiversité', 'Biodiversity') ] },
  { id: 'histoire', name: { fr: 'Histoire', en: 'History' }, themes: [
    t('egypte', "L'Égypte ancienne", 'Ancient Egypt'), t('rome', 'La Rome antique', 'Ancient Rome'), t('moyen-age', 'Le Moyen Âge', 'The Middle Ages'),
    t('renaissance', 'La Renaissance', 'The Renaissance'), t('revolution-industrielle', 'La révolution industrielle', 'The Industrial Revolution'),
    t('empires-afrique', "Les empires d'Afrique de l'Ouest", 'The empires of West Africa') ] },
  { id: 'geographie', name: { fr: 'Géographie', en: 'Geography' }, themes: [
    t('afrique', 'Le continent africain', 'The African continent'), t('europe', "L'Europe", 'Europe'), t('asie', "L'Asie", 'Asia'),
    t('ameriques', 'Les Amériques', 'The Americas'), t('deserts', 'Les déserts', 'Deserts'), t('montagnes', 'Les montagnes', 'Mountains') ] },
  { id: 'culture', name: { fr: 'Culture', en: 'Culture' }, themes: [
    t('cinema', 'Le cinéma', 'Cinema'), t('musique', 'La musique', 'Music'), t('peinture', 'La peinture', 'Painting'),
    t('cuisine', 'La cuisine du monde', 'World cuisine'), t('architecture', "L'architecture", 'Architecture'), t('theatre', 'Le théâtre', 'Theatre') ] },
  { id: 'sante', name: { fr: 'Santé', en: 'Health' }, themes: [
    t('sommeil', 'Le sommeil', 'Sleep'), t('nutrition', 'La nutrition', 'Nutrition'), t('activite-physique', "L'activité physique", 'Physical activity'),
    t('stress', 'La gestion du stress', 'Managing stress'), t('hydratation', "L'hydratation", 'Hydration'), t('vaccins', 'Les vaccins', 'Vaccines') ] },
  { id: 'economie', name: { fr: 'Économie', en: 'Economy' }, themes: [
    t('entrepreneuriat', "L'entrepreneuriat", 'Entrepreneurship'), t('finance', 'La finance personnelle', 'Personal finance'), t('marketing', 'Le marketing', 'Marketing'),
    t('commerce', 'Le commerce international', 'International trade'), t('epargne', "L'épargne et l'investissement", 'Saving and investing'), t('travail', 'Le monde du travail', 'The world of work') ] },
  { id: 'litterature', name: { fr: 'Littérature', en: 'Literature' }, themes: [
    t('poesie', 'La poésie', 'Poetry'), t('roman', 'Le roman', 'The novel'), t('fables', 'Les fables et les contes', 'Fables and tales'),
    t('philosophie', 'La philosophie', 'Philosophy'), t('ecriture', "L'art d'écrire", 'The craft of writing'), t('lecture', 'Le plaisir de lire', 'The joy of reading') ] },
  { id: 'sport', name: { fr: 'Sport', en: 'Sports' }, themes: [
    t('football', 'Le football', 'Football'), t('athletisme', "L'athlétisme", 'Athletics'), t('basketball', 'Le basketball', 'Basketball'),
    t('natation', 'La natation', 'Swimming'), t('echecs', 'Les échecs', 'Chess'), t('cyclisme', 'Le cyclisme', 'Cycling') ] },
]

const TEXTS: Record<string, ThemeTexts> = {
  ...(technologie as Record<string, ThemeTexts>), ...(science as Record<string, ThemeTexts>), ...(nature as Record<string, ThemeTexts>),
  ...(histoire as Record<string, ThemeTexts>), ...(geographie as Record<string, ThemeTexts>), ...(culture as Record<string, ThemeTexts>),
  ...(sante as Record<string, ThemeTexts>), ...(economie as Record<string, ThemeTexts>), ...(litterature as Record<string, ThemeTexts>),
  ...(sport as Record<string, ThemeTexts>),
}

export const THEME_COUNT = CATALOG.reduce((n, c) => n + c.themes.length, 0)
export const DEFAULT_TEXT_ID = 'technologie/ia'

/** Paragraphes d'un thème dans une langue (repli sur le thème par défaut). */
export function getParagraphs(textId: string, lang: Lang): string[] {
  return (TEXTS[textId] ?? TEXTS[DEFAULT_TEXT_ID])[lang]
}

/** Texte final : `paragraphs` = nombre de paragraphes retenus (0 ou absent = tout), séparés par un espace. */
export function buildText(textId: string, lang: Lang, paragraphs = 0): string {
  const all = getParagraphs(textId, lang)
  const n = paragraphs > 0 ? Math.min(paragraphs, all.length) : all.length
  return all.slice(0, n).join(' ')
}

export function buildParagraphs(textId: string, lang: Lang, paragraphs = 0): string[] {
  const all = getParagraphs(textId, lang)
  return all.slice(0, paragraphs > 0 ? Math.min(paragraphs, all.length) : all.length)
}

export const randomTextId = () => {
  const c = CATALOG[Math.floor(Math.random() * CATALOG.length)]
  return `${c.id}/${c.themes[Math.floor(Math.random() * c.themes.length)].id}`
}

export function labelFor(textId: string, lang: Lang) {
  const [cid, tid] = textId.split('/')
  const c = CATALOG.find((x) => x.id === cid)
  const th = c?.themes.find((x) => x.id === tid)
  return { category: c?.name[lang] ?? cid, theme: th?.name[lang] ?? tid }
}
