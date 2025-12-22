//! Bulk import commands for the Tauri application.
//!
//! This module provides commands for validating and executing bulk imports
//! of services and relationships from JSON files.

use std::collections::{HashMap, HashSet};
use std::sync::Mutex;
use tauri::State;

use crate::error::AppError;
use crate::models::{
    ConflictAction, ConflictItemType, ConflictResolution, ImportConflict, ImportData,
    ImportError, ImportResult, ImportValidationResult, ImportWarning, Relationship, Service,
};
use crate::state::AppState;
use crate::storage;

/// Validates import data without making any changes (dry run).
///
/// Analyzes the import data against the current environment state to:
/// - Detect conflicts with existing services/relationships
/// - Validate required fields and data formats
/// - Check that relationship references are valid
///
/// # Arguments
///
/// * `state` - The application state containing the cache and data path
/// * `environment` - The target environment to validate against
/// * `import_data` - The parsed import data to validate
///
/// # Returns
///
/// * `Ok(ImportValidationResult)` - Validation results with conflicts, errors, and warnings
/// * `Err(AppError)` - If there's an error accessing state or loading existing data
#[tauri::command(rename_all = "camelCase")]
pub fn validate_import(
    state: State<'_, Mutex<AppState>>,
    environment: String,
    import_data: ImportData,
) -> Result<ImportValidationResult, AppError> {
    let mut app_state = state.lock().map_err(|_| AppError::StateLock)?;

    // Load existing data
    let existing_services = get_existing_services(&mut app_state, &environment)?;
    let existing_relationships = get_existing_relationships(&mut app_state, &environment)?;

    let existing_service_ids: HashSet<_> = existing_services.keys().cloned().collect();
    let existing_rel_ids: HashSet<_> = existing_relationships.iter().map(|r| r.id.clone()).collect();

    let mut result = ImportValidationResult {
        is_valid: true,
        services_to_create: 0,
        services_with_conflicts: 0,
        relationships_to_create: 0,
        relationships_with_conflicts: 0,
        conflicts: Vec::new(),
        errors: Vec::new(),
        warnings: Vec::new(),
    };

    // Track IDs in the import file for duplicate detection
    let mut import_service_ids: HashSet<String> = HashSet::new();
    let mut import_rel_ids: HashSet<String> = HashSet::new();

    // Validate services
    for service in &import_data.services {
        // Check for required fields
        if service.id.trim().is_empty() {
            result.errors.push(ImportError {
                item_type: ConflictItemType::Service,
                item_id: String::new(),
                field: Some("id".to_string()),
                message: "Service ID is required".to_string(),
            });
            result.is_valid = false;
            continue;
        }

        if service.name.trim().is_empty() {
            result.errors.push(ImportError {
                item_type: ConflictItemType::Service,
                item_id: service.id.clone(),
                field: Some("name".to_string()),
                message: format!("Service '{}' is missing a name", service.id),
            });
            result.is_valid = false;
        }

        // Check for valid ID format (lowercase alphanumeric with hyphens)
        if !is_valid_id(&service.id) {
            result.errors.push(ImportError {
                item_type: ConflictItemType::Service,
                item_id: service.id.clone(),
                field: Some("id".to_string()),
                message: format!(
                    "Service ID '{}' must contain only lowercase letters, numbers, and hyphens",
                    service.id
                ),
            });
            result.is_valid = false;
        }

        // Check for duplicates within import file
        if import_service_ids.contains(&service.id) {
            result.errors.push(ImportError {
                item_type: ConflictItemType::Service,
                item_id: service.id.clone(),
                field: Some("id".to_string()),
                message: format!("Duplicate service ID '{}' in import file", service.id),
            });
            result.is_valid = false;
        } else {
            import_service_ids.insert(service.id.clone());
        }

        // Check for conflict with existing data
        if existing_service_ids.contains(&service.id) {
            result.conflicts.push(ImportConflict {
                item_type: ConflictItemType::Service,
                item_id: service.id.clone(),
                item_name: service.name.clone(),
                description: format!(
                    "Service '{}' already exists in the {} environment",
                    service.id, environment
                ),
            });
            result.services_with_conflicts += 1;
        } else {
            result.services_to_create += 1;
        }
    }

    // Validate relationships
    let all_service_ids: HashSet<_> = existing_service_ids
        .union(&import_service_ids)
        .cloned()
        .collect();

    for relationship in &import_data.relationships {
        // Check for required fields
        if relationship.id.trim().is_empty() {
            result.errors.push(ImportError {
                item_type: ConflictItemType::Relationship,
                item_id: String::new(),
                field: Some("id".to_string()),
                message: "Relationship ID is required".to_string(),
            });
            result.is_valid = false;
            continue;
        }

        if relationship.source.trim().is_empty() {
            result.errors.push(ImportError {
                item_type: ConflictItemType::Relationship,
                item_id: relationship.id.clone(),
                field: Some("source".to_string()),
                message: format!("Relationship '{}' is missing a source", relationship.id),
            });
            result.is_valid = false;
        }

        if relationship.target.trim().is_empty() {
            result.errors.push(ImportError {
                item_type: ConflictItemType::Relationship,
                item_id: relationship.id.clone(),
                field: Some("target".to_string()),
                message: format!("Relationship '{}' is missing a target", relationship.id),
            });
            result.is_valid = false;
        }

        // Check for self-loops
        if relationship.source == relationship.target {
            result.errors.push(ImportError {
                item_type: ConflictItemType::Relationship,
                item_id: relationship.id.clone(),
                field: None,
                message: format!(
                    "Relationship '{}' has the same source and target (self-loop not allowed)",
                    relationship.id
                ),
            });
            result.is_valid = false;
        }

        // Check for duplicates within import file
        if import_rel_ids.contains(&relationship.id) {
            result.errors.push(ImportError {
                item_type: ConflictItemType::Relationship,
                item_id: relationship.id.clone(),
                field: Some("id".to_string()),
                message: format!("Duplicate relationship ID '{}' in import file", relationship.id),
            });
            result.is_valid = false;
        } else {
            import_rel_ids.insert(relationship.id.clone());
        }

        // Check if referenced services exist
        if !all_service_ids.contains(&relationship.source) {
            result.warnings.push(ImportWarning {
                item_type: ConflictItemType::Relationship,
                item_id: relationship.id.clone(),
                message: format!(
                    "Relationship '{}' references non-existent source service '{}'",
                    relationship.id, relationship.source
                ),
            });
        }

        if !all_service_ids.contains(&relationship.target) {
            result.warnings.push(ImportWarning {
                item_type: ConflictItemType::Relationship,
                item_id: relationship.id.clone(),
                message: format!(
                    "Relationship '{}' references non-existent target service '{}'",
                    relationship.id, relationship.target
                ),
            });
        }

        // Check for conflict with existing data
        if existing_rel_ids.contains(&relationship.id) {
            result.conflicts.push(ImportConflict {
                item_type: ConflictItemType::Relationship,
                item_id: relationship.id.clone(),
                item_name: format!("{} → {}", relationship.source, relationship.target),
                description: format!(
                    "Relationship '{}' already exists in the {} environment",
                    relationship.id, environment
                ),
            });
            result.relationships_with_conflicts += 1;
        } else {
            result.relationships_to_create += 1;
        }
    }

    Ok(result)
}

/// Performs a bulk import of services and relationships.
///
/// Imports services and relationships into the specified environment,
/// respecting the conflict resolution choices provided by the user.
///
/// # Arguments
///
/// * `state` - The application state containing the cache and data path
/// * `environment` - The target environment to import into
/// * `import_data` - The parsed import data to import
/// * `conflict_resolutions` - User's choices for handling conflicts
///
/// # Returns
///
/// * `Ok(ImportResult)` - Import results with counts of created/updated/skipped items
/// * `Err(AppError)` - If there's an error during import
#[tauri::command(rename_all = "camelCase")]
pub fn bulk_import(
    state: State<'_, Mutex<AppState>>,
    environment: String,
    import_data: ImportData,
    conflict_resolutions: Vec<ConflictResolution>,
) -> Result<ImportResult, AppError> {
    let mut app_state = state.lock().map_err(|_| AppError::StateLock)?;

    // Build resolution lookup map
    let resolutions: HashMap<String, ConflictAction> = conflict_resolutions
        .into_iter()
        .map(|r| (r.item_id, r.action))
        .collect();

    // Get existing data
    let existing_services = get_existing_services(&mut app_state, &environment)?;
    let existing_service_ids: HashSet<_> = existing_services.keys().cloned().collect();

    let mut existing_relationships = get_existing_relationships(&mut app_state, &environment)?;
    let existing_rel_ids: HashSet<_> = existing_relationships.iter().map(|r| r.id.clone()).collect();

    let mut result = ImportResult {
        success: true,
        services_created: 0,
        services_updated: 0,
        services_skipped: 0,
        relationships_created: 0,
        relationships_updated: 0,
        relationships_skipped: 0,
        errors: Vec::new(),
    };

    // Import services
    for service in import_data.services {
        let is_conflict = existing_service_ids.contains(&service.id);

        if is_conflict {
            match resolutions.get(&service.id) {
                Some(ConflictAction::Overwrite) => {
                    // Overwrite existing service
                    match storage::save_service(&app_state.data_path, &environment, &service) {
                        Ok(()) => {
                            // Update cache
                            app_state
                                .services_cache
                                .entry(environment.clone())
                                .or_default()
                                .insert(service.id.clone(), service);
                            result.services_updated += 1;
                        }
                        Err(e) => {
                            result.errors.push(ImportError {
                                item_type: ConflictItemType::Service,
                                item_id: service.id.clone(),
                                field: None,
                                message: format!("Failed to save service: {}", e),
                            });
                            result.success = false;
                        }
                    }
                }
                _ => {
                    // Skip (default behavior for conflicts without resolution)
                    result.services_skipped += 1;
                }
            }
        } else {
            // Create new service
            match storage::save_service(&app_state.data_path, &environment, &service) {
                Ok(()) => {
                    // Update cache
                    app_state
                        .services_cache
                        .entry(environment.clone())
                        .or_default()
                        .insert(service.id.clone(), service);
                    result.services_created += 1;
                }
                Err(e) => {
                    result.errors.push(ImportError {
                        item_type: ConflictItemType::Service,
                        item_id: service.id.clone(),
                        field: None,
                        message: format!("Failed to save service: {}", e),
                    });
                    result.success = false;
                }
            }
        }
    }

    // Import relationships
    let mut relationships_modified = false;

    for relationship in import_data.relationships {
        let is_conflict = existing_rel_ids.contains(&relationship.id);

        if is_conflict {
            match resolutions.get(&relationship.id) {
                Some(ConflictAction::Overwrite) => {
                    // Remove existing relationship and add the new one
                    existing_relationships.retain(|r| r.id != relationship.id);
                    existing_relationships.push(relationship);
                    result.relationships_updated += 1;
                    relationships_modified = true;
                }
                _ => {
                    // Skip
                    result.relationships_skipped += 1;
                }
            }
        } else {
            // Add new relationship
            existing_relationships.push(relationship);
            result.relationships_created += 1;
            relationships_modified = true;
        }
    }

    // Save relationships if any were modified
    if relationships_modified {
        match storage::save_relationships(&app_state.data_path, &environment, &existing_relationships) {
            Ok(()) => {
                // Update cache
                app_state
                    .relationships_cache
                    .insert(environment.clone(), existing_relationships);
            }
            Err(e) => {
                result.errors.push(ImportError {
                    item_type: ConflictItemType::Relationship,
                    item_id: String::new(),
                    field: None,
                    message: format!("Failed to save relationships: {}", e),
                });
                result.success = false;
            }
        }
    }

    Ok(result)
}

/// Validates that an ID contains only lowercase letters, numbers, and hyphens.
fn is_valid_id(id: &str) -> bool {
    !id.is_empty()
        && id
            .chars()
            .all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-')
}

/// Gets existing services from cache or loads from disk.
fn get_existing_services(
    state: &mut AppState,
    environment: &str,
) -> Result<HashMap<String, Service>, AppError> {
    if let Some(services_map) = state.services_cache.get(environment) {
        return Ok(services_map.clone());
    }

    let services = storage::load_services(&state.data_path, environment)?;
    let services_map: HashMap<String, Service> = services
        .into_iter()
        .map(|s| (s.id.clone(), s))
        .collect();

    state
        .services_cache
        .insert(environment.to_string(), services_map.clone());

    Ok(services_map)
}

/// Gets existing relationships from cache or loads from disk.
fn get_existing_relationships(
    state: &mut AppState,
    environment: &str,
) -> Result<Vec<Relationship>, AppError> {
    if let Some(relationships) = state.relationships_cache.get(environment) {
        return Ok(relationships.clone());
    }

    let relationships = storage::load_relationships(&state.data_path, environment)?;

    state
        .relationships_cache
        .insert(environment.to_string(), relationships.clone());

    Ok(relationships)
}
