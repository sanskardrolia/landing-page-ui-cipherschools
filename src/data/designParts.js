import {
  Archive, Box, Cloud, Cog, Database, DatabaseBackup, Globe, Layers, ListOrdered, Monitor, Network, Puzzle, Scale, Search, Server, Zap
} from 'lucide-react';

/* The components of the System Design board: name and icon by kind (capacities are in utils/designSim.js) */
export const PARTS = {
  client: { label: 'Client', Icon: Monitor },
  dns: { label: 'DNS', Icon: Globe },
  cdn: { label: 'CDN', Icon: Cloud },
  lb: { label: 'Load Balancer', Icon: Scale },
  gateway: { label: 'API Gateway', Icon: Network },
  app: { label: 'App Server', Icon: Server },
  service: { label: 'Microservice', Icon: Box },
  cache: { label: 'Cache', Icon: Zap },
  sql: { label: 'SQL DB', Icon: Database },
  nosql: { label: 'NoSQL DB', Icon: Layers },
  replica: { label: 'Read Replica', Icon: DatabaseBackup },
  queue: { label: 'Message Queue', Icon: ListOrdered },
  worker: { label: 'Worker', Icon: Cog },
  storage: { label: 'Object Storage', Icon: Archive },
  search: { label: 'Search Index', Icon: Search },
  custom: { label: 'Custom', Icon: Puzzle }
};
