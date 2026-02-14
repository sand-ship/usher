import * as dotenv from 'dotenv';
import { PSAgent } from '../src/services/ps-agent';

dotenv.config();

async function advancedExample() {
  const apiKey = process.env.HUBSPOT_API_KEY!;
  const agent = new PSAgent(apiKey);

  // Check existing schemas first
  console.log('🔍 Checking existing custom objects...\n');

  try {
    const existing = await agent.listExistingSchemas();

    if (existing.length > 0) {
      console.log(`Found ${existing.length} existing custom object(s):\n`);
      existing.forEach(schema => {
        console.log(`  📦 ${schema.labels.singular} (${schema.name})`);
        console.log(`     ID: ${schema.objectTypeId}`);
        console.log(`     Properties: ${schema.properties?.length || 0}`);
        console.log('');
      });
    } else {
      console.log('✅ No existing custom objects\n');
    }
  } catch (error: any) {
    console.log('⚠️  Could not retrieve existing schemas');
    console.log('   This is expected if API access is restricted\n');
  }

  console.log('─'.repeat(60) + '\n');

  // Process a complex real-world scenario
  console.log('📌 Advanced Example: Real Estate Property Management\n');

  const realEstateRequirements = `
    We're a real estate company and need to track Properties in HubSpot.

    Property Information:
    - Property address (required)
    - Property type (Single Family, Condo, Townhouse, Multi-Family, Commercial)
    - Number of bedrooms
    - Number of bathrooms
    - Square footage
    - Lot size
    - Year built
    - List price
    - Current status (Available, Under Contract, Sold, Off Market)
    - MLS number (unique)
    - Property description
    - List date
    - Sold date
    - Virtual tour URL

    Properties should be associated with:
    - Contacts (buyers, sellers, agents)
    - Companies (real estate agencies, developers)
    - Deals (transactions)

    We want to search properties by address, MLS number, and property type.
  `;

  const result = await agent.processRequirements(realEstateRequirements, {
    dryRun: true,
    autoApprove: false
  });

  if (result.success) {
    console.log('\n✅ Schema Generation Successful!\n');

    // Display detailed schema information
    result.schemas.forEach(schema => {
      console.log(`\n📦 ${schema.labels.singular} Schema Details:`);
      console.log(`   Name: ${schema.name}`);
      console.log(`   Primary Display: ${schema.primaryDisplayProperty}`);
      console.log(`\n   Properties (${schema.properties.length}):`);

      schema.properties.forEach((prop: any) => {
        const required = schema.requiredProperties?.includes(prop.name) ? ' [REQUIRED]' : '';
        const unique = prop.hasUniqueValue ? ' [UNIQUE]' : '';
        console.log(`     • ${prop.label} (${prop.name})`);
        console.log(`       Type: ${prop.type}, Field: ${prop.fieldType}${required}${unique}`);

        if (prop.options && prop.options.length > 0) {
          console.log(`       Options: ${prop.options.map((o: any) => o.label).join(', ')}`);
        }
      });

      if (schema.associatedObjects && schema.associatedObjects.length > 0) {
        console.log(`\n   Associations: ${schema.associatedObjects.join(', ')}`);
      }

      if (schema.searchableProperties && schema.searchableProperties.length > 0) {
        console.log(`   Searchable: ${schema.searchableProperties.join(', ')}`);
      }
    });

    console.log('\n\n💡 To create this schema in HubSpot:');
    console.log('   1. Ensure your API key has proper access (remove host restrictions)');
    console.log('   2. Set autoApprove: true in the options');
    console.log('   3. Remove dryRun: true to execute\n');
  } else {
    console.log('\n❌ Schema generation failed:');
    result.errors.forEach(e => console.log(`   • ${e}`));
  }
}

advancedExample().catch(console.error);
