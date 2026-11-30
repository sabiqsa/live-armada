import type { Relationship, Resource } from './types'

export type IncludedIndex = Map<string, Resource>

const keyOf = (type: string, id: string) => `${type}:${id}`

/** Index `included` supaya lookup relasi O(1), bukan .find() berulang per card. */
export function indexIncluded(included: readonly Resource[] | undefined): IncludedIndex {
  const index: IncludedIndex = new Map()
  for (const resource of included ?? []) {
    index.set(keyOf(resource.type, resource.id), resource)
  }
  return index
}

/** Ambil resource relasi dari `included`. Hasil null jika relasi kosong atau tidak di-include. */
export function resolveRelationship<T extends Resource>(
  relationship: Relationship | undefined,
  index: IncludedIndex,
): T | null {
  const ref = relationship?.data
  if (!ref) return null
  return (index.get(keyOf(ref.type, ref.id)) as T | undefined) ?? null
}
