import "https://deno.land/x/xhr@0.1.0/mod.ts";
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
    const { image, cropType } = await req.json();
    console.log('Pest detection request for crop:', cropType);

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const systemPrompt = `You are an expert plant pathologist and agricultural entomologist. Analyze crop images to detect pests and diseases. Be specific and practical for Indian farming conditions.`;

    const userPrompt = `Analyze this ${cropType} crop image for pests or diseases. Provide detailed diagnosis and treatment recommendations.`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { 
            role: 'user', 
            content: [
              { type: 'text', text: userPrompt },
              { type: 'image_url', image_url: { url: image } }
            ]
          }
        ],
        tools: [
          {
            type: 'function',
            function: {
              name: 'diagnose_crop',
              description: 'Provide crop disease/pest diagnosis',
              parameters: {
                type: 'object',
                properties: {
                  disease_name: { type: 'string', description: 'Name of the disease or pest identified' },
                  severity: { type: 'string', enum: ['Low', 'Medium', 'High'], description: 'Severity level' },
                  treatment: { type: 'string', description: 'Recommended treatment' },
                  prevention: { type: 'string', description: 'Preventive measures' },
                  recovery_time: { type: 'string', description: 'Expected recovery timeline' }
                },
                required: ['disease_name', 'severity', 'treatment', 'prevention', 'recovery_time'],
                additionalProperties: false
              }
            }
          }
        ],
        tool_choice: { type: 'function', function: { name: 'diagnose_crop' } }
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'AI credits exhausted. Please add more credits.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const toolCall = data.choices[0].message.tool_calls?.[0];
    
    if (!toolCall) {
      throw new Error('No diagnosis received from AI');
    }

    const diagnosis = JSON.parse(toolCall.function.arguments);

    console.log('Pest detection analysis completed:', diagnosis.disease_name);

    return new Response(
      JSON.stringify({ diagnosis }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in pest-detection function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
