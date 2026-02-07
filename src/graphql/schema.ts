export const typeDefs = `#graphql
  enum Status {
    OK
    WARN
    ERROR
  }

  enum Language {
    en
    ro
    de
  }

  enum AssetSortKey {
    name
    status
    updatedAt
    score
  }

  enum SortDirection {
    asc
    desc
  }

  type Asset {
    id: ID!
    name: String!
    status: Status!
    location: String!
    score: Int!
    updatedAt: String!
    createdAt: String!
  }

  type AssetPage {
    items: [Asset!]!
    total: Int!
    limit: Int!
    offset: Int!
  }

  type KpiSnapshot {
    id: ID!
    label: String!
    value: String!
    delta: Int
    unit: String
    createdAt: String!
  }

  type AppConfig {
    id: ID!
    siteName: String!
    language: Language!
    refreshInterval: Int!
    enableAlerts: Boolean!
    threshold: Int!
    updatedAt: String!
  }

  type Health {
    status: String!
    service: String!
    version: String!
    timestamp: String!
  }

  input AssetFilterInput {
    q: String
    status: Status
    location: String
  }

  input AssetCreateInput {
    name: String!
    status: Status!
    location: String!
    score: Int!
  }

  input AssetUpdateInput {
    name: String
    status: Status
    location: String
    score: Int
  }

  input ConfigUpdateInput {
    siteName: String
    language: Language
    refreshInterval: Int
    enableAlerts: Boolean
    threshold: Int
  }

  input KpiSnapshotInput {
    label: String!
    value: String!
    delta: Int
    unit: String
  }

  type Query {
    health: Health!
    assets(
      filter: AssetFilterInput
      sortKey: AssetSortKey
      sortDir: SortDirection
      limit: Int = 20
      offset: Int = 0
    ): AssetPage!
    asset(id: ID!): Asset
    kpis(limit: Int = 6): [KpiSnapshot!]!
    config: AppConfig!
  }

  type Mutation {
    createAsset(input: AssetCreateInput!): Asset!
    updateAsset(id: ID!, patch: AssetUpdateInput!): Asset!
    deleteAsset(id: ID!): Boolean!
    updateConfig(patch: ConfigUpdateInput!): AppConfig!
    createKpiSnapshot(input: KpiSnapshotInput!): KpiSnapshot!
  }
`;
