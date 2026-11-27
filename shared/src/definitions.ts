/** A grade of a job or gang definition (panel content). */
export interface GradeDefinition {
  label: string;
  salary: number;
  boss: boolean;
}

export interface JobDefinition {
  label: string;
  type: string;
  defaultDuty: boolean;
  /** Shown in job centers (ESX esx_joblisting: `whitelisted` = not listed). */
  listed?: boolean;
  grades: GradeDefinition[];
}

export interface GangDefinition {
  label: string;
  grades: GradeDefinition[];
}

export interface AccountTypeDefinition {
  label: string;
  start: number;
  allowNegative: boolean;
  /** With `allowNegative`: how far below zero it may go (0 = no limit). */
  debtLimit?: number;
}
