import * as dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();

async function testConnection() {
  const apiKey = process.env.HUBSPOT_API_KEY!;

  console.log('🧪 Testing HubSpot API Connection...\n');
  console.log(`🔑 API Key: ${apiKey.substring(0, 15)}...`);
  console.log('─'.repeat(60));

  // Test 1: Try to get account info (v3 API)
  console.log('\n1️⃣ Testing account info endpoint...');
  try {
    const response = await axios.get('https://api.hubapi.com/account-info/v3/api-usage/daily', {
      params: { hapikey: apiKey }
    });
    console.log('✅ Account info accessible');
    console.log('   Response:', JSON.stringify(response.data, null, 2).substring(0, 200));
  } catch (error: any) {
    console.log(`❌ Account info failed: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
  }

  // Test 2: Try to get contacts (basic CRM access)
  console.log('\n2️⃣ Testing contacts endpoint...');
  try {
    const response = await axios.get('https://api.hubapi.com/crm/v3/objects/contacts', {
      params: {
        hapikey: apiKey,
        limit: 1
      }
    });
    console.log('✅ Contacts accessible');
  } catch (error: any) {
    console.log(`❌ Contacts failed: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
  }

  // Test 3: Try to get properties for contacts
  console.log('\n3️⃣ Testing properties endpoint...');
  try {
    const response = await axios.get('https://api.hubapi.com/crm/v3/properties/contacts', {
      params: { hapikey: apiKey }
    });
    console.log('✅ Properties accessible');
  } catch (error: any) {
    console.log(`❌ Properties failed: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
  }

  // Test 4: Try to get custom object schemas
  console.log('\n4️⃣ Testing schemas endpoint (v3)...');
  try {
    const response = await axios.get('https://api.hubapi.com/crm/v3/schemas', {
      params: { hapikey: apiKey }
    });
    console.log('✅ Schemas (v3) accessible');
    console.log(`   Found ${response.data.results?.length || 0} custom objects`);
  } catch (error: any) {
    console.log(`❌ Schemas (v3) failed: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
    if (error.response?.data) {
      console.log('   Full error:', JSON.stringify(error.response.data, null, 2));
    }
  }

  // Test 5: Try Bearer token format
  console.log('\n5️⃣ Testing schemas endpoint with Bearer token...');
  try {
    const response = await axios.get('https://api.hubapi.com/crm/v3/schemas', {
      headers: {
        'Authorization': `Bearer ${apiKey}`
      }
    });
    console.log('✅ Schemas (Bearer) accessible');
    console.log(`   Found ${response.data.results?.length || 0} custom objects`);
  } catch (error: any) {
    console.log(`❌ Schemas (Bearer) failed: ${error.response?.status} - ${error.response?.data?.message || error.message}`);
  }

  console.log('\n' + '─'.repeat(60));
  console.log('\n💡 Summary:');
  console.log('   If all tests fail with 403, the API key may need additional scopes.');
  console.log('   Required scopes for custom objects: crm.schemas.custom.read, crm.schemas.custom.write');
  console.log('   You may need to create a Private App in HubSpot with these scopes.\n');
}

testConnection().catch(console.error);
