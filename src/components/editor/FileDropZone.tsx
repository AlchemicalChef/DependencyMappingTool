/**
 * @fileoverview Drag-and-drop file selection component.
 *
 * Provides a reusable drop zone for file selection with visual feedback,
 * supporting both drag-and-drop and traditional file picker interactions.
 *
 * @module components/editor/FileDropZone
 */

import {
  Box,
  Text,
  Icon,
  VStack,
  Input,
  useColorModeValue,
} from "@chakra-ui/react";
import { AttachmentIcon } from "@chakra-ui/icons";
import { useState, useRef, useCallback } from "react";

/**
 * Props for the FileDropZone component.
 */
interface FileDropZoneProps {
  /** Callback fired when a file is selected (via drop or picker) */
  onFileSelect: (file: File) => void;
  /** File types to accept (default: ".json") */
  accept?: string;
  /** Whether the drop zone is disabled */
  isDisabled?: boolean;
}

/**
 * A file selection component that supports drag-and-drop.
 *
 * Features:
 * - **Drag and drop**: Visual feedback when dragging files over the zone
 * - **Click to browse**: Falls back to standard file picker on click
 * - **File type filtering**: Only accepts specified file types
 * - **Disabled state**: Can be disabled during processing
 *
 * @param props - Component props
 * @returns The file drop zone component
 *
 * @example
 * ```tsx
 * <FileDropZone
 *   onFileSelect={(file) => console.log('Selected:', file.name)}
 *   accept=".json"
 * />
 * ```
 */
export function FileDropZone({
  onFileSelect,
  accept = ".json",
  isDisabled = false,
}: FileDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const borderColor = useColorModeValue("gray.300", "gray.600");
  const dragBorderColor = useColorModeValue("blue.400", "blue.300");
  const dragBgColor = useColorModeValue("blue.50", "blue.900");
  const iconColor = useColorModeValue("gray.400", "gray.500");
  const textColor = useColorModeValue("gray.600", "gray.400");

  /**
   * Handles dragover event to enable drop.
   */
  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      if (!isDisabled) {
        setIsDragging(true);
      }
    },
    [isDisabled]
  );

  /**
   * Handles dragleave event.
   */
  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  /**
   * Handles file drop event.
   */
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      if (isDisabled) return;

      const file = e.dataTransfer.files[0];
      if (file && file.name.endsWith(".json")) {
        onFileSelect(file);
      }
    },
    [onFileSelect, isDisabled]
  );

  /**
   * Handles file input change event.
   */
  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        onFileSelect(file);
      }
      // Reset input so the same file can be selected again
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    },
    [onFileSelect]
  );

  /**
   * Opens the file picker dialog.
   */
  const handleClick = useCallback(() => {
    if (!isDisabled) {
      inputRef.current?.click();
    }
  }, [isDisabled]);

  return (
    <Box
      border="2px dashed"
      borderColor={isDragging ? dragBorderColor : borderColor}
      borderRadius="lg"
      p={8}
      textAlign="center"
      cursor={isDisabled ? "not-allowed" : "pointer"}
      bg={isDragging ? dragBgColor : "transparent"}
      opacity={isDisabled ? 0.6 : 1}
      transition="all 0.2s"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      _hover={
        !isDisabled
          ? {
              borderColor: dragBorderColor,
            }
          : undefined
      }
    >
      <Input
        ref={inputRef}
        type="file"
        accept={accept}
        display="none"
        onChange={handleInputChange}
      />
      <VStack spacing={2}>
        <Icon as={AttachmentIcon} boxSize={8} color={iconColor} />
        <Text fontWeight="medium" color={textColor}>
          Drop a JSON file here or click to browse
        </Text>
        <Text fontSize="sm" color={iconColor}>
          Supports .json files
        </Text>
      </VStack>
    </Box>
  );
}
