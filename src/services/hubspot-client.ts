import axios, { AxiosInstance, AxiosError } from 'axios';
import {
  CustomObjectSchema,
  CustomObjectSchemaResponse,
  SchemaListResponse,
  HubSpotProperty,
  HubSpotError
} from '../types/hubspot';

export class HubSpotClient {
  private client: AxiosInstance;
  private apiKey: string;
  private useHapikey: boolean;

  constructor(apiKey: string, baseURL: string = 'https://api.hubapi.com') {
    this.apiKey = apiKey;
    // Check if this is a legacy API key (starts with letters like 'na2-') or a private app token
    this.useHapikey = !apiKey.startsWith('pat-');

    if (this.useHapikey) {
      // Use hapikey query parameter for legacy API keys
      this.client = axios.create({
        baseURL,
        params: {
          hapikey: apiKey
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });
    } else {
      // Use Bearer token for private app tokens
      this.client = axios.create({
        baseURL,
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });
    }
  }

  /**
   * Get all custom object schemas
   */
  async getAllSchemas(): Promise<CustomObjectSchemaResponse[]> {
    try {
      const response = await this.client.get<SchemaListResponse>('/crm/v3/schemas');
      return response.data.results;
    } catch (error) {
      this.handleError(error, 'Failed to retrieve schemas');
      throw error;
    }
  }

  /**
   * Get a specific schema by object type ID or name
   */
  async getSchema(objectTypeIdOrName: string): Promise<CustomObjectSchemaResponse> {
    try {
      const response = await this.client.get<CustomObjectSchemaResponse>(
        `/crm/v3/schemas/${objectTypeIdOrName}`
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `Failed to retrieve schema: ${objectTypeIdOrName}`);
      throw error;
    }
  }

  /**
   * Create a new custom object schema
   */
  async createSchema(schema: CustomObjectSchema): Promise<CustomObjectSchemaResponse> {
    try {
      const response = await this.client.post<CustomObjectSchemaResponse>(
        '/crm/v3/schemas',
        schema
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `Failed to create schema: ${schema.name}`);
      throw error;
    }
  }

  /**
   * Update an existing custom object schema
   */
  async updateSchema(
    objectTypeId: string,
    updates: Partial<CustomObjectSchema>
  ): Promise<CustomObjectSchemaResponse> {
    try {
      const response = await this.client.patch<CustomObjectSchemaResponse>(
        `/crm/v3/schemas/${objectTypeId}`,
        updates
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `Failed to update schema: ${objectTypeId}`);
      throw error;
    }
  }

  /**
   * Delete a custom object schema
   */
  async deleteSchema(objectTypeId: string): Promise<void> {
    try {
      await this.client.delete(`/crm/v3/schemas/${objectTypeId}`);
    } catch (error) {
      this.handleError(error, `Failed to delete schema: ${objectTypeId}`);
      throw error;
    }
  }

  /**
   * Get properties for a specific object type
   */
  async getProperties(objectType: string): Promise<HubSpotProperty[]> {
    try {
      const response = await this.client.get<{ results: HubSpotProperty[] }>(
        `/crm/v3/properties/${objectType}`
      );
      return response.data.results;
    } catch (error) {
      this.handleError(error, `Failed to get properties for: ${objectType}`);
      throw error;
    }
  }

  /**
   * Create a property for a specific object type
   */
  async createProperty(
    objectType: string,
    property: HubSpotProperty
  ): Promise<HubSpotProperty> {
    try {
      const response = await this.client.post<HubSpotProperty>(
        `/crm/v3/properties/${objectType}`,
        property
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `Failed to create property: ${property.name} for ${objectType}`);
      throw error;
    }
  }

  /**
   * Update a property for a specific object type
   */
  async updateProperty(
    objectType: string,
    propertyName: string,
    updates: Partial<HubSpotProperty>
  ): Promise<HubSpotProperty> {
    try {
      const response = await this.client.patch<HubSpotProperty>(
        `/crm/v3/properties/${objectType}/${propertyName}`,
        updates
      );
      return response.data;
    } catch (error) {
      this.handleError(error, `Failed to update property: ${propertyName} for ${objectType}`);
      throw error;
    }
  }

  /**
   * Delete a property for a specific object type
   */
  async deleteProperty(objectType: string, propertyName: string): Promise<void> {
    try {
      await this.client.delete(`/crm/v3/properties/${objectType}/${propertyName}`);
    } catch (error) {
      this.handleError(error, `Failed to delete property: ${propertyName} for ${objectType}`);
      throw error;
    }
  }

  /**
   * Error handler for API calls
   */
  private handleError(error: unknown, context: string): void {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<HubSpotError>;
      console.error(`\n❌ ${context}`);
      console.error(`Status: ${axiosError.response?.status}`);
      console.error(`Message: ${axiosError.response?.data?.message || axiosError.message}`);
      if (axiosError.response?.data?.correlationId) {
        console.error(`Correlation ID: ${axiosError.response.data.correlationId}`);
      }
    } else {
      console.error(`\n❌ ${context}:`, error);
    }
  }
}
