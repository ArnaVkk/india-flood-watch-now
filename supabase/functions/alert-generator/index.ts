import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface FloodRiskCalculation {
  cityId: string;
  cityName: string;
  stateId: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  riskScore: number;
  factors: {
    rainfall: number;
    riverLevel: number;
    historicalRisk: number;
    weatherCondition: number;
  };
  recommendedActions: string[];
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    console.log('🚨 Starting flood risk assessment and alert generation...')

    // Get recent weather data (last 6 hours)
    const { data: recentWeather, error: weatherError } = await supabase
      .from('weather_data')
      .select(`
        *,
        cities!inner(id, name, state_id, latitude, longitude),
        states!inner(id, name, code)
      `)
      .gte('recorded_at', new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString())
      .order('recorded_at', { ascending: false })

    if (weatherError) {
      throw new Error(`Failed to fetch weather data: ${weatherError.message}`)
    }

    // Get flood risk areas for context
    const { data: riskAreas, error: riskError } = await supabase
      .from('flood_risk_areas')
      .select('*')

    if (riskError) {
      throw new Error(`Failed to fetch risk areas: ${riskError.message}`)
    }

    const riskCalculations: FloodRiskCalculation[] = []
    const alertsToGenerate: any[] = []

    // Group weather data by city
    const weatherByCity = new Map()
    recentWeather.forEach(weather => {
      const cityId = weather.city_id
      if (!weatherByCity.has(cityId)) {
        weatherByCity.set(cityId, [])
      }
      weatherByCity.get(cityId).push(weather)
    })

    // Calculate flood risk for each city
    for (const [cityId, weatherData] of weatherByCity) {
      const latestWeather = weatherData[0] // Most recent weather
      const city = latestWeather.cities
      const state = latestWeather.states

      // Calculate risk factors
      const riskFactors = calculateRiskFactors(weatherData, riskAreas.filter(area => area.city_id === cityId))
      
      const riskCalculation: FloodRiskCalculation = {
        cityId,
        cityName: city.name,
        stateId: city.state_id,
        riskLevel: determineRiskLevel(riskFactors.totalScore),
        riskScore: riskFactors.totalScore,
        factors: riskFactors.factors,
        recommendedActions: getRecommendedActions(riskFactors.totalScore)
      }

      riskCalculations.push(riskCalculation)

      // Generate alert if risk is medium or higher
      if (riskCalculation.riskLevel !== 'low') {
        alertsToGenerate.push({
          alert_type: 'flood_warning',
          severity: riskCalculation.riskLevel,
          title: `${riskCalculation.riskLevel.toUpperCase()} Flood Risk Alert - ${city.name}`,
          description: generateAlertDescription(riskCalculation),
          location: `${city.name}, ${state.name}`,
          state_id: state.id,
          city_id: cityId,
          risk_factors: riskCalculation.factors,
          recommended_actions: riskCalculation.recommendedActions,
          is_active: true,
          issued_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString() // 12 hours
        })
      }
    }

    console.log(`📊 Risk calculations completed for ${riskCalculations.length} cities`)
    console.log(`🚨 Generated ${alertsToGenerate.length} alerts`)

    // Insert new alerts into database
    let insertedAlerts = 0
    if (alertsToGenerate.length > 0) {
      // Deactivate old alerts for these locations first
      const cityIds = alertsToGenerate.map(alert => alert.city_id)
      await supabase
        .from('alerts')
        .update({ is_active: false })
        .in('city_id', cityIds)
        .eq('is_active', true)

      // Insert new alerts
      const { data: newAlerts, error: alertError } = await supabase
        .from('alerts')
        .insert(alertsToGenerate)
        .select()

      if (alertError) {
        console.error('Error inserting alerts:', alertError)
      } else {
        insertedAlerts = newAlerts?.length || 0
        console.log(`✅ Successfully inserted ${insertedAlerts} alerts`)
      }
    }

    // Update flood risk areas with new risk levels
    for (const calc of riskCalculations) {
      const { error: updateError } = await supabase
        .from('flood_risk_areas')
        .upsert({
          city_id: calc.cityId,
          risk_level: calc.riskLevel,
          risk_score: calc.riskScore,
          last_assessment: new Date().toISOString(),
          factors: calc.factors
        })

      if (updateError) {
        console.error(`Error updating risk area for ${calc.cityName}:`, updateError)
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Flood risk assessment completed',
        results: {
          citiesAssessed: riskCalculations.length,
          alertsGenerated: insertedAlerts,
          riskCalculations: riskCalculations.slice(0, 10), // Return first 10 for brevity
          timestamp: new Date().toISOString()
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )

  } catch (error) {
    console.error('❌ Alert generation error:', error)
    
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

function calculateRiskFactors(weatherData: any[], riskAreas: any[]) {
  const latestWeather = weatherData[0]
  const last6Hours = weatherData.slice(0, 6)

  // Calculate rainfall accumulation (last 6 hours)
  const totalRainfall = last6Hours.reduce((sum, w) => sum + (w.precipitation || 0), 0)
  
  // Rainfall risk factor (0-40 points)
  let rainfallFactor = 0
  if (totalRainfall > 50) rainfallFactor = 40 // Very heavy rain
  else if (totalRainfall > 25) rainfallFactor = 30 // Heavy rain
  else if (totalRainfall > 10) rainfallFactor = 20 // Moderate rain
  else if (totalRainfall > 2.5) rainfallFactor = 10 // Light rain

  // Historical risk factor (0-25 points)
  const cityRiskArea = riskAreas.find(area => area.city_id === latestWeather.city_id)
  let historicalFactor = 0
  if (cityRiskArea) {
    switch (cityRiskArea.risk_level) {
      case 'critical': historicalFactor = 25; break
      case 'high': historicalFactor = 20; break
      case 'medium': historicalFactor = 15; break
      case 'low': historicalFactor = 5; break
    }
  }

  // Weather condition factor (0-20 points)
  let weatherConditionFactor = 0
  const condition = latestWeather.weather_condition?.toLowerCase()
  if (condition?.includes('storm') || condition?.includes('thunderstorm')) {
    weatherConditionFactor = 20
  } else if (condition?.includes('rain')) {
    weatherConditionFactor = 15
  } else if (condition?.includes('cloud')) {
    weatherConditionFactor = 5
  }

  // River level factor (0-15 points) - Mock calculation
  const riverFactor = Math.random() * 15 // In real implementation, use actual river data

  const factors = {
    rainfall: rainfallFactor,
    riverLevel: riverFactor,
    historicalRisk: historicalFactor,
    weatherCondition: weatherConditionFactor
  }

  const totalScore = rainfallFactor + riverFactor + historicalFactor + weatherConditionFactor

  return { factors, totalScore }
}

function determineRiskLevel(score: number): 'low' | 'medium' | 'high' | 'critical' {
  if (score >= 80) return 'critical'
  if (score >= 60) return 'high'  
  if (score >= 35) return 'medium'
  return 'low'
}

function getRecommendedActions(score: number): string[] {
  if (score >= 80) {
    return [
      'Evacuate immediately to higher ground',
      'Avoid all travel unless absolutely necessary',
      'Monitor emergency broadcasts continuously',
      'Ensure emergency supplies are ready',
      'Contact emergency services if in immediate danger'
    ]
  } else if (score >= 60) {
    return [
      'Stay alert and monitor conditions closely',
      'Avoid low-lying areas and flood-prone roads',
      'Prepare emergency supplies and evacuation plan',
      'Check on neighbors and vulnerable community members',
      'Follow official evacuation orders if issued'
    ]
  } else if (score >= 35) {
    return [
      'Monitor weather conditions regularly',
      'Avoid unnecessary travel in flood-prone areas',
      'Keep emergency contact numbers handy',
      'Prepare basic emergency supplies',
      'Stay informed through official channels'
    ]
  } else {
    return [
      'Stay informed about weather conditions',
      'Be aware of potential flood risks in your area',
      'Review your emergency preparedness plan'
    ]
  }
}

function generateAlertDescription(calculation: FloodRiskCalculation): string {
  const { riskLevel, factors, cityName } = calculation
  
  let description = `${riskLevel.toUpperCase()} flood risk detected in ${cityName}. `
  
  if (factors.rainfall > 20) {
    description += 'Heavy rainfall recorded in the area. '
  }
  
  if (factors.riverLevel > 10) {
    description += 'River levels are elevated. '
  }
  
  if (factors.historicalRisk > 15) {
    description += 'This area has a history of flooding. '
  }
  
  description += 'Please follow recommended safety measures and stay alert.'
  
  return description
}
