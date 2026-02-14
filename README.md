# HubSpot PS Implementation Agent

> 🤖 An AI-powered agent that takes messy business requirements and automatically executes HubSpot schema creation and workflow setup.

## Overview

The PS Implementation Agent transforms natural language business requirements into fully-configured HubSpot custom objects with properties, associations, and workflows. Perfect for Professional Services teams implementing HubSpot for clients.

## Features

- ✨ **Natural Language Processing**: Parse messy, unstructured business requirements
- 🏗️ **Automatic Schema Generation**: Create custom objects with proper properties and types
- 🔗 **Smart Associations**: Automatically link objects to contacts, companies, deals, and tickets
- ✅ **Validation**: Built-in schema validation before creation
- 🔍 **Dry Run Mode**: Preview changes before executing
- 📊 **Confidence Scoring**: Get feedback on requirement parsing quality

## Quick Start

### Prerequisites

- Node.js 18+
- HubSpot account with API access
- Private App or API key with scopes:
  - `crm.schemas.custom.read`
  - `crm.schemas.custom.write`
  - `crm.objects.*`

### Installation

```bash
npm install
```

### Configuration

1. Copy `.env` file and add your API credentials:

```env
HUBSPOT_API_KEY=your-api-key-here
HUBSPOT_BASE_URL=https://api.hubapi.com
```

2. **Important**: If using a legacy API key (format: `na2-xxxx-xxxx`), ensure:
   - Host restrictions are disabled in HubSpot settings, OR
   - Create a new Private App with required scopes

### Check Your Sandbox

```bash
npm run check-sandbox
```

This will connect to your HubSpot account and display any existing custom objects.

### Test API Connection

```bash
npm run test-connection
```

Diagnoses API connectivity issues and validates authentication.

## Usage

### Basic Example

```typescript
import { PSAgent } from './src/services/ps-agent';

const agent = new PSAgent(apiKey);

const requirements = `
  We need to track Projects in HubSpot.
  Each project has a name, description, start date, end date,
  status (Planning, In Progress, Completed), and budget.
  Projects should be associated with companies and contacts.
`;

const result = await agent.processRequirements(requirements, {
  dryRun: true,  // Preview only, don't create
  autoApprove: false
});
```

### Run Examples

```bash
# Basic examples
npm run example:basic

# Advanced real estate scenario
npm run example:advanced
```

### Main Entry Point

```bash
npm run dev
```

## API Reference

### PSAgent

Main agent class for processing requirements.

#### Constructor

```typescript
new PSAgent(apiKey: string, baseURL?: string)
```

#### Methods

##### `processRequirements(requirements, options)`

Process business requirements and create HubSpot schemas.

**Parameters:**
- `requirements` (string): Natural language business requirements
- `options` (object):
  - `dryRun` (boolean): Preview mode, don't create schemas
  - `autoApprove` (boolean): Automatically create without confirmation

**Returns:** `ProcessResult`

```typescript
interface ProcessResult {
  success: boolean;
  parsed: ParsedRequirement;
  schemas: CustomObjectSchema[];
  created: CustomObjectSchemaResponse[];
  errors: string[];
}
```

##### `listExistingSchemas()`

Get all custom objects in HubSpot.

**Returns:** `Promise<CustomObjectSchemaResponse[]>`

##### `deleteSchema(objectTypeId)`

Delete a custom object schema.

**Parameters:**
- `objectTypeId` (string): The object type ID to delete

## How It Works

### 1. **Requirements Parsing**

The agent analyzes natural language input to extract:
- Custom object definitions
- Property names and types
- Required/optional fields
- Associations to other objects
- Searchable fields

### 2. **Schema Building**

Converts parsed requirements into HubSpot-compatible schemas:
- Maps property types (text, number, date, dropdown, etc.)
- Sets display properties
- Configures associations
- Adds validation rules

### 3. **Validation**

Validates schemas against HubSpot requirements:
- Name format (alphanumeric + underscore, starts with letter)
- Required fields present
- Property types valid
- Primary display property exists

### 4. **Execution**

Creates schemas in HubSpot via API:
- Posts to `/crm/v3/schemas` endpoint
- Creates properties
- Sets up associations
- Returns created object details

## Examples

### Simple Custom Object

```
Create an Event object to track company events.
It should have a name, event date, location, and attendee count.
```

**Result:**
- Custom object: "Event"
- Properties: name (text), event_date (date), location (text), attendee_count (number)
- Primary display: name

### Complex with Associations

```
We need to manage Training Courses.
Each course has:
- Course title (required)
- Description
- Duration in hours
- Price
- Difficulty (Beginner, Intermediate, Advanced)
- Start and end dates

Associate with contacts and companies.
```

**Result:**
- Custom object: "Training Course"
- Properties: title, description, duration, price, difficulty (dropdown), start_date, end_date
- Associations: contacts, companies
- Required: title

## Project Structure

```
usher/
├── src/
│   ├── types/
│   │   ├── business-requirements.ts  # Business requirement types
│   │   └── hubspot.ts                # HubSpot API types
│   ├── services/
│   │   ├── hubspot-client.ts         # HubSpot API client
│   │   ├── requirements-parser.ts    # NL requirement parser
│   │   ├── schema-builder.ts         # Schema builder
│   │   └── ps-agent.ts               # Main PS agent
│   ├── check-sandbox.ts              # Sandbox checker script
│   ├── test-connection.ts            # Connection test script
│   └── index.ts                      # Main entry point
├── examples/
│   ├── basic-usage.ts                # Basic examples
│   └── advanced-usage.ts             # Advanced examples
├── docs/
│   └── HUBSPOT_API_REFERENCE.md      # API documentation
├── package.json
├── tsconfig.json
└── README.md
```

## API Documentation

See [docs/HUBSPOT_API_REFERENCE.md](docs/HUBSPOT_API_REFERENCE.md) for detailed HubSpot API information.

## Troubleshooting

### 403 Forbidden Error

**Problem:** API calls return 403 "Host not allowed"

**Solution:**
1. Go to HubSpot Settings → Private Apps (or API Keys)
2. Either disable host restrictions, OR
3. Create a new Private App with required scopes:
   - `crm.schemas.custom.read`
   - `crm.schemas.custom.write`
   - `crm.objects.contacts.read`
   - `crm.objects.companies.read`

### Low Confidence Score

**Problem:** Parser returns low confidence score

**Solution:**
- Be more specific about object names
- Clearly list properties
- Use keywords like "required", "dropdown", "date"
- Mention associations explicitly

### Schema Validation Errors

**Problem:** Schema fails validation

**Solution:**
- Ensure object names start with a letter
- Use only alphanumeric characters and underscores
- Provide at least one property
- Make sure primary display property exists

## Future Enhancements

- [ ] Workflow automation setup
- [ ] Import/export schema templates
- [ ] Multi-object relationship mapping
- [ ] Property group organization
- [ ] Calculated property support
- [ ] Batch operations
- [ ] Web UI for requirement input
- [ ] AI-powered requirement enhancement
- [ ] Rollback/undo functionality

## Contributing

Contributions welcome! This is a PS tool for rapid HubSpot implementations.

## License

MIT

## Support

For issues with the PS Agent, open an issue in this repository.

For HubSpot API issues, see:
- [HubSpot Developer Docs](https://developers.hubspot.com/docs)
- [Custom Objects API](https://developers.hubspot.com/docs/api-reference/crm-custom-objects-v3/guide)
