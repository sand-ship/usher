# HubSpot API Reference

## Overview
This document contains information about the HubSpot CRM Custom Objects and Properties APIs used by the PS Implementation Agent.

## Custom Objects Schemas API

### Key API Endpoints

#### Creating Schemas
**Endpoint:** `POST /crm/v3/schemas`

To create a custom object schema, include definitions for your object schema, including its name, properties, and associations in the request body.

**Important Constraints:**
- The name and label cannot be changed after creation
- The name can only contain letters, numbers, and underscores
- The first character must be a letter

#### Retrieving Schemas
**Endpoint:** `GET /crm/v3/schemas`

Retrieves all custom objects in your account.

#### Retrieving Single Schema
**Endpoint:** `GET /crm/v3/schemas/{objectTypeId}`

#### Updating Schemas
**Endpoint:** `PATCH /crm/v3/schemas/{objectTypeId}`

To update an object's schema.

#### Deleting Schemas
**Endpoint:** `DELETE /crm/v3/schemas/{objectType}`

To delete a custom object.

### Authentication

Your app needs the `crm.schemas.custom.write` scope to define and update custom objects.

Use the API key in the header:
```
Authorization: Bearer YOUR_API_KEY
```

## Properties API

### Key Endpoints

**Properties Guide:** The CRM properties endpoints allow you to manage custom properties as well as view default property details for any object.

**Base Endpoint:** `/crm/v3/properties/{objectType}`

### Property Types

Properties can have various field types:
- `text` - Single-line text
- `textarea` - Multi-line text
- `number` - Numeric values
- `date` - Date values
- `datetime` - Date and time
- `enumeration` - Dropdown select
- `bool` - Boolean/checkbox
- `calculation_equation` - Calculated properties

### Property Operations

#### Create Property
**Endpoint:** `POST /crm/v3/properties/{objectType}`

#### Get Properties
**Endpoint:** `GET /crm/v3/properties/{objectType}`

#### Update Property
**Endpoint:** `PATCH /crm/v3/properties/{objectType}/{propertyName}`

#### Delete Property
**Endpoint:** `DELETE /crm/v3/properties/{objectType}/{propertyName}`

## Associations API

Custom objects can be associated with standard CRM objects (contacts, companies, deals, tickets) and other custom objects.

### Association Types
- `contact_to_custom` - Contact to custom object
- `company_to_custom` - Company to custom object
- `deal_to_custom` - Deal to custom object
- `ticket_to_custom` - Ticket to custom object

## Sources

- [Custom objects API guide](https://developers.hubspot.com/docs/api-reference/crm-custom-objects-v3/guide)
- [Properties API](https://developers.hubspot.com/docs/reference/api/crm/properties)
- [CRM API Properties Guide](https://developers.hubspot.com/docs/api-reference/crm-properties-v3/guide)
- [Understanding the CRM APIs](https://developers.hubspot.com/docs/guides/crm/understanding-the-crm)
- [Object Schemas Reference](https://developers.hubspot.com/docs/reference/api/crm/objects/schemas)
- [Property Validations API](https://developers.hubspot.com/docs/api-reference/crm-property-validations-v3/guide)
