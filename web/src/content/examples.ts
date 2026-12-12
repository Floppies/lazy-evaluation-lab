export const examples = [
  {
    id: 'arithmetic',
    name: 'Simple arithmetic',
    source: 'main = 1 + 2',
  },
  {
  id: 'sharing',
  name: 'Lazy sharing',
  source: 'main = let { x = 1 + 2 } in x + x',
  },
  {
    id: 'lists',
    name: 'Lists',
    source: 'main = [1, 2, 3]',
  },
] as const

export type ExampleId = (typeof examples)[number]['id']