/**
 * Business Requirements Types
 * Used to parse and structure messy business requirements
 */

export interface BusinessRequirement {
  description: string;
  customObjects?: CustomObjectRequirement[];
  workflows?: WorkflowRequirement[];
  associations?: AssociationRequirement[];
}

export interface CustomObjectRequirement {
  name: string;
  singularLabel: string;
  pluralLabel: string;
  description?: string;
  properties: PropertyRequirement[];
  primaryDisplayProperty?: string;
  secondaryDisplayProperties?: string[];
  requiredProperties?: string[];
  associateWith?: string[];
}

export interface PropertyRequirement {
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'datetime' | 'dropdown' | 'checkbox' | 'textarea';
  description?: string;
  required?: boolean;
  unique?: boolean;
  options?: string[] | { label: string; value: string }[];
  defaultValue?: string | number | boolean;
}

export interface AssociationRequirement {
  fromObject: string;
  toObject: string;
  name?: string;
}

export interface WorkflowRequirement {
  name: string;
  trigger: string;
  actions: string[];
  description?: string;
}

export interface ParsedRequirement {
  original: string;
  structured: BusinessRequirement;
  confidence: number;
  warnings: string[];
}
