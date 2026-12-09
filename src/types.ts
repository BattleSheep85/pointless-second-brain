export type NodeKind = 'project' | 'stack' | 'thought';

export interface CommitEntry {
  hash: string;
  date: string;
  subject: string;
  projectId: string;
  projectLabel: string;
}

export interface BrainNode {
  id: string;
  label: string;
  kind: NodeKind;
  category: string;
  summary: string;
  runsOn?: string;
  repo?: string;
  localPath?: string;
  openIssues: number;
  closedIssues: number;
  issueSamples: string[];
  recentCommits: CommitEntry[];
  tags: string[];
  featuredIn3D: boolean;
  activityScore: number;
  createdAt?: string;
}

export interface BrainEdge {
  source: string;
  target: string;
  kind: 'cluster' | 'host' | 'stack' | 'kit' | 'assoc';
}

export interface SystemTimer {
  unit: string;
  label: string;
  left: string;
  leftMinutes: number;
  passed: string;
}

export interface ClusterEndpoint {
  id: number;
  name: string;
  status: number;
  running: number;
  stopped: number;
  stacks: number;
  cpus: number;
  memGB: number;
}

export interface ClusterStack {
  id: number;
  name: string;
  status: number;
  featured: boolean;
  role: string;
}

export interface CommitDayBucket {
  day: string;
  count: number;
}

export interface BrainDataPayload {
  generatedAt: string;
  nodes: BrainNode[];
  edges: BrainEdge[];
  recentCommits: CommitEntry[];
  commitVelocity: CommitDayBucket[];
  timers: SystemTimer[];
  clusters: {
    capturedAt: string;
    endpoints: ClusterEndpoint[];
    stacks: ClusterStack[];
  };
  stats: {
    totalProjects: number;
    totalStacks: number;
    totalThoughts: number;
    totalOpenIssues: number;
    totalClosedIssues: number;
    machineOpenIssues: number;
    activeTimers: number;
    runningContainers: number;
    totalContainers: number;
    dirtyRepos: number;
    dirtyRepoNames: string[];
  };
  machineIssues: string[];
}

export interface ProcessMetric {
  name: string;
  cpu: number;
  mem: number;
}

export interface TelemetryPayload {
  timestamp: number;
  hostname: string;
  cpuModel: string;
  cpuTotal: number;
  cpuCores: number[];
  memUsedPct: number;
  memUsedGB: number;
  memTotalGB: number;
  netRxKBps: number;
  netTxKBps: number;
  loadAvg: [number, number, number];
  uptimeSeconds: number;
  gpuBusyPct: number;
  vramUsedGB: number;
  vramTotalGB: number;
  diskUsedGB: number;
  diskTotalGB: number;
  diskUsedPct: number;
  activeSockets: number;
  topProcesses: ProcessMetric[];
  sensors: {
    gpuEdge: number;
    gpuJunction: number;
    gpuMem: number;
    gpuFanRpm: number;
    gpuWatts: number;
    gpuVdd: number;
    nvmeTemp: number;
    ramTemp: number;
    nicTemp: number;
  };
}
