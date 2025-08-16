const faunadb = require('faunadb');
const q = faunadb.query;

const client = new faunadb.Client({
  secret: process.env.FAUNADB_SECRET_KEY,
});

exports.handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    // Try to get app settings
    const result = await client.query(
      q.Get(q.Match(q.Index('app_settings_by_id'), 'main'))
    );

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        data: result.data
      }),
    };
  } catch (error) {
    // If not found, return default settings
    const defaultSettings = {
      id: 'main',
      app_name: 'Serenity Spa',
      app_desc: 'Premium wellness treatments to rejuvenate your body, mind, and spirit.',
      contact_number: '(555) 123-SERENE',
      email: 'info@serenityspa.com',
      color_theme: '#9FB9C7,#5B9CF1',
      app_logo: 'flower'
    };

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        data: defaultSettings
      }),
    };
  }
};