import * as dotenv from 'dotenv';
import { PSAgent } from './services/ps-agent';

// Load environment variables
dotenv.config();

/**
 * Main entry point for PS Implementation Agent
 */
async function main() {
  const apiKey = process.env.HUBSPOT_API_KEY;
  if (!apiKey) {
    console.error('❌ HUBSPOT_API_KEY is not set in .env file');
    process.exit(1);
  }

  // Example business requirements
  const requirements = `
    We need to track Project information in HubSpot.
    Each project should have a name, description, start date, end date,
    status (which can be Planning, In Progress, On Hold, or Completed),
    and budget amount. The project name is required.

    We also need to associate projects with companies and contacts.
  `;

  console.log('🚀 HubSpot PS Implementation Agent\n');

  const agent = new PSAgent(apiKey);

  try {
    // Process requirements in dry-run mode
    const result = await agent.processRequirements(requirements, {
      dryRun: true,
      autoApprove: false
    });

    if (result.success) {
      console.log('\n✅ Requirements processed successfully!');
      console.log(`   Confidence: ${result.parsed.confidence}%`);
      console.log(`   Schemas generated: ${result.schemas.length}`);
    } else {
      console.log('\n❌ Failed to process requirements');
      result.errors.forEach(e => console.log(`   • ${e}`));
    }
  } catch (error: any) {
    console.error('\n❌ Error:', error.message);
  }
}

// Run if executed directly
if (require.main === module) {
  main().catch(console.error);
}

export { PSAgent };
export * from './types/business-requirements';
export * from './types/hubspot';
export * from './services/hubspot-client';
export * from './services/requirements-parser';
export * from './services/schema-builder';
