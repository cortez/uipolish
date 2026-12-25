// Deterministic, zero-I/O static craft scanner shared by the MCP `audit_code`
// tool and `bin/uipolish.mjs` CLI. Single source of truth lives in `scanner.mjs`.

import {
  SEVERITY_ORDER as rawSeverityOrder,
  auditCode as rawAuditCode,
  auditFiles as rawAuditFiles,
  formatAuditMarkdown as rawFormatAuditMarkdown,
  formatBatchAuditMarkdown as rawFormatBatchAuditMarkdown,
} from "./scanner.mjs";

export type AuditSeverity = "HIGH" | "MEDIUM" | "LOW";

export type AuditFinding = {
  rule: string;
  severity: AuditSeverity;
  topic: string;
  line: number;
  match: string;
  fix: string;
};

export type BatchFileEntry = {
  filename?: string;
  code: string;
};

export type BatchAuditFinding = AuditFinding & {
  file: string;
};

export const SEVERITY_ORDER = rawSeverityOrder as Record<AuditSeverity, number>;
export const auditCode = rawAuditCode as (code: string) => AuditFinding[];
export const auditFiles = rawAuditFiles as (entries: BatchFileEntry[]) => BatchAuditFinding[];
export const formatAuditMarkdown = rawFormatAuditMarkdown as (code: string, filename?: string) => string;
export const formatBatchAuditMarkdown = rawFormatBatchAuditMarkdown as (entries: BatchFileEntry[]) => string;
