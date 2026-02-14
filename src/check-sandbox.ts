import * as dotenv from 'dotenv';
import { HubSpotClient } from './services/hubspot-client';
import { CustomObjectSchemaResponse } from './types/hubspot';

// Load environment variables
dotenv.config();

async function checkSandbox() {
  const apiKey = process.env.HUBSPOT_API_KEY;
  const baseURL = process.env.HUBSPOT_BASE_URL || 'https://api.hubapi.com';

  if (!apiKey) {
    console.error('❌ HUBSPOT_API_KEY is not set in .env file');
    process.exit(1);
  }

  console.log('🔍 Checking HubSpot Sandbox...\n');
  console.log(`📡 API Base URL: ${baseURL}`);
  console.log(`🔑 API Key: ${apiKey.substring(0, 10)}...`);
  console.log('─'.repeat(60));

  const client = new HubSpotClient(apiKey, baseURL);

  try {
    // Get all custom object schemas
    const schemas = await client.getAllSchemas();

    if (schemas.length === 0) {
      console.log('\n✅ Sandbox is clean - No custom objects found');
      console.log('\n💡 Ready to create new custom objects!\n');
    } else {
      console.log(`\n📦 Found ${schemas.length} custom object(s):\n`);

      for (const schema of schemas) {
        await displaySchemaDetails(client, schema);
      }

      console.log('\n─'.repeat(60));
      console.log(`\n✅ Total Custom Objects: ${schemas.length}\n`);
    }
  } catch (error) {
    console.error('\n❌ Failed to check sandbox');
    process.exit(1);
  }
}

async function displaySchemaDetails(
  client: HubSpotClient,
  schema: CustomObjectSchemaResponse
) {
  console.log(`\n📋 ${schema.labels.singular} (${schema.labels.plural})`);
  console.log(`   ID: ${schema.id}`);
  console.log(`   Object Type ID: ${schema.objectTypeId}`);
  console.log(`   Name: ${schema.name}`);
  console.log(`   Fully Qualified Name: ${schema.fullyQualifiedName}`);
  console.log(`   Created: ${new Date(schema.createdAt).toLocaleString()}`);
  console.log(`   Updated: ${new Date(schema.updatedAt).toLocaleString()}`);

  // Display properties
  if (schema.properties && schema.properties.length > 0) {
    console.log(`\n   Properties (${schema.properties.length}):`);
    schema.properties.forEach((prop: any) => {
      const uniqueIndicator = prop.hasUniqueValue ? ' [UNIQUE]' : '';
      const hiddenIndicator = prop.hidden ? ' [HIDDEN]' : '';
      console.log(`     • ${prop.label} (${prop.name}) - ${prop.type}${uniqueIndicator}${hiddenIndicator}`);
    });
  }

  // Display primary display property
  if (schema.primaryDisplayProperty) {
    console.log(`\n   Primary Display Property: ${schema.primaryDisplayProperty}`);
  }

  // Display secondary display properties
  if (schema.secondaryDisplayProperties && schema.secondaryDisplayProperties.length > 0) {
    console.log(`   Secondary Display Properties: ${schema.secondaryDisplayProperties.join(', ')}`);
  }

  // Display required properties
  if (schema.requiredProperties && schema.requiredProperties.length > 0) {
    console.log(`   Required Properties: ${schema.requiredProperties.join(', ')}`);
  }

  // Display associations
  if (schema.associations && schema.associations.length > 0) {
    console.log(`\n   Associations (${schema.associations.length}):`);
    schema.associations.forEach((assoc: any) => {
      console.log(`     • ${assoc.name || assoc.toObjectTypeId} (ID: ${assoc.id})`);
    });
  }

  console.log('   ' + '─'.repeat(56));
}

// Run the check
checkSandbox().catch(console.error);
