import * as dotenv from 'dotenv';
import { PSAgent } from '../src/services/ps-agent';

dotenv.config();

async function basicExample() {
  const apiKey = process.env.HUBSPOT_API_KEY!;
  const agent = new PSAgent(apiKey);

  // Example 1: Simple custom object
  console.log('📌 Example 1: Creating a simple custom object\n');

  const simpleRequirements = `
    Create a custom object called "Event" to track company events.
    It should have a name, event date, location, and attendee count.
    The name field is required.
  `;

  await agent.processRequirements(simpleRequirements, { dryRun: true });

  console.log('\n' + '='.repeat(60) + '\n');

  // Example 2: Complex custom object with associations
  console.log('📌 Example 2: Complex object with associations\n');

  const complexRequirements = `
    We need to manage Training Courses in HubSpot.

    Each course should track:
    - Course title (required)
    - Description
    - Instructor name
    - Course duration in hours
    - Price
    - Difficulty level (Beginner, Intermediate, Advanced)
    - Start date and end date
    - Maximum capacity (number of students)
    - Is certification included (yes/no)

    Courses should be associated with contacts (students) and companies (corporate clients).
  `;

  await agent.processRequirements(complexRequirements, { dryRun: true });

  console.log('\n' + '='.repeat(60) + '\n');

  // Example 3: Multiple related objects
  console.log('📌 Example 3: Multiple related objects\n');

  const multiObjectRequirements = `
    We need to track Customer Support Tickets.
    Each ticket has:
    - Ticket number (required, unique)
    - Subject
    - Description
    - Priority (Low, Medium, High, Critical)
    - Status (Open, In Progress, Resolved, Closed)
    - Created date
    - Resolved date

    Associate tickets with contacts and companies.
  `;

  await agent.processRequirements(multiObjectRequirements, { dryRun: true });
}

basicExample().catch(console.error);
