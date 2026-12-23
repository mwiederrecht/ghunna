/** A cited lexical choice. The first reading is the table's preferred reading. */
export interface FarshReading<Option extends string = string> {
  readonly name: string;
  readonly option: Option;
}

export interface FarshEntry<Option extends string = string> {
  readonly surah: number;
  readonly ayah: number;
  readonly word: number;
  readonly poemLines: readonly [number, ...number[]];
  readonly parameter: string;
  readonly readings: readonly [FarshReading<Option>, ...FarshReading<Option>[]];
}

export function selectFarshReading<Option extends string>(entry: FarshEntry<Option>, option?: Option): FarshReading<Option> {
  const selected = option === undefined ? entry.readings[0] : entry.readings.find((reading) => reading.option === option);
  if (!selected) throw new RangeError(`Unsupported ${entry.parameter} reading: ${option}`);
  return selected;
}
