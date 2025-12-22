//! Import data model definitions.
//!
//! This module defines the data structures for bulk importing services
//! and relationships, including validation results and conflict handling.

use serde::{Deserialize, Serialize};

use super::{Relationship, Service};

/// The structure of a bulk import file.
///
/// Contains arrays of services and relationships to import into an environment.
/// Optional version field for future schema compatibility.
///
/// # Example JSON
///
/// ```json
/// {
///   "version": "1.0",
///   "services": [...],
///   "relationships": [...]
/// }
/// ```
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ImportData {
    /// Optional schema version for future compatibility.
    #[serde(default)]
    pub version: Option<String>,
    /// Array of services to import.
    #[serde(default)]
    pub services: Vec<Service>,
    /// Array of relationships to import.
    #[serde(default)]
    pub relationships: Vec<Relationship>,
}

/// The type of item involved in a conflict or error.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum ConflictItemType {
    Service,
    Relationship,
}

/// How to handle a conflict when an item already exists.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum ConflictAction {
    /// Keep the existing item, don't import the new one.
    Skip,
    /// Replace the existing item with the imported one.
    Overwrite,
}

/// User's resolution choice for a specific conflict.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ConflictResolution {
    /// The type of item (service or relationship).
    pub item_type: ConflictItemType,
    /// The ID of the conflicting item.
    pub item_id: String,
    /// The chosen action (skip or overwrite).
    pub action: ConflictAction,
}

/// A conflict detected during import validation.
///
/// Represents an item in the import that already exists in the environment.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ImportConflict {
    /// The type of item (service or relationship).
    pub item_type: ConflictItemType,
    /// The ID of the conflicting item.
    pub item_id: String,
    /// The display name of the item being imported.
    pub item_name: String,
    /// Human-readable description of the conflict.
    pub description: String,
}

/// An error found during import validation.
///
/// Represents a validation failure that prevents the item from being imported.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ImportError {
    /// The type of item with the error.
    pub item_type: ConflictItemType,
    /// The ID of the item with the error (may be empty for missing ID).
    pub item_id: String,
    /// The specific field that has the error, if applicable.
    pub field: Option<String>,
    /// Human-readable error message.
    pub message: String,
}

/// A warning found during import validation.
///
/// Represents a potential issue that doesn't prevent import but should be noted.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ImportWarning {
    /// The type of item with the warning.
    pub item_type: ConflictItemType,
    /// The ID of the item with the warning.
    pub item_id: String,
    /// Human-readable warning message.
    pub message: String,
}

/// Result of validating import data (dry run).
///
/// Contains counts, conflicts, errors, and warnings found during validation.
/// Used to show the user what will happen before actually performing the import.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ImportValidationResult {
    /// Whether the import can proceed (no critical errors).
    pub is_valid: bool,
    /// Number of new services that will be created.
    pub services_to_create: usize,
    /// Number of existing services that have conflicts.
    pub services_with_conflicts: usize,
    /// Number of new relationships that will be created.
    pub relationships_to_create: usize,
    /// Number of existing relationships that have conflicts.
    pub relationships_with_conflicts: usize,
    /// List of conflicts that need user resolution.
    pub conflicts: Vec<ImportConflict>,
    /// List of errors that prevent import.
    pub errors: Vec<ImportError>,
    /// List of warnings (non-blocking issues).
    pub warnings: Vec<ImportWarning>,
}

/// Result of a completed bulk import operation.
///
/// Contains counts of items created, updated, and skipped during import.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ImportResult {
    /// Whether the import completed successfully.
    pub success: bool,
    /// Number of new services created.
    pub services_created: usize,
    /// Number of existing services overwritten.
    pub services_updated: usize,
    /// Number of services skipped due to conflicts.
    pub services_skipped: usize,
    /// Number of new relationships created.
    pub relationships_created: usize,
    /// Number of existing relationships overwritten.
    pub relationships_updated: usize,
    /// Number of relationships skipped due to conflicts.
    pub relationships_skipped: usize,
    /// Any errors that occurred during import.
    pub errors: Vec<ImportError>,
}
