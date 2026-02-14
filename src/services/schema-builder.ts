import {
  CustomObjectRequirement,
  PropertyRequirement
} from '../types/business-requirements';
import {
  CustomObjectSchema,
  HubSpotProperty,
  PropertyFieldType,
  PropertyType
} from '../types/hubspot';

/**
 * Schema Builder
 * Converts business requirements into HubSpot schema definitions
 */
export class SchemaBuilder {
  /**
   * Build a complete HubSpot schema from business requirements
   */
  buildSchema(requirement: CustomObjectRequirement): CustomObjectSchema {
    const properties = this.buildProperties(requirement.properties);

    const schema: CustomObjectSchema = {
      name: requirement.name,
      labels: {
        singular: requirement.singularLabel,
        plural: requirement.pluralLabel
      },
      primaryDisplayProperty: requirement.primaryDisplayProperty || properties[0]?.name,
      secondaryDisplayProperties: requirement.secondaryDisplayProperties || [],
      requiredProperties: this.getRequiredProperties(requirement.properties),
      searchableProperties: this.getSearchableProperties(requirement.properties),
      properties,
      associatedObjects: requirement.associateWith || [],
      metaType: 'PORTAL_SPECIFIC'
    };

    return schema;
  }

  /**
   * Build HubSpot properties from requirements
   */
  private buildProperties(requirements: PropertyRequirement[]): HubSpotProperty[] {
    return requirements.map((req, index) => {
      const { type, fieldType } = this.mapPropertyType(req.type);

      const property: HubSpotProperty = {
        name: req.name,
        label: req.label,
        type,
        fieldType,
        groupName: 'custom_properties',
        description: req.description || `${req.label} field`,
        displayOrder: index,
        hasUniqueValue: req.unique || false,
        hidden: false,
        formField: true
      };

      // Add options for dropdown/select fields
      if (req.options && (fieldType === 'select' || fieldType === 'radio')) {
        property.options = this.buildPropertyOptions(req.options);
      }

      return property;
    });
  }

  /**
   * Build property options for dropdown/select fields
   */
  private buildPropertyOptions(
    options: string[] | { label: string; value: string }[]
  ): Array<{ label: string; value: string; displayOrder: number }> {
    if (Array.isArray(options) && typeof options[0] === 'string') {
      return (options as string[]).map((opt, index) => ({
        label: opt,
        value: opt.toLowerCase().replace(/\s+/g, '_'),
        displayOrder: index
      }));
    }

    return (options as { label: string; value: string }[]).map((opt, index) => ({
      ...opt,
      displayOrder: index
    }));
  }

  /**
   * Map business requirement property types to HubSpot types
   */
  private mapPropertyType(
    type: PropertyRequirement['type']
  ): { type: PropertyType; fieldType: PropertyFieldType } {
    const typeMap: Record<
      PropertyRequirement['type'],
      { type: PropertyType; fieldType: PropertyFieldType }
    > = {
      text: { type: 'string', fieldType: 'text' },
      textarea: { type: 'string', fieldType: 'textarea' },
      number: { type: 'number', fieldType: 'number' },
      date: { type: 'date', fieldType: 'date' },
      datetime: { type: 'datetime', fieldType: 'date' },
      dropdown: { type: 'enumeration', fieldType: 'select' },
      checkbox: { type: 'bool', fieldType: 'booleancheckbox' }
    };

    return typeMap[type] || { type: 'string', fieldType: 'text' };
  }

  /**
   * Get list of required property names
   */
  private getRequiredProperties(properties: PropertyRequirement[]): string[] {
    return properties.filter(p => p.required).map(p => p.name);
  }

  /**
   * Get list of searchable property names
   */
  private getSearchableProperties(properties: PropertyRequirement[]): string[] {
    // Make text fields searchable
    return properties
      .filter(p => p.type === 'text' || p.type === 'textarea')
      .map(p => p.name);
  }

  /**
   * Validate schema before creation
   */
  validateSchema(schema: CustomObjectSchema): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validate name
    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(schema.name)) {
      errors.push(
        'Schema name must start with a letter and contain only letters, numbers, and underscores'
      );
    }

    // Validate labels
    if (!schema.labels.singular || !schema.labels.plural) {
      errors.push('Schema must have both singular and plural labels');
    }

    // Validate properties
    if (!schema.properties || schema.properties.length === 0) {
      errors.push('Schema must have at least one property');
    }

    // Validate primary display property
    if (schema.primaryDisplayProperty) {
      const propExists = schema.properties.some(
        p => p.name === schema.primaryDisplayProperty
      );
      if (!propExists) {
        errors.push('Primary display property must be one of the schema properties');
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}
