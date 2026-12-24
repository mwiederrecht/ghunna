/** A cited lexical choice. The first reading is the table's preferred reading. */
export interface FarshReading<Option extends string = string> {
  readonly name: string;
  readonly option: Option;
}

export type FarshEntry<Option extends string = string> = {
  readonly poemLines: readonly [number, ...number[]];
  readonly parameter: string;
  readonly readings: readonly [FarshReading<Option>, ...FarshReading<Option>[]];
} & ({ readonly surah: number; readonly ayah: number; readonly word: number; readonly everywhere?: never }
  | { readonly everywhere: string; readonly surah?: never; readonly ayah?: never; readonly word?: never });
