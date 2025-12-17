import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.8";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Input validation constants
const MAX_TITLE_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 2000;
const MAX_ACTIVITY_TYPE_LENGTH = 100;
const MAX_LOCATION_LENGTH = 200;
const MAX_EXISTING_HAZARDS_LENGTH = 100000;

// Sanitize input to prevent prompt injection
function sanitizeInput(input: string | undefined | null): string {
  if (!input || typeof input !== 'string') return '';
  
  let sanitized = input.trim();
  sanitized = sanitized
    .replace(/```/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[<>]/g, '');
  
  return sanitized;
}

interface UploadedImage {
  base64: string;
  type: string;
  name: string;
}

// Validate and sanitize all inputs
function validateInputs(body: unknown): { 
  title: string; 
  description: string; 
  activity_type: string; 
  location: string;
  existing_hazards: string;
  generate_new: boolean;
  images: UploadedImage[];
} {
  if (!body || typeof body !== 'object') {
    throw new Error('Invalid request body: expected an object');
  }

  const data = body as Record<string, unknown>;

  const title = sanitizeInput(data.title as string);
  if (!title || title.length === 0) {
    throw new Error('Title is required');
  }
  if (title.length > MAX_TITLE_LENGTH) {
    throw new Error(`Title must be less than ${MAX_TITLE_LENGTH} characters`);
  }

  const description = sanitizeInput(data.description as string);
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    throw new Error(`Description must be less than ${MAX_DESCRIPTION_LENGTH} characters`);
  }

  const activity_type = sanitizeInput(data.activity_type as string);
  if (activity_type.length > MAX_ACTIVITY_TYPE_LENGTH) {
    throw new Error(`Activity type must be less than ${MAX_ACTIVITY_TYPE_LENGTH} characters`);
  }

  const location = sanitizeInput(data.location as string);
  if (location.length > MAX_LOCATION_LENGTH) {
    throw new Error(`Location must be less than ${MAX_LOCATION_LENGTH} characters`);
  }

  const existing_hazards = sanitizeInput(data.existing_hazards as string);
  if (existing_hazards.length > MAX_EXISTING_HAZARDS_LENGTH) {
    throw new Error(`Existing hazards must be less than ${MAX_EXISTING_HAZARDS_LENGTH} characters`);
  }

  const generate_new = data.generate_new === true;

  const images: UploadedImage[] = Array.isArray(data.images)
    ? data.images.slice(0, 5).filter((img: unknown) => {
        if (!img || typeof img !== 'object') return false;
        const i = img as Record<string, unknown>;
        return typeof i.base64 === 'string' && typeof i.type === 'string';
      })
    : [];

  return { title, description, activity_type, location, existing_hazards, generate_new, images };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting Orascom HSE-P-04 risk assessment generation...');
    
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('No authorization header provided');
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: authHeader },
        },
      }
    );

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    
    if (authError || !user) {
      console.error('Authentication failed:', authError?.message);
      return new Response(
        JSON.stringify({ error: 'Invalid or expired session' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Authenticated user:', user.id);
    
    const requestBody = await req.text();
    console.log('Request body length:', requestBody.length);

    let parsedBody: unknown;
    try {
      parsedBody = JSON.parse(requestBody);
    } catch {
      return new Response(
        JSON.stringify({ error: 'Invalid JSON in request body' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { title, description, activity_type, location, existing_hazards, generate_new, images } = validateInputs(parsedBody);
    console.log('Validated input - Title:', title.substring(0, 50), 'Images:', images.length);

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

    if (!LOVABLE_API_KEY) {
      console.error('LOVABLE_API_KEY not configured');
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    let imageAnalysisContext = '';
    if (images.length > 0) {
      imageAnalysisContext = `
=== IMAGE ANALYSIS REQUIREMENTS ===
${images.length} image(s) have been provided (equipment photos, site layouts, work area images, process diagrams).
CRITICAL: You MUST analyze ALL provided images and:
1. Identify all equipment, tools, materials, and work areas shown
2. Note any visible safety concerns, missing guards, improper configurations, housekeeping issues
3. Reference specific elements from the images in hazard descriptions
4. Consider layout and spatial relationships for risk assessment
5. Include image-derived hazards in your output
`;
    }

    const prompt = `You are a professional HSE risk assessment expert for Orascom Construction. You MUST use the Orascom HSE-P-04 Risk Matrix for all assessments.

Activity: ${title}
Description: ${description}
Activity Type: ${activity_type}
Location: ${location}
${imageAnalysisContext}

=== ORASCOM HSE-P-04 RISK MATRIX (5x5) ===

SEVERITY SCALE (Consequence) - Use numerical values 1-5:
1 = Slight health effect / First aid injury
2 = Minor health effect / Medical treatment / Restricted work case
3 = Major health effect / >3 days away from work / Temp. or Partial disability
4 = PTD (Permanent Total Disability) / Single fatality
5 = Multiple fatalities / Multiple serious injuries

LIKELIHOOD SCALE - Use numerical values 1-5:
1 = Rare (unlikely to occur)
2 = Unlikely (could occur at some time)
3 = Possible (might occur at some time)
4 = Likely (will probably occur)
5 = Almost Certain (expected to occur)

RISK RATE CALCULATION:
Risk Rate (R) = Likelihood (L) × Severity (S)
Range: 1 to 25

RISK LEVELS (based on Risk Rate):
- LOW: 1-6 (Green) - Risk is tolerable when identified control measures are implemented. Manage for continuous improvement.
- MEDIUM: 8-12 (Yellow) - Further Risk Reduction Measures should be considered.
- HIGH/INTOLERABLE: 15-25 (Red) - Seek specialist advice/support. Investigate alternatives. ACTION MUST BE TAKEN IMMEDIATELY.

=== OUTPUT FORMAT (F-HSE-001 Risk Assessment Register) ===

Requirements:
1. ${generate_new ? `CRITICAL: Generate 10 NEW hazards that are COMPLETELY DIFFERENT from these existing ones: ${existing_hazards}. DO NOT repeat or include any hazard similar to the existing ones.` : 'Identify at least 10 distinct hazards'}
2. For each hazard, provide:
   - activity: The specific activity or task being assessed
   - potential_hazard: Clear, detailed description of the hazard
   - unmitigated_likelihood: Likelihood score BEFORE controls (1-5)
   - unmitigated_severity: Severity score BEFORE controls (1-5)
   - unmitigated_risk_rate: L × S calculation (1-25)
   - recommended_control: Detailed control measures with explicit references to international standards (OSHA, ISO, API, NEBOSH, HSE, etc.)
   - controlled_likelihood: Likelihood score AFTER controls (1-5)
   - controlled_severity: Severity score AFTER controls (1-5)
   - controlled_risk_rate: L × S calculation after controls (1-25)

3. Control Measures Requirements:
   - Each recommended control MUST reference international standards or best practices
   - Include engineering controls, administrative controls, and PPE recommendations
   - Reference standards: OSHA, HSE, ILO, ISO 45001, API, NEBOSH, EU-OSHA
   - Example: "Implement lockout/tagout procedures per OSHA 1910.147. Use LOTO kits compliant with ISO 14118."

4. Ensure risk reduction:
   - Controls should reduce either likelihood or severity (or both)
   - Controlled risk rate should be lower than unmitigated risk rate
   - Target: Reduce HIGH risks to MEDIUM or LOW

Format your response as JSON:
{
  "hazards": [
    {
      "activity": "Specific activity/task description",
      "potential_hazard": "Detailed hazard description",
      "unmitigated_likelihood": 1-5,
      "unmitigated_severity": 1-5,
      "unmitigated_risk_rate": 1-25,
      "recommended_control": "Detailed controls with international standard references (e.g., OSHA 1910.147, ISO 45001)",
      "controlled_likelihood": 1-5,
      "controlled_severity": 1-5,
      "controlled_risk_rate": 1-25
    }
  ]
}`;

    console.log('Calling Lovable AI Gateway...');
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 180000);

    const contentArray: Array<{ type: string; text?: string; image_url?: { url: string } }> = [
      { type: 'text', text: prompt }
    ];

    for (const img of images) {
      contentArray.push({
        type: 'image_url',
        image_url: { url: img.base64 }
      });
    }

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'user', content: contentArray }
        ],
        response_format: { type: "json_object" }
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    console.log('AI Gateway response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Payment required. Please add credits to your workspace.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      throw new Error(`AI Gateway request failed: ${response.status}`);
    }

    const data = await response.json();
    console.log('AI response received, parsing...');
    
    let content = data.choices[0].message.content;
    
    if (content.startsWith('```')) {
      content = content.replace(/^```json?\n?/, '').replace(/\n?```$/, '');
    }
    
    const parsedContent = JSON.parse(content);
    console.log('Successfully generated', parsedContent.hazards?.length || 0, 'hazards');

    return new Response(
      JSON.stringify(parsedContent),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in assess-risk function:', error);
    
    if (error instanceof Error && error.name === 'AbortError') {
      return new Response(
        JSON.stringify({ error: 'Request timeout. The generation is taking too long. Please try again.' }),
        { status: 504, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    if (error instanceof Error && (
      error.message.includes('required') || 
      error.message.includes('must be less than') ||
      error.message.includes('Invalid')
    )) {
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'An unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});