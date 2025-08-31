// weather-server.js
const { Server } = require('@modelcontextprotocol/sdk/server/Server.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/StdioServerTransport.js');

// Create a new server instance
const server = new Server(
  {
    name: 'weather-server',
    version: '1.0.0'
  },
  {
    capabilities: {
      tools: {} // We are only defining tools for this server
    }
  }
);

// Mock function to simulate fetching weather data
// In a real scenario, you would call an API like OpenWeatherMap here.
async function getCurrentWeather(location, unit = 'celsius') {
  // Simulate a network delay
  await new Promise(resolve => setTimeout(resolve, 100));
  
  // Mock data for a few cities
  const mockData = {
    'london': { temperature: 15, unit: 'celsius', condition: 'cloudy' },
    'new york': { temperature: 22, unit: 'celsius', condition: 'sunny' },
    'tokyo': { temperature: 18, unit: 'celsius', condition: 'rainy' },
    'paris': { temperature: 12, unit: 'celsius', condition: 'partly cloudy' },
    'san francisco': { temperature: 20, unit: 'celsius', condition: 'foggy' }
  };

  const key = location.toLowerCase();
  const data = mockData[key];

  if (data) {
    // Handle unit conversion if needed (simple mock conversion)
    let finalTemp = data.temperature;
    let finalUnit = data.unit;

    if (unit === 'fahrenheit' && data.unit === 'celsius') {
      finalTemp = (data.temperature * 9/5) + 32;
      finalUnit = 'fahrenheit';
    }

    return {
      temperature: finalTemp,
      unit: finalUnit,
      condition: data.condition
    };
  } else {
    // Return a default response for unknown locations
    const temp = unit === 'fahrenheit' ? 68 : 20;
    return {
      temperature: temp,
      unit: unit,
      condition: 'sunny'
    };
  }
}

// Register the 'get_weather' tool (equivalent to the Python decorator)
server.tool(
  'get_weather', // The tool name
  async ({ arguments: { location, unit } }) => {
    // This is the function that runs when the tool is called
    try {
      const weather = await getCurrentWeather(location, unit);
      
      return {
        content: [{
          type: 'text',
          text: `The weather in ${location} is ${weather.temperature}° ${weather.unit} and ${weather.condition}.`
        }]
      };
    } catch (error) {
      return {
        content: [{
          type: 'text',
          text: `Sorry, I couldn't fetch the weather for ${location}. Error: ${error.message}`
        }],
        isError: true
      };
    }
  },
  {
    // Tool definition schema
    name: 'get_weather',
    description: 'Get the current weather in a given location',
    inputSchema: {
      type: 'object',
      properties: {
        location: {
          type: 'string',
          description: 'The city and state, e.g. San Francisco, CA'
        },
        unit: {
          type: 'string',
          description: 'The unit of temperature, either \'celsius\' or \'fahrenheit\'',
          enum: ['celsius', 'fahrenheit']
        }
      },
      required: ['location']
    }
  }
);

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Weather MCP Server is running on stdio...');
}

// Handle errors and start the server
main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});