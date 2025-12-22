/**
 * @fileoverview Table component for resolving import conflicts.
 *
 * Displays conflicts detected during import validation and allows
 * users to choose how to handle each conflict (skip or overwrite).
 *
 * @module components/editor/ConflictResolutionTable
 */

import {
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Radio,
  RadioGroup,
  Stack,
  Badge,
  Text,
  Box,
  useColorModeValue,
} from "@chakra-ui/react";
import type { ImportConflict, ConflictAction } from "@/types/import";

/**
 * Props for the ConflictResolutionTable component.
 */
interface ConflictResolutionTableProps {
  /** Array of conflicts to display */
  conflicts: ImportConflict[];
  /** Map of item IDs to their current resolution choice */
  resolutions: Map<string, ConflictAction>;
  /** Callback when a resolution is changed */
  onResolutionChange: (itemId: string, action: ConflictAction) => void;
}

/**
 * A table for resolving import conflicts.
 *
 * Features:
 * - **Conflict display**: Shows each conflict with type, name, and description
 * - **Resolution selection**: Radio buttons for skip or overwrite
 * - **Type badges**: Color-coded badges for service vs relationship conflicts
 *
 * @param props - Component props
 * @returns The conflict resolution table component
 *
 * @example
 * ```tsx
 * <ConflictResolutionTable
 *   conflicts={validationResult.conflicts}
 *   resolutions={resolutionsMap}
 *   onResolutionChange={(id, action) => handleChange(id, action)}
 * />
 * ```
 */
export function ConflictResolutionTable({
  conflicts,
  resolutions,
  onResolutionChange,
}: ConflictResolutionTableProps) {
  const borderColor = useColorModeValue("gray.200", "gray.600");
  const hoverBg = useColorModeValue("gray.50", "gray.700");

  if (conflicts.length === 0) {
    return null;
  }

  return (
    <Box overflowX="auto">
      <Table size="sm" variant="simple">
        <Thead>
          <Tr>
            <Th>Type</Th>
            <Th>Item</Th>
            <Th>Conflict</Th>
            <Th>Action</Th>
          </Tr>
        </Thead>
        <Tbody>
          {conflicts.map((conflict) => (
            <Tr
              key={`${conflict.itemType}-${conflict.itemId}`}
              _hover={{ bg: hoverBg }}
              borderBottom="1px"
              borderColor={borderColor}
            >
              <Td>
                <Badge
                  colorScheme={
                    conflict.itemType === "service" ? "blue" : "purple"
                  }
                  variant="subtle"
                >
                  {conflict.itemType}
                </Badge>
              </Td>
              <Td>
                <Text fontWeight="medium" noOfLines={1}>
                  {conflict.itemName || conflict.itemId}
                </Text>
                {conflict.itemName && (
                  <Text fontSize="xs" color="gray.500" noOfLines={1}>
                    {conflict.itemId}
                  </Text>
                )}
              </Td>
              <Td>
                <Text fontSize="sm" color="gray.600" noOfLines={2}>
                  {conflict.description}
                </Text>
              </Td>
              <Td>
                <RadioGroup
                  value={resolutions.get(conflict.itemId) || "skip"}
                  onChange={(value) =>
                    onResolutionChange(conflict.itemId, value as ConflictAction)
                  }
                >
                  <Stack direction="row" spacing={4}>
                    <Radio value="skip" size="sm">
                      Keep existing
                    </Radio>
                    <Radio value="overwrite" size="sm">
                      Overwrite
                    </Radio>
                  </Stack>
                </RadioGroup>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </Box>
  );
}
