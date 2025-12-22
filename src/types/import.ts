/**
 * @fileoverview Type definitions for bulk import functionality.
 *
 * Defines the types for importing services and relationships from JSON files,
 * including validation results and conflict handling.
 *
 * @module types/import
 */

import type { Service } from "./service";
import type { Relationship } from "./relationship";

/**
 * The structure of a bulk import file.
 *
 * Contains arrays of services and relationships to import into an environment.
 *
 * @example
 * ```json
 * {
 *   "version": "1.0",
 *   "services": [...],
 *   "relationships": [...]
 * }
 * ```
 */
export interface ImportData {
  /** Optional schema version for future compatibility. */
  version?: string;
  /** Array of services to import. */
  services: Service[];
  /** Array of relationships to import. */
  relationships: Relationship[];
}

/**
 * The type of item involved in a conflict or error.
 */
export type ConflictItemType = "service" | "relationship";

/**
 * How to handle a conflict when an item already exists.
 */
export type ConflictAction = "skip" | "overwrite";

/**
 * User's resolution choice for a specific conflict.
 */
export interface ConflictResolution {
  /** The type of item (service or relationship). */
  itemType: ConflictItemType;
  /** The ID of the conflicting item. */
  itemId: string;
  /** The chosen action (skip or overwrite). */
  action: ConflictAction;
}

/**
 * A conflict detected during import validation.
 *
 * Represents an item in the import that already exists in the environment.
 */
export interface ImportConflict {
  /** The type of item (service or relationship). */
  itemType: ConflictItemType;
  /** The ID of the conflicting item. */
  itemId: string;
  /** The display name of the item being imported. */
  itemName: string;
  /** Human-readable description of the conflict. */
  description: string;
}

/**
 * An error found during import validation.
 *
 * Represents a validation failure that prevents the item from being imported.
 */
export interface ImportError {
  /** The type of item with the error. */
  itemType: ConflictItemType;
  /** The ID of the item with the error (may be empty for missing ID). */
  itemId: string;
  /** The specific field that has the error, if applicable. */
  field?: string;
  /** Human-readable error message. */
  message: string;
}

/**
 * A warning found during import validation.
 *
 * Represents a potential issue that doesn't prevent import but should be noted.
 */
export interface ImportWarning {
  /** The type of item with the warning. */
  itemType: ConflictItemType;
  /** The ID of the item with the warning. */
  itemId: string;
  /** Human-readable warning message. */
  message: string;
}

/**
 * Result of validating import data (dry run).
 *
 * Contains counts, conflicts, errors, and warnings found during validation.
 * Used to show the user what will happen before actually performing the import.
 */
export interface ImportValidationResult {
  /** Whether the import can proceed (no critical errors). */
  isValid: boolean;
  /** Number of new services that will be created. */
  servicesToCreate: number;
  /** Number of existing services that have conflicts. */
  servicesWithConflicts: number;
  /** Number of new relationships that will be created. */
  relationshipsToCreate: number;
  /** Number of existing relationships that have conflicts. */
  relationshipsWithConflicts: number;
  /** List of conflicts that need user resolution. */
  conflicts: ImportConflict[];
  /** List of errors that prevent import. */
  errors: ImportError[];
  /** List of warnings (non-blocking issues). */
  warnings: ImportWarning[];
}

/**
 * Result of a completed bulk import operation.
 *
 * Contains counts of items created, updated, and skipped during import.
 */
export interface ImportResult {
  /** Whether the import completed successfully. */
  success: boolean;
  /** Number of new services created. */
  servicesCreated: number;
  /** Number of existing services overwritten. */
  servicesUpdated: number;
  /** Number of services skipped due to conflicts. */
  servicesSkipped: number;
  /** Number of new relationships created. */
  relationshipsCreated: number;
  /** Number of existing relationships overwritten. */
  relationshipsUpdated: number;
  /** Number of relationships skipped due to conflicts. */
  relationshipsSkipped: number;
  /** Any errors that occurred during import. */
  errors: ImportError[];
}
