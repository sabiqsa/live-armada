/** Tipe generik untuk respons JSON:API (https://jsonapi.org) yang dipakai MBTA V3. */

export interface ResourceIdentifier<TType extends string = string> {
  type: TType
  id: string
}

export interface Relationship<TType extends string = string> {
  data: ResourceIdentifier<TType> | null
  links?: { related?: string; self?: string }
}

export interface Resource<
  TType extends string = string,
  // `object` (bukan Record<string, unknown>) supaya interface atribut tanpa index signature tetap cocok
  TAttributes extends object = object,
  TRelationships extends Record<string, Relationship> = Record<string, Relationship>,
> {
  type: TType
  id: string
  attributes: TAttributes
  relationships?: Partial<TRelationships>
  links?: { self?: string }
}

export interface PaginationLinks {
  first?: string
  last?: string
  next?: string
  prev?: string
  self?: string
}

export interface CollectionDocument<
  TResource extends Resource,
  TIncluded extends Resource = Resource,
> {
  data: TResource[]
  included?: TIncluded[]
  links?: PaginationLinks
}

export interface SingleDocument<TResource extends Resource, TIncluded extends Resource = Resource> {
  data: TResource
  included?: TIncluded[]
}
