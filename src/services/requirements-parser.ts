import {
  BusinessRequirement,
  CustomObjectRequirement,
  PropertyRequirement,
  ParsedRequirement
} from '../types/business-requirements';

/**
 * Requirements Parser
 * Transforms messy business requirements into structured schema definitions
 */
export class RequirementsParser {
  /**
   * Parse natural language business requirements
   */
  parse(requirements: string): ParsedRequirement {
    const warnings: string[] = [];
    const structured: BusinessRequirement = {
      description: requirements,
      customObjects: [],
      workflows: [],
      associations: []
    };

    // Extract custom object definitions
    const objectMatches = this.extractCustomObjects(requirements);
    if (objectMatches.length > 0) {
      structured.customObjects = objectMatches;
    } else {
      warnings.push('No clear custom object definitions found in requirements');
    }

    // Calculate confidence score
    const confidence = this.calculateConfidence(structured, warnings);

    return {
      original: requirements,
      structured,
      confidence,
      warnings
    };
  }

  /**
   * Extract custom object definitions from text
   */
  private extractCustomObjects(text: string): CustomObjectRequirement[] {
    const objects: CustomObjectRequirement[] = [];

    // Look for patterns like "create a [object name]" or "[object name] object"
    const objectPatterns = [
      /create (?:a |an )?(?:custom )?(?:object )?(?:called |named )?["']?(\w+)["']?/gi,
      /(?:track|manage|store) (?:information about )?["']?(\w+)s?["']?/gi,
      /need (?:to track |a )?["']?(\w+)["']? (?:object|record)/gi
    ];

    const foundObjects = new Set<string>();

    for (const pattern of objectPatterns) {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        if (match[1]) {
          foundObjects.add(this.normalizeObjectName(match[1]));
        }
      }
    }

    // For each found object, try to extract properties
    for (const objectName of foundObjects) {
      const properties = this.extractProperties(text, objectName);

      objects.push({
        name: objectName.toLowerCase().replace(/\s+/g, '_'),
        singularLabel: this.capitalize(objectName),
        pluralLabel: this.pluralize(this.capitalize(objectName)),
        properties,
        primaryDisplayProperty: properties.length > 0 ? properties[0].name : undefined,
        associateWith: this.extractAssociations(text)
      });
    }

    return objects;
  }

  /**
   * Extract property definitions from text
   */
  private extractProperties(text: string, objectContext?: string): PropertyRequirement[] {
    const properties: PropertyRequirement[] = [];
    const foundProperties = new Set<string>();

    // Common property patterns
    const propertyPatterns = [
      /(?:has|have|with|include|includes) (?:a |an )?["']?(\w+(?:\s+\w+)?)["']?(?: field| property)?/gi,
      /(?:track|store|record|capture) (?:the |their )?["']?(\w+(?:\s+\w+)?)["']?/gi,
      /["']?(\w+(?:\s+\w+)?)["']? (?:is |should be |must be )?(?:required|mandatory|optional)/gi
    ];

    for (const pattern of propertyPatterns) {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        if (match[1]) {
          const propName = match[1].toLowerCase().trim();
          if (!foundProperties.has(propName) && propName.length > 1) {
            foundProperties.add(propName);

            const property: PropertyRequirement = {
              name: propName.replace(/\s+/g, '_'),
              label: this.capitalize(propName),
              type: this.inferPropertyType(propName, match[0]),
              required: /required|mandatory/i.test(match[0])
            };

            properties.push(property);
          }
        }
      }
    }

    // If no properties found, add some default ones
    if (properties.length === 0) {
      properties.push({
        name: 'name',
        label: 'Name',
        type: 'text',
        required: true
      });
    }

    return properties;
  }

  /**
   * Extract associations from text
   */
  private extractAssociations(text: string): string[] {
    const associations: string[] = [];
    const standardObjects = ['contacts', 'companies', 'deals', 'tickets'];

    for (const obj of standardObjects) {
      const pattern = new RegExp(`(?:associate|link|connect|relate).*?(?:to|with).*?${obj}`, 'i');
      if (pattern.test(text)) {
        associations.push(obj);
      }
    }

    return associations;
  }

  /**
   * Infer property type from context
   */
  private inferPropertyType(
    propertyName: string,
    context: string
  ): 'text' | 'number' | 'date' | 'datetime' | 'dropdown' | 'checkbox' | 'textarea' {
    const nameLower = propertyName.toLowerCase();
    const contextLower = context.toLowerCase();

    // Date/DateTime
    if (/(date|time|when|created|updated|scheduled)/i.test(nameLower)) {
      return nameLower.includes('time') ? 'datetime' : 'date';
    }

    // Number
    if (/(count|amount|price|cost|number|quantity|total|sum)/i.test(nameLower)) {
      return 'number';
    }

    // Boolean/Checkbox
    if (/(is|has|can|should|enabled|active|complete)/i.test(nameLower)) {
      return 'checkbox';
    }

    // Dropdown
    if (/(status|type|category|priority|stage)/i.test(nameLower)) {
      return 'dropdown';
    }

    // Textarea
    if (/(description|notes|comments|details|summary)/i.test(nameLower)) {
      return 'textarea';
    }

    // Default to text
    return 'text';
  }

  /**
   * Calculate confidence score
   */
  private calculateConfidence(requirement: BusinessRequirement, warnings: string[]): number {
    let score = 100;

    if (!requirement.customObjects || requirement.customObjects.length === 0) {
      score -= 50;
    }

    if (warnings.length > 0) {
      score -= warnings.length * 10;
    }

    requirement.customObjects?.forEach(obj => {
      if (obj.properties.length === 0) score -= 10;
      if (!obj.primaryDisplayProperty) score -= 5;
    });

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Utility: Normalize object name
   */
  private normalizeObjectName(name: string): string {
    return name.trim().replace(/[^a-zA-Z0-9\s]/g, '');
  }

  /**
   * Utility: Capitalize string
   */
  private capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  }

  /**
   * Utility: Simple pluralization
   */
  private pluralize(str: string): string {
    if (str.endsWith('y')) {
      return str.slice(0, -1) + 'ies';
    }
    if (str.endsWith('s') || str.endsWith('x') || str.endsWith('ch') || str.endsWith('sh')) {
      return str + 'es';
    }
    return str + 's';
  }
}
