import { expect, test } from 'vitest'
import { csvFilename, csvText } from './csv'

test.each([
  ['José García Rodríguez 0001 per year', 'josé-garcía-rodríguez-0001-per-year.csv'],
  ['计算机科学 per year', '计算机科学-per-year.csv'],
  ['Иван Петров per year', 'иван-петров-per-year.csv'],
  ['पेपर per year', 'पेपर-per-year.csv'],
  ['papers shown', 'papers-shown.csv'],
  ['researchers shown', 'researchers-shown.csv'],
])('keeps letters and digits in the file name for %s', (name, expected) => {
  expect(csvFilename(name)).toBe(expected)
})

test('plain English names give the same file name as before', () => {
  for (const name of ['papers shown', 'researchers shown', 'people in this network', 'topics Machine Learning']) {
    expect(csvFilename(name)).toBe(`${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.csv`)
  }
})

test('a name without letters or digits gives a usable file name', () => {
  expect(csvFilename('')).toBe('export.csv')
  expect(csvFilename('  ')).toBe('export.csv')
  expect(csvFilename('!!!')).toBe('export.csv')
  expect(csvFilename('— 2024 —')).toBe('2024.csv')
})

test('characters Windows does not allow never appear', () => {
  const name = csvFilename('a<b>c:d"e/f\\g|h?i*j\u0000\u001f.csv')
  expect(name).toBe('a-b-c-d-e-f-g-h-i-j-csv.csv')
  expect(name).not.toMatch(/[<>:"/\\|?*\u0000-\u001f]/)
})

type Row = { name: string | null; papers?: number }
const columns = [
  { label: 'Name', value: (row: Row) => row.name },
  { label: 'Papers', value: (row: Row) => row.papers },
]

test('the file starts with a byte order mark and the labels', () => {
  expect(csvText([{ name: 'A', papers: 2 }, { name: 'B', papers: 3 }], columns)).toBe('\uFEFF"Name","Papers"\n"A","2"\n"B","3"')
})

test.each([
  ['a comma', 'Stonebraker, Michael', '"Stonebraker, Michael"'],
  ['double quotes', 'The "best" paper', '"The ""best"" paper"'],
  ['a line break', 'first\nsecond', '"first\nsecond"'],
  ['accents', 'Uğur Çetintemel', '"Uğur Çetintemel"'],
])('keeps %s in a value', (_, name, cell) => {
  expect(csvText([{ name, papers: 1 }], columns)).toBe(`\uFEFF"Name","Papers"\n${cell},"1"`)
})

test('quotes in a label are escaped too', () => {
  expect(csvText([], [{ label: 'Name, "short"', value: () => '' }])).toBe('\uFEFF"Name, ""short"""')
})

test('missing values are empty and zero stays zero', () => {
  expect(csvText([{ name: null }, { name: '', papers: 0 }], columns)).toBe('\uFEFF"Name","Papers"\n"",""\n"","0"')
})

test('no rows give only the labels', () => {
  expect(csvText([], columns)).toBe('\uFEFF"Name","Papers"')
})
