/**
 * HubSpot API Types
 */

export interface HubSpotProperty {
  name: string;
  label: string;
  type: PropertyType;
  fieldType: PropertyFieldType;
  groupName?: string;
  description?: string;
  options?: PropertyOption[];
  displayOrder?: number;
  hasUniqueValue?: boolean;
  hidden?: boolean;
  formField?: boolean;
}

export type PropertyType = 'string' | 'number' | 'date' | 'datetime' | 'enumeration' | 'bool';

export type PropertyFieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'date'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'booleancheckbox'
  | 'calculation_equation';

export interface PropertyOption {
  label: string;
  value: string;
  description?: string;
  displayOrder?: number;
  hidden?: boolean;
}

export interface Association {
  id: string;
  toObjectTypeId: string;
  name?: string;
}

export interface AssociationDefinition {
  fromObjectTypeId: string;
  toObjectTypeId: string;
  name: string;
}

export interface CustomObjectSchema {
  name: string;
  labels: {
    singular: string;
    plural: string;
  };
  primaryDisplayProperty?: string;
  secondaryDisplayProperties?: string[];
  requiredProperties?: string[];
  searchableProperties?: string[];
  properties: HubSpotProperty[];
  associatedObjects?: string[];
  metaType?: 'PORTAL_SPECIFIC';
}

export interface CustomObjectSchemaResponse {
  id: string;
  name: string;
  labels: {
    singular: string;
    plural: string;
  };
  primaryDisplayProperty: string;
  secondaryDisplayProperties: string[];
  requiredProperties: string[];
  searchableProperties: string[];
  properties: HubSpotProperty[];
  associations: Association[];
  createdAt: string;
  updatedAt: string;
  objectTypeId: string;
  fullyQualifiedName: string;
}

export interface SchemaListResponse {
  results: CustomObjectSchemaResponse[];
}

export interface HubSpotError {
  status: string;
  message: string;
  correlationId?: string;
  category?: string;
}
