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

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const settings = JSON.parse(event.body);
    const settingsWithId = { ...settings, id: 'main' };

    let result;
    try {
      // Try to update existing settings
      result = await client.query(
        q.Update(
          q.Select('ref', q.Get(q.Match(q.Index('app_settings_by_id'), 'main'))),
          { data: settingsWithId }
        )
      );
    } catch (updateError) {
      // If update fails, create new settings
      result = await client.query(
        q.Create(q.Collection('app_settings'), {
          data: settingsWithId
        })
      );
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        data: result.data
      }),
    };
  } catch (error) {
    console.error('Error updating app settings:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        success: false,
        error: 'Failed to update app settings: ' + error.message,
      }),
    };
  }
};