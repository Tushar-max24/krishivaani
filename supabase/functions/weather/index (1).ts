import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { location } = await req.json();
    console.log('Weather request for location:', location);

    // Using Open-Meteo API (free, no API key required)
    // First, get coordinates for the location
    const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`;
    
    const geocodeResponse = await fetch(geocodeUrl);
    const geocodeData = await geocodeResponse.json();

    if (!geocodeData.results || geocodeData.results.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Location not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { latitude, longitude, name, country } = geocodeData.results[0];

    // Get weather data
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=5`;
    
    const weatherResponse = await fetch(weatherUrl);
    const weatherData = await weatherResponse.json();

    // Map weather codes to conditions
    const getCondition = (code: number) => {
      if (code === 0) return 'Clear';
      if (code <= 3) return 'Partly Cloudy';
      if (code <= 48) return 'Foggy';
      if (code <= 67) return 'Rainy';
      if (code <= 77) return 'Snowy';
      if (code <= 82) return 'Rainy';
      if (code <= 86) return 'Snowy';
      return 'Stormy';
    };

    const current = {
      temp: Math.round(weatherData.current.temperature_2m),
      condition: getCondition(weatherData.current.weather_code),
      humidity: weatherData.current.relative_humidity_2m,
      windSpeed: Math.round(weatherData.current.wind_speed_10m),
      rainfall: 0,
      location: `${name}, ${country}`,
    };

    const forecast = weatherData.daily.time.slice(1, 5).map((date: string, idx: number) => ({
      day: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
      date: date,
      temp: Math.round(weatherData.daily.temperature_2m_max[idx + 1]),
      minTemp: Math.round(weatherData.daily.temperature_2m_min[idx + 1]),
      condition: getCondition(weatherData.daily.weather_code[idx + 1]),
      rain: weatherData.daily.precipitation_probability_max[idx + 1] || 0,
    }));

    console.log('Weather data fetched successfully for', name);

    return new Response(
      JSON.stringify({ current, forecast }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in weather function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
