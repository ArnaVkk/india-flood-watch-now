import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface WeatherAPIResponse {
  main: {
    temp: number;
    humidity: number;
    pressure: number;
  };
  weather: Array<{
    main: string;
    description: string;
  }>;
  wind: {
    speed: number;
  };
  rain?: {
    '1h': number;
  };
  snow?: {
    '1h': number;
  };
  name: string;
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const openWeatherAPIKey = Deno.env.get('OPENWEATHER_API_KEY')
    if (!openWeatherAPIKey) {
      throw new Error('OpenWeather API key not configured')
    }

    console.log('🌤️ Starting weather data sync...')

    // Get all major cities from database
    const { data: cities, error: citiesError } = await supabase
      .from('cities')
      .select('id, name, latitude, longitude, state_id, is_major_city')
      .eq('is_major_city', true)
      .limit(50) // Limit to avoid API rate limits

    if (citiesError) {
      throw new Error(`Failed to fetch cities: ${citiesError.message}`)
    }

    const results = {
      processed: 0,
      successful: 0,
      failed: 0,
      errors: [] as string[]
    }

    // Process cities in batches to respect API rate limits
    const batchSize = 10
    for (let i = 0; i < cities.length; i += batchSize) {
      const batch = cities.slice(i, i + batchSize)
      
      const batchPromises = batch.map(async (city) => {
        try {
          console.log(`Fetching weather for ${city.name}...`)
          
          // Fetch weather data from OpenWeatherMap
          const weatherResponse = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${city.latitude}&lon=${city.longitude}&appid=${openWeatherAPIKey}&units=metric`
          )

          if (!weatherResponse.ok) {
            throw new Error(`Weather API error: ${weatherResponse.status}`)
          }

          const weatherData: WeatherAPIResponse = await weatherResponse.json()

          // Insert weather data into database
          const { error: insertError } = await supabase
            .from('weather_data')
            .insert({
              city_id: city.id,
              state_id: city.state_id,
              temperature: Math.round(weatherData.main.temp * 10) / 10,
              humidity: Math.min(100, Math.max(0, weatherData.main.humidity)),
              precipitation: weatherData.rain?.['1h'] || weatherData.snow?.['1h'] || 0,
              wind_speed: weatherData.wind.speed,
              weather_condition: weatherData.weather[0].main,
              pressure: weatherData.main.pressure,
              recorded_at: new Date().toISOString()
            })

          if (insertError) {
            throw new Error(`Database insert error: ${insertError.message}`)
          }

          console.log(`✅ Successfully updated weather for ${city.name}`)
          return { success: true, city: city.name }
        } catch (error) {
          console.error(`❌ Failed to update weather for ${city.name}:`, error)
          return { success: false, city: city.name, error: error.message }
        }
      })

      const batchResults = await Promise.allSettled(batchPromises)
      
      batchResults.forEach((result, index) => {
        results.processed++
        if (result.status === 'fulfilled') {
          if (result.value.success) {
            results.successful++
          } else {
            results.failed++
            results.errors.push(`${result.value.city}: ${result.value.error}`)
          }
        } else {
          results.failed++
          results.errors.push(`${batch[index].name}: ${result.reason}`)
        }
      })

      // Add delay between batches to respect rate limits
      if (i + batchSize < cities.length) {
        await new Promise(resolve => setTimeout(resolve, 2000))
      }
    }

    console.log('🌤️ Weather data sync completed', results)

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Weather data sync completed',
        results,
        timestamp: new Date().toISOString()
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )

  } catch (error) {
    console.error('❌ Weather sync error:', error)
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      },
    )
  }
})
