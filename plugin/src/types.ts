export interface WorkbenchEntryLink {
  label: string;
  target: string;
}

export interface WorkbenchEntryGroup {
  title: string;
  domain: string;
  icon: string;
  hubTarget?: string;
  links: WorkbenchEntryLink[];
}

export interface WorkbenchConfig {
  version: string;
  userName: string;
  greetingLocale: "en" | "zh";
  showDateBadge: boolean;
  pinWorkbenchTab: boolean;
  quickActions: {
    dailyFolder: string;
    dailyFormat: string;
    dailyTemplate: string;
    dailyLogHeading: string;
    projectTemplate: string;
    inboxFolder: string;
    ingestRulesPath: string;
    healthReportPath: string;
    memoryIndexPath: string;
    agentHandbookPath?: string;
    crossPitfallBase: string;
    promotionBase?: string;
  };
  projects: {
    folder: string;
    archiveFolder: string;
    limit: number;
    statusFilter: string[];
    staleDaysThreshold: number;
    defaultCoversByDomain: Record<string, string[]>;
    viewAllTarget: string;
  };
  todos: {
    projectFolder: string;
    projectSectionHeading: string;
    weeklyFolder: string;
    weeklySectionHeading: string;
    weeklyTemplate: string;
    allowInlineCreate: boolean;
    uncompletedFirst: boolean;
    visibleLimit: number;
  };
  recentEdits: {
    limit: number;
    excludes: string[];
    moreTarget: string;
  };
  entryGroups: WorkbenchEntryGroup[];
  shelf: {
    enabled: boolean;
    collapsed: boolean;
    title: string;
    requirePinned: boolean;
    limit: number;
    viewAllTarget: string;
  };
}

export interface WorkbenchPluginData {
  viewCounts: Record<string, number>;
  shelfCollapsed?: boolean;
}

export interface IngestRules {
  version: string;
  validDomains: string[];
  validTypes: string[];
  hubByDomain: Record<string, string>;
  pathSanitization: Array<{ pattern: string; replacement: string }>;
  secretBlockPatterns: string[];
  routingRules: Array<{ match: string[]; domain: string; defaultSubdir: string }>;
  typeKeywords: Record<string, string[]>;
  scoring: {
    table_or_error: number;
    service_or_component: number;
    same_project: number;
    shared_tag: number;
    minScore: number;
    maxRelated: number;
  };
  entityDictionary: Array<{ name: string; category: string; aliases: string[] }>;
}

export interface TodoRecord {
  filePath: string;
  lineIndex: number;
  projectLabel: string;
  isWeekly: boolean;
  text: string;
  done: boolean;
}

export const DEFAULT_CONFIG: WorkbenchConfig = {
  version: "3.6",
  userName: "Developer",
  greetingLocale: "en",
  showDateBadge: true,
  pinWorkbenchTab: true,
  quickActions: {
    dailyFolder: "80-Journal/Daily",
    dailyFormat: "YYYY/YYYY-MM-DD",
    dailyTemplate: "70-Templates/T-每日日记.md",
    dailyLogHeading: "工作流水",
    projectTemplate: "70-Templates/T-在推专题主页.md",
    inboxFolder: "10-Inbox",
    ingestRulesPath: "00-Meta/ingest-rules.json",
    healthReportPath: "00-Meta/深度体检报告.md",
    memoryIndexPath: "50-Agent-Context/上下文索引.md",
    agentHandbookPath: "00-Meta/Agent协作与检索验收手册.md",
    crossPitfallBase: "00-Meta/Bases/跨线排障与踩坑总表.base",
    promotionBase: "00-Meta/Bases/晋升与保鲜总览.base",
  },
  projects: {
    folder: "20-Projects",
    archiveFolder: "90-Archive/Projects",
    limit: 4,
    statusFilter: ["active"],
    staleDaysThreshold: 14,
    defaultCoversByDomain: {
      "工程架构": ["00-Meta/Assets/covers/cover-domain-1.jpg"],
      "产品与项目": ["00-Meta/Assets/covers/cover-domain-2.jpg"],
      "AI与效能": ["00-Meta/Assets/covers/cover-domain-3.jpg"],
      "系统": ["00-Meta/Assets/covers/cover-system.jpg"],
    },
    viewAllTarget: "00-Meta/Bases/在推专题总览.base",
  },
  todos: {
    projectFolder: "20-Projects",
    projectSectionHeading: "本周待办",
    weeklyFolder: "80-Journal/Weekly",
    weeklySectionHeading: "本周杂项待办",
    weeklyTemplate: "70-Templates/T-每周周记.md",
    allowInlineCreate: true,
    uncompletedFirst: true,
    visibleLimit: 6,
  },
  recentEdits: {
    limit: 5,
    excludes: ["50-Agent-Context/", "00-Meta/Assets/", "70-Templates/", "60-Runtime/"],
    moreTarget: "00-Meta/Bases/全库索引.base",
  },
  entryGroups: [
    {
      title: "工程架构",
      domain: "工程架构",
      icon: "globe",
      hubTarget: "30-Knowledge/00-场景枢纽/工程架构总览.md",
      links: [
        { label: "排障与踩坑记录", target: "00-Meta/Bases/跨线排障与踩坑总表.base#工程架构排障" },
        { label: "架构与发布 SOP", target: "00-Meta/Bases/全库索引.base#工程架构SOP" },
      ],
    },
    {
      title: "产品与项目",
      domain: "产品与项目",
      icon: "activity",
      hubTarget: "30-Knowledge/00-场景枢纽/产品与项目总览.md",
      links: [
        { label: "排障与踩坑记录", target: "00-Meta/Bases/跨线排障与踩坑总表.base#产品与项目排障" },
        { label: "项目规范 SOP", target: "00-Meta/Bases/全库索引.base#产品与项目SOP" },
      ],
    },
    {
      title: "AI 与效能",
      domain: "AI与效能",
      icon: "cpu",
      hubTarget: "30-Knowledge/00-场景枢纽/AI与效能总览.md",
      links: [
        { label: "排障与踩坑记录", target: "00-Meta/Bases/跨线排障与踩坑总表.base#AI与效能排障" },
        { label: "AI 工作流 SOP", target: "00-Meta/Bases/全库索引.base#AI与效能SOP" },
      ],
    },
  ],
  shelf: {
    enabled: true,
    collapsed: false,
    title: "高频速查",
    requirePinned: true,
    limit: 6,
    viewAllTarget: "00-Meta/Bases/全库索引.base#高频速查",
  },
};
