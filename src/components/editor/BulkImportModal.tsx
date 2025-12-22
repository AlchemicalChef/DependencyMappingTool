/**
 * @fileoverview Modal dialog for bulk importing services and relationships.
 *
 * Provides a multi-step wizard for importing data from JSON files,
 * with validation, conflict resolution, and progress feedback.
 *
 * @module components/editor/BulkImportModal
 */

import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Button,
  VStack,
  HStack,
  Text,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Box,
  Divider,
  Spinner,
  Badge,
  useToast,
  useColorModeValue,
} from "@chakra-ui/react";
import { useState, useCallback } from "react";
import { FileDropZone } from "./FileDropZone";
import { ConflictResolutionTable } from "./ConflictResolutionTable";
import { useEditorStore } from "@/store/editorStore";
import { useServicesStore } from "@/store/servicesStore";
import { useGraphStore } from "@/store/graphStore";
import { validateImport, bulkImport } from "@/services/tauri";
import type {
  ImportData,
  ImportValidationResult,
  ImportResult,
  ConflictAction,
  ConflictResolution,
} from "@/types/import";

/**
 * The current step in the import wizard.
 */
type ImportStep = "select" | "validating" | "review" | "importing" | "complete";

/**
 * Modal for bulk importing services and relationships from JSON.
 *
 * Features:
 * - **File selection**: Drag-and-drop or file picker
 * - **Validation**: Validates import data before applying
 * - **Conflict resolution**: User chooses how to handle existing items
 * - **Progress feedback**: Shows import progress and results
 * - **Error handling**: Displays validation errors and warnings
 *
 * @returns The bulk import modal component
 *
 * @example
 * ```tsx
 * // Include in your component tree
 * <BulkImportModal />
 *
 * // Open via the editor store
 * openBulkImportEditor();
 * ```
 */
export function BulkImportModal() {
  const toast = useToast();
  const { bulkImportEditor, closeBulkImportEditor } = useEditorStore();
  const { refreshServices, currentEnvironment } = useServicesStore();
  const { refreshGraph } = useGraphStore();

  const [step, setStep] = useState<ImportStep>("select");
  const [importData, setImportData] = useState<ImportData | null>(null);
  const [validationResult, setValidationResult] =
    useState<ImportValidationResult | null>(null);
  const [resolutions, setResolutions] = useState<Map<string, ConflictAction>>(
    new Map()
  );
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { isOpen } = bulkImportEditor;

  const alertBg = useColorModeValue("gray.50", "gray.700");

  /**
   * Resets all state when closing the modal.
   */
  const handleClose = useCallback(() => {
    setStep("select");
    setImportData(null);
    setValidationResult(null);
    setResolutions(new Map());
    setImportResult(null);
    setError(null);
    closeBulkImportEditor();
  }, [closeBulkImportEditor]);

  /**
   * Parses and validates a JSON import file.
   */
  const parseImportFile = useCallback((content: string): ImportData => {
    const data = JSON.parse(content);

    if (!data || typeof data !== "object") {
      throw new Error("Invalid JSON: expected an object");
    }

    return {
      version: data.version,
      services: Array.isArray(data.services) ? data.services : [],
      relationships: Array.isArray(data.relationships)
        ? data.relationships
        : [],
    };
  }, []);

  /**
   * Handles file selection and triggers validation.
   */
  const handleFileSelect = useCallback(
    async (file: File) => {
      setError(null);

      try {
        const content = await file.text();
        const data = parseImportFile(content);

        if (data.services.length === 0 && data.relationships.length === 0) {
          toast({
            title: "Empty import file",
            description:
              "The file contains no services or relationships to import.",
            status: "warning",
            duration: 5000,
            isClosable: true,
          });
          return;
        }

        setImportData(data);
        setStep("validating");

        // Validate the import
        const result = await validateImport(currentEnvironment, data);
        setValidationResult(result);

        // Initialize conflict resolutions to "skip" by default
        const initialResolutions = new Map<string, ConflictAction>();
        result.conflicts.forEach((conflict) => {
          initialResolutions.set(conflict.itemId, "skip");
        });
        setResolutions(initialResolutions);

        setStep("review");
      } catch (err) {
        if (err instanceof SyntaxError) {
          setError(
            "Invalid JSON: The file contains invalid JSON. Please check the file format."
          );
        } else {
          setError(`Error reading file: ${String(err)}`);
        }
        setStep("select");
      }
    },
    [currentEnvironment, parseImportFile, toast]
  );

  /**
   * Handles conflict resolution changes.
   */
  const handleResolutionChange = useCallback(
    (itemId: string, action: ConflictAction) => {
      setResolutions((prev) => {
        const next = new Map(prev);
        next.set(itemId, action);
        return next;
      });
    },
    []
  );

  /**
   * Performs the actual import with conflict resolutions.
   */
  const handleImport = useCallback(async () => {
    if (!importData || !validationResult) return;

    setStep("importing");

    try {
      // Build conflict resolutions array
      const conflictResolutions: ConflictResolution[] = [];
      resolutions.forEach((action, itemId) => {
        // Find the conflict to get the item type
        const conflict = validationResult.conflicts.find(
          (c) => c.itemId === itemId
        );
        if (conflict) {
          conflictResolutions.push({
            itemType: conflict.itemType,
            itemId,
            action,
          });
        }
      });

      const result = await bulkImport(
        currentEnvironment,
        importData,
        conflictResolutions
      );
      setImportResult(result);

      // Refresh the UI
      await refreshServices(currentEnvironment);
      await refreshGraph(currentEnvironment);

      setStep("complete");

      if (result.success) {
        toast({
          title: "Import complete",
          description: `Created ${result.servicesCreated} services, ${result.relationshipsCreated} relationships`,
          status: "success",
          duration: 5000,
          isClosable: true,
        });
      }
    } catch (err) {
      setError(`Import failed: ${String(err)}`);
      setStep("review");
    }
  }, [
    importData,
    validationResult,
    resolutions,
    currentEnvironment,
    refreshServices,
    refreshGraph,
    toast,
  ]);

  /**
   * Renders the content based on current step.
   */
  const renderStepContent = () => {
    switch (step) {
      case "select":
        return (
          <VStack spacing={4} align="stretch">
            <Text>
              Select a JSON file containing services and relationships to
              import into the <Badge colorScheme="blue">{currentEnvironment}</Badge>{" "}
              environment.
            </Text>
            <FileDropZone onFileSelect={handleFileSelect} />
            {error && (
              <Alert status="error" borderRadius="md">
                <AlertIcon />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </VStack>
        );

      case "validating":
        return (
          <VStack spacing={4} py={8}>
            <Spinner size="lg" color="blue.500" />
            <Text>Validating import data...</Text>
          </VStack>
        );

      case "review":
        return (
          <VStack spacing={4} align="stretch">
            {validationResult && (
              <>
                {/* Summary */}
                <Box p={4} bg={alertBg} borderRadius="md">
                  <HStack spacing={6} flexWrap="wrap">
                    <VStack align="start" spacing={0}>
                      <Text fontSize="2xl" fontWeight="bold">
                        {validationResult.servicesToCreate}
                      </Text>
                      <Text fontSize="sm" color="gray.500">
                        New services
                      </Text>
                    </VStack>
                    <VStack align="start" spacing={0}>
                      <Text fontSize="2xl" fontWeight="bold">
                        {validationResult.relationshipsToCreate}
                      </Text>
                      <Text fontSize="sm" color="gray.500">
                        New relationships
                      </Text>
                    </VStack>
                    {validationResult.conflicts.length > 0 && (
                      <VStack align="start" spacing={0}>
                        <Text fontSize="2xl" fontWeight="bold" color="orange.500">
                          {validationResult.conflicts.length}
                        </Text>
                        <Text fontSize="sm" color="gray.500">
                          Conflicts
                        </Text>
                      </VStack>
                    )}
                  </HStack>
                </Box>

                {/* Errors */}
                {validationResult.errors.length > 0 && (
                  <Alert status="error" borderRadius="md">
                    <AlertIcon />
                    <Box>
                      <AlertTitle>Validation Errors</AlertTitle>
                      <AlertDescription>
                        <VStack align="start" spacing={1} mt={2}>
                          {validationResult.errors.map((err, idx) => (
                            <Text key={idx} fontSize="sm">
                              {err.message}
                            </Text>
                          ))}
                        </VStack>
                      </AlertDescription>
                    </Box>
                  </Alert>
                )}

                {/* Warnings */}
                {validationResult.warnings.length > 0 && (
                  <Alert status="warning" borderRadius="md">
                    <AlertIcon />
                    <Box>
                      <AlertTitle>Warnings</AlertTitle>
                      <AlertDescription>
                        <VStack align="start" spacing={1} mt={2}>
                          {validationResult.warnings.map((warn, idx) => (
                            <Text key={idx} fontSize="sm">
                              {warn.message}
                            </Text>
                          ))}
                        </VStack>
                      </AlertDescription>
                    </Box>
                  </Alert>
                )}

                {/* Conflicts */}
                {validationResult.conflicts.length > 0 && (
                  <>
                    <Divider />
                    <Text fontWeight="medium">
                      Resolve Conflicts
                    </Text>
                    <Text fontSize="sm" color="gray.500">
                      The following items already exist. Choose whether to keep
                      the existing data or overwrite with the imported data.
                    </Text>
                    <ConflictResolutionTable
                      conflicts={validationResult.conflicts}
                      resolutions={resolutions}
                      onResolutionChange={handleResolutionChange}
                    />
                  </>
                )}

                {error && (
                  <Alert status="error" borderRadius="md">
                    <AlertIcon />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
              </>
            )}
          </VStack>
        );

      case "importing":
        return (
          <VStack spacing={4} py={8}>
            <Spinner size="lg" color="blue.500" />
            <Text>Importing data...</Text>
          </VStack>
        );

      case "complete":
        return (
          <VStack spacing={4} align="stretch">
            {importResult && (
              <>
                <Alert
                  status={importResult.success ? "success" : "warning"}
                  borderRadius="md"
                >
                  <AlertIcon />
                  <AlertTitle>
                    {importResult.success
                      ? "Import Complete"
                      : "Import Completed with Errors"}
                  </AlertTitle>
                </Alert>

                <Box p={4} bg={alertBg} borderRadius="md">
                  <HStack spacing={6} flexWrap="wrap">
                    <VStack align="start" spacing={0}>
                      <Text fontSize="xl" fontWeight="bold" color="green.500">
                        {importResult.servicesCreated}
                      </Text>
                      <Text fontSize="sm" color="gray.500">
                        Services created
                      </Text>
                    </VStack>
                    <VStack align="start" spacing={0}>
                      <Text fontSize="xl" fontWeight="bold" color="blue.500">
                        {importResult.servicesUpdated}
                      </Text>
                      <Text fontSize="sm" color="gray.500">
                        Services updated
                      </Text>
                    </VStack>
                    <VStack align="start" spacing={0}>
                      <Text fontSize="xl" fontWeight="bold" color="gray.500">
                        {importResult.servicesSkipped}
                      </Text>
                      <Text fontSize="sm" color="gray.500">
                        Services skipped
                      </Text>
                    </VStack>
                  </HStack>
                  <Divider my={4} />
                  <HStack spacing={6} flexWrap="wrap">
                    <VStack align="start" spacing={0}>
                      <Text fontSize="xl" fontWeight="bold" color="green.500">
                        {importResult.relationshipsCreated}
                      </Text>
                      <Text fontSize="sm" color="gray.500">
                        Relationships created
                      </Text>
                    </VStack>
                    <VStack align="start" spacing={0}>
                      <Text fontSize="xl" fontWeight="bold" color="blue.500">
                        {importResult.relationshipsUpdated}
                      </Text>
                      <Text fontSize="sm" color="gray.500">
                        Relationships updated
                      </Text>
                    </VStack>
                    <VStack align="start" spacing={0}>
                      <Text fontSize="xl" fontWeight="bold" color="gray.500">
                        {importResult.relationshipsSkipped}
                      </Text>
                      <Text fontSize="sm" color="gray.500">
                        Relationships skipped
                      </Text>
                    </VStack>
                  </HStack>
                </Box>

                {importResult.errors.length > 0 && (
                  <Alert status="error" borderRadius="md">
                    <AlertIcon />
                    <Box>
                      <AlertTitle>Import Errors</AlertTitle>
                      <AlertDescription>
                        <VStack align="start" spacing={1} mt={2}>
                          {importResult.errors.map((err, idx) => (
                            <Text key={idx} fontSize="sm">
                              {err.message}
                            </Text>
                          ))}
                        </VStack>
                      </AlertDescription>
                    </Box>
                  </Alert>
                )}
              </>
            )}
          </VStack>
        );
    }
  };

  /**
   * Renders footer buttons based on current step.
   */
  const renderFooter = () => {
    switch (step) {
      case "select":
        return (
          <Button variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
        );

      case "validating":
      case "importing":
        return null;

      case "review":
        return (
          <>
            <Button variant="ghost" mr={3} onClick={handleClose}>
              Cancel
            </Button>
            <Button
              colorScheme="blue"
              onClick={handleImport}
              isDisabled={!validationResult?.isValid}
            >
              Import
            </Button>
          </>
        );

      case "complete":
        return (
          <Button colorScheme="blue" onClick={handleClose}>
            Done
          </Button>
        );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="xl"
      scrollBehavior="inside"
    >
      <ModalOverlay />
      <ModalContent maxW="800px">
        <ModalHeader>
          Import Services & Relationships
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody>{renderStepContent()}</ModalBody>
        <ModalFooter>{renderFooter()}</ModalFooter>
      </ModalContent>
    </Modal>
  );
}
