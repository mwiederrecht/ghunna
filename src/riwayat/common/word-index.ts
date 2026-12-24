/** Index positional farsh entries once by their own verse count. Resolver
 * closures preserve the table-specific site type without unsafe casts. */
export interface PositionalWord { readonly surah: number; readonly ayah: number; readonly word: number }
export interface IndexedWord<S extends PositionalWord, P, R> {
  readonly site: S;
  readonly resolve: (positions: readonly P[], start: boolean, stop: boolean) => R | undefined;
}

export class WordTableIndex<S extends PositionalWord, P, R> {
  private readonly verses = new Map<string, IndexedWord<S, P, R>[]>();

  add<T extends S>(sites: readonly T[], resolve: (site: T, positions: readonly P[], start: boolean, stop: boolean) => R | undefined): void {
    for (const site of sites) {
      const key = `${site.surah}:${site.ayah}`, entries = this.verses.get(key) ?? [];
      entries.push({ site, resolve: (positions, start, stop) => resolve(site, positions, start, stop) });
      this.verses.set(key, entries);
    }
  }

  get(surah: number, ayah: number): readonly IndexedWord<S, P, R>[] {
    return this.verses.get(`${surah}:${ayah}`) ?? [];
  }
}
