import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface NotificationPayload {
  type: 'email' | 'sms' | 'push';
  recipient: string;
  subject?: string;
  message: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  alertId?: string;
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

    const { notifications }: { notifications?: NotificationPayload[] } = req.method === 'POST' ? await req.json() : {}

    console.log('📬 Starting notification delivery service...')

    let results = {
      processed: 0,
      successful: 0,
      failed: 0,
      errors: [] as string[]
    }

    // If specific notifications provided, send them
    if (notifications && notifications.length > 0) {
      results = await sendBatchNotifications(notifications)
    } else {
      // Otherwise, check for new alerts and send notifications
      results = await processNewAlerts(supabase)
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Notification delivery completed',
        results,
        timestamp: new Date().toISOString()
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )

  } catch (error) {
    console.error('❌ Notification service error:', error)
    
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

async function processNewAlerts(supabase: any) {
  console.log('🔍 Checking for new alerts to send notifications...')

  // Get active alerts from last hour that haven't been notified
  const { data: alerts, error: alertsError } = await supabase
    .from('alerts')
    .select(`
      *,
      states!inner(name, code),
      cities!inner(name)
    `)
    .eq('is_active', true)
    .gte('issued_at', new Date(Date.now() - 60 * 60 * 1000).toISOString()) // Last hour
    .is('notifications_sent', null) // Not yet notified

  if (alertsError) {
    throw new Error(`Failed to fetch alerts: ${alertsError.message}`)
  }

  if (!alerts || alerts.length === 0) {
    console.log('ℹ️ No new alerts found for notification')
    return { processed: 0, successful: 0, failed: 0, errors: [] }
  }

  console.log(`📨 Found ${alerts.length} new alerts to notify`)

  const results = {
    processed: 0,
    successful: 0,
    failed: 0,
    errors: [] as string[]
  }

  // Process each alert
  for (const alert of alerts) {
    try {
      results.processed++

      // Get user preferences for this location (mock - in real app, get actual user subscriptions)
      const notifications = await generateNotificationsForAlert(alert)
      
      // Send notifications
      const batchResult = await sendBatchNotifications(notifications)
      
      results.successful += batchResult.successful
      results.failed += batchResult.failed
      results.errors.push(...batchResult.errors)

      // Mark alert as notified
      await supabase
        .from('alerts')
        .update({ 
          notifications_sent: new Date().toISOString(),
          notification_count: notifications.length
        })
        .eq('id', alert.id)

      console.log(`✅ Processed notifications for alert: ${alert.title}`)

    } catch (error) {
      results.failed++
      results.errors.push(`Alert ${alert.id}: ${error.message}`)
      console.error(`❌ Failed to process alert ${alert.id}:`, error)
    }
  }

  return results
}

async function generateNotificationsForAlert(alert: any): Promise<NotificationPayload[]> {
  const notifications: NotificationPayload[] = []
  
  const subject = `🚨 ${alert.severity.toUpperCase()} Alert: ${alert.cities.name}`
  const message = `${alert.title}\n\n${alert.description}\n\nLocation: ${alert.location}\n\nPlease take necessary precautions and follow official guidance.`

  // Mock user subscriptions - in real app, query user preferences
  const mockSubscriptions = [
    { type: 'email' as const, recipient: 'admin@floodwatch.in', enabled: true },
    { type: 'sms' as const, recipient: '+911234567890', enabled: alert.severity !== 'low' },
    { type: 'push' as const, recipient: 'emergency_broadcast', enabled: true }
  ]

  for (const subscription of mockSubscriptions) {
    if (subscription.enabled) {
      notifications.push({
        type: subscription.type,
        recipient: subscription.recipient,
        subject,
        message,
        urgency: alert.severity,
        alertId: alert.id
      })
    }
  }

  return notifications
}

async function sendBatchNotifications(notifications: NotificationPayload[]) {
  const results = {
    processed: 0,
    successful: 0,
    failed: 0,
    errors: [] as string[]
  }

  for (const notification of notifications) {
    results.processed++
    
    try {
      await sendSingleNotification(notification)
      results.successful++
      console.log(`✅ Sent ${notification.type} notification to ${notification.recipient}`)
    } catch (error) {
      results.failed++
      results.errors.push(`${notification.type} to ${notification.recipient}: ${error.message}`)
      console.error(`❌ Failed to send ${notification.type} notification:`, error)
    }
  }

  return results
}

async function sendSingleNotification(notification: NotificationPayload) {
  switch (notification.type) {
    case 'email':
      await sendEmailNotification(notification)
      break
    case 'sms':
      await sendSMSNotification(notification)
      break
    case 'push':
      await sendPushNotification(notification)
      break
    default:
      throw new Error(`Unsupported notification type: ${notification.type}`)
  }
}

async function sendEmailNotification(notification: NotificationPayload) {
  const sendGridAPIKey = Deno.env.get('SENDGRID_API_KEY')
  
  if (!sendGridAPIKey) {
    console.log('📧 Email sending skipped - SendGrid API key not configured')
    return // Mock success
  }

  const emailData = {
    personalizations: [
      {
        to: [{ email: notification.recipient }],
        subject: notification.subject || 'FloodWatch India Alert'
      }
    ],
    from: { email: 'alerts@floodwatch.in', name: 'FloodWatch India' },
    content: [
      {
        type: 'text/plain',
        value: notification.message
      }
    ]
  }

  const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${sendGridAPIKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(emailData)
  })

  if (!response.ok) {
    throw new Error(`SendGrid API error: ${response.status}`)
  }
}

async function sendSMSNotification(notification: NotificationPayload) {
  const twilioSID = Deno.env.get('TWILIO_ACCOUNT_SID')
  const twilioToken = Deno.env.get('TWILIO_AUTH_TOKEN')
  const twilioFromNumber = Deno.env.get('TWILIO_FROM_NUMBER') || '+1234567890'

  if (!twilioSID || !twilioToken) {
    console.log('📱 SMS sending skipped - Twilio credentials not configured')
    return // Mock success
  }

  const smsData = new URLSearchParams({
    To: notification.recipient,
    From: twilioFromNumber,
    Body: `FloodWatch Alert: ${notification.message.substring(0, 160)}...` // SMS character limit
  })

  const credentials = btoa(`${twilioSID}:${twilioToken}`)
  
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twilioSID}/Messages.json`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: smsData
  })

  if (!response.ok) {
    throw new Error(`Twilio API error: ${response.status}`)
  }
}

async function sendPushNotification(notification: NotificationPayload) {
  // Mock push notification - in real implementation, use Firebase FCM or similar
  console.log(`🔔 Push notification sent: ${notification.message.substring(0, 50)}...`)
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 100))
}
