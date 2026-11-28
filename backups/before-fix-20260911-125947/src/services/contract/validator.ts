/**
 * Contract Validator Service
 * Detects breaking changes in API schemas
 */

import { db } from "@/lib/db";

interface JsonSchema {
  type: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema;
}

interface SchemaChange {
  type: 'field_added' | 'field_removed' | 'type_changed' | 'required_changed' | 'nullable_changed';
  path: string;
  oldValue?: any;
  newValue?: any;
  severity: 'breaking' | 'non_breaking' | 'info';
}

class ContractValidatorService {
  /**
   * Compare two JSON schemas
   */
  compareSchemas(oldSchema: JsonSchema, newSchema: JsonSchema, path: string = ''): SchemaChange[] {
    const changes: SchemaChange[] = [];

    // Type changed
    if (oldSchema.type !== newSchema.type) {
      changes.push({
        type: 'type_changed',
        path: path || 'root',
        oldValue: oldSchema.type,
        newValue: newSchema.type,
        severity: 'breaking'
      });
      return changes;
    }

    // Compare object properties
    if (oldSchema.type === 'object' && oldSchema.properties && newSchema.properties) {
      const oldProps = oldSchema.properties;
      const newProps = newSchema.properties;

      // Check for removed fields
      for (const [key, value] of Object.entries(oldProps)) {
        const fieldPath = path ? `${path}.${key}` : key;
        
        if (!newProps[key]) {
          changes.push({
            type: 'field_removed',
            path: fieldPath,
            oldValue: value.type,
            severity: 'breaking'
          });
        } else {
          changes.push(...this.compareSchemas(value, newProps[key], fieldPath));
        }
      }

      // Check for added fields
      for (const [key, value] of Object.entries(newProps)) {
        const fieldPath = path ? `${path}.${key}` : key;
        
        if (!oldProps[key]) {
          changes.push({
            type: 'field_added',
            path: fieldPath,
            newValue: value.type,
            severity: 'non_breaking'
          });
        }
      }

      // Check required fields
      const oldRequired = oldSchema.required || [];
      const newRequired = newSchema.required || [];

      for (const field of newRequired) {
        if (!oldRequired.includes(field)) {
          changes.push({
            type: 'required_changed',
            path: path ? `${path}.${field}` : field,
            oldValue: false,
            newValue: true,
            severity: 'breaking'
          });
        }
      }
    }

    // Compare array items
    if (oldSchema.type === 'array' && oldSchema.items && newSchema.items) {
      changes.push(...this.compareSchemas(oldSchema.items, newSchema.items, `${path}[]`));
    }

    return changes;
  }

  /**
   * Compare JSON responses
   */
  compareJsonResponses(oldResponse: any, newResponse: any): SchemaChange[] {
    const oldSchema = this.inferSchema(oldResponse);
    const newSchema = this.inferSchema(newResponse);
    return this.compareSchemas(oldSchema, newSchema);
  }

  /**
   * Infer JSON schema from data
   */
  private inferSchema(data: any): JsonSchema {
    if (data === null) {
      return { type: 'null' };
    }

    if (Array.isArray(data)) {
      return {
        type: 'array',
        items: data.length > 0 ? this.inferSchema(data[0]) : { type: 'any' }
      };
    }

    if (typeof data === 'object') {
      const properties: Record<string, JsonSchema> = {};
      const required: string[] = [];

      for (const [key, value] of Object.entries(data)) {
        properties[key] = this.inferSchema(value);
        if (value !== null && value !== undefined) {
          required.push(key);
        }
      }

      return {
        type: 'object',
        properties,
        required
      };
    }

    return { type: typeof data };
  }

  /**
   * Check for breaking changes
   */
  hasBreakingChanges(changes: SchemaChange[]): boolean {
    return changes.some(change => change.severity === 'breaking');
  }

  /**
   * Record detected changes
   */
  async recordChanges(watchId: string, changes: SchemaChange[]): Promise<void> {
    for (const change of changes) {
      await db.query(
        `INSERT INTO contract_changes 
         (watch_id, change_type, severity, field_path, old_value, new_value, description, detected_at) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
        [
          watchId,
          change.type,
          change.severity,
          change.path,
          JSON.stringify(change.oldValue),
          JSON.stringify(change.newValue),
          this.generateDescription(change)
        ]
      );
    }
  }

  /**
   * Generate human-readable description
   */
  private generateDescription(change: SchemaChange): string {
    switch (change.type) {
      case 'field_added':
        return `Field '${change.path}' was added with type '${change.newValue}'`;
      case 'field_removed':
        return `Field '${change.path}' (type: '${change.oldValue}') was removed`;
      case 'type_changed':
        return `Field '${change.path}' type changed from '${change.oldValue}' to '${change.newValue}'`;
      case 'required_changed':
        return `Field '${change.path}' became ${change.newValue ? 'required' : 'optional'}`;
      default:
        return `Change detected in field '${change.path}'`;
    }
  }
}

export const contractValidatorService = new ContractValidatorService();
