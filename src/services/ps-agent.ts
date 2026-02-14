import { HubSpotClient } from './hubspot-client';
import { RequirementsParser } from './requirements-parser';
import { SchemaBuilder } from './schema-builder';
import { ParsedRequirement } from '../types/business-requirements';
import { CustomObjectSchemaResponse } from '../types/hubspot';

/**
 * PS Implementation Agent
 * Takes messy business requirements and executes schema creation
 */
export class PSAgent {
  private client: HubSpotClient;
  private parser: RequirementsParser;
  private builder: SchemaBuilder;

  constructor(apiKey: string, baseURL?: string) {
    this.client = new HubSpotClient(apiKey, baseURL);
    this.parser = new RequirementsParser();
    this.builder = new SchemaBuilder();
  }

  /**
   * Process business requirements and create schemas
   */
  async processRequirements(
    requirements: string,
    options: { dryRun?: boolean; autoApprove?: boolean } = {}
  ): Promise<ProcessResult> {
    const { dryRun = false, autoApprove = false } = options;

    console.log('🤖 PS Implementation Agent Starting...\n');
    console.log('📋 Original Requirements:');
    console.log(requirements);
    console.log('\n' + '─'.repeat(60) + '\n');

    // Step 1: Parse requirements
    console.log('🔍 Step 1: Parsing requirements...');
    const parsed = this.parser.parse(requirements);

    console.log(`✅ Parsed with ${parsed.confidence}% confidence`);
    if (parsed.warnings.length > 0) {
      console.log('⚠️  Warnings:');
      parsed.warnings.forEach(w => console.log(`   • ${w}`));
    }
    console.log('');

    // Step 2: Build schemas
    console.log('🏗️  Step 2: Building schemas...');
    const schemas: any[] = [];
    const validationErrors: string[] = [];

    for (const objReq of parsed.structured.customObjects || []) {
      console.log(`\n   📦 ${objReq.singularLabel}`);
      const schema = this.builder.buildSchema(objReq);

      // Validate
      const validation = this.builder.validateSchema(schema);
      if (!validation.valid) {
        console.log('   ❌ Validation failed:');
        validation.errors.forEach(e => console.log(`      • ${e}`));
        validationErrors.push(...validation.errors);
      } else {
        console.log('   ✅ Schema validated');
        console.log(`      Properties: ${schema.properties.length}`);
        console.log(`      Associations: ${schema.associatedObjects?.length || 0}`);
        schemas.push(schema);
      }
    }

    if (validationErrors.length > 0) {
      return {
        success: false,
        parsed,
        schemas: [],
        created: [],
        errors: validationErrors
      };
    }

    // Step 3: Preview or Create
    if (dryRun) {
      console.log('\n🔎 DRY RUN MODE - No changes will be made');
      console.log('\nGenerated Schemas:');
      schemas.forEach(s => {
        console.log(`\n${JSON.stringify(s, null, 2)}`);
      });

      return {
        success: true,
        parsed,
        schemas,
        created: [],
        errors: []
      };
    }

    // Step 4: Create schemas in HubSpot
    console.log('\n🚀 Step 3: Creating schemas in HubSpot...');
    const created: CustomObjectSchemaResponse[] = [];
    const errors: string[] = [];

    for (const schema of schemas) {
      try {
        if (!autoApprove) {
          console.log(`\n   ❓ Create ${schema.labels.singular}? (Skipping - set autoApprove: true)`);
          continue;
        }

        console.log(`\n   Creating ${schema.labels.singular}...`);
        const result = await this.client.createSchema(schema);
        created.push(result);
        console.log(`   ✅ Created: ${result.objectTypeId}`);
      } catch (error: any) {
        const errorMsg = `Failed to create ${schema.name}: ${error.message}`;
        errors.push(errorMsg);
        console.log(`   ❌ ${errorMsg}`);
      }
    }

    console.log('\n' + '─'.repeat(60));
    console.log(`\n✅ Complete! Created ${created.length} of ${schemas.length} schemas\n`);

    return {
      success: errors.length === 0,
      parsed,
      schemas,
      created,
      errors
    };
  }

  /**
   * Get existing schemas from HubSpot
   */
  async listExistingSchemas(): Promise<CustomObjectSchemaResponse[]> {
    return this.client.getAllSchemas();
  }

  /**
   * Delete a schema by ID
   */
  async deleteSchema(objectTypeId: string): Promise<void> {
    return this.client.deleteSchema(objectTypeId);
  }
}

export interface ProcessResult {
  success: boolean;
  parsed: ParsedRequirement;
  schemas: any[];
  created: CustomObjectSchemaResponse[];
  errors: string[];
}
