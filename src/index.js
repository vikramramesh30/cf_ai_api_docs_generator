import { generateAPIDoc } from './prompts';

const HTML = String.raw`<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>API Docs Generator</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f5f5f5; padding: 20px; }
        .container { max-width: 900px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        h1 { margin-bottom: 10px; color: #333; }
        p { color: #666; margin-bottom: 30px; }
        .input-section { margin-bottom: 30px; }
        label { display: block; margin-bottom: 8px; font-weight: 600; color: #333; }
        input, textarea { width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; margin-bottom: 16px; font-family: inherit; }
        button { background: #0066cc; color: white; border: none; padding: 12px 24px; border-radius: 4px; cursor: pointer; font-size: 16px; font-weight: 600; }
        button:hover { background: #0052a3; }
        .loading { text-align: center; color: #666; padding: 20px; }
        .result { margin-top: 30px; }
        .section { margin-bottom: 30px; }
        h2 { color: #333; margin-bottom: 20px; }
        h3 { color: #555; margin-bottom: 10px; font-size: 18px; }
        pre { background: #f8f8f8; padding: 16px; border-radius: 4px; overflow-x: auto; font-size: 13px; line-height: 1.5; }
    </style>
</head>
<body>
    <div class="container">
        <h1>API Documentation Generator</h1>
        <p>Describe your API endpoint and get instant OpenAPI specs, curl examples, and test cases.</p>
        
        <div class="input-section">
            <label for="userId">User ID (optional, for memory):</label>
            <input type="text" id="userId" placeholder="your-id">
            
            <label for="description">Describe your API endpoint:</label>
            <textarea id="description" rows="6" placeholder="Example: Create an endpoint to get user profile by ID. Should return name, email, created date, and last login timestamp."></textarea>
            
            <button onclick="generate()">Generate Documentation</button>
        </div>

        <div id="loading" class="loading" style="display:none;">Generating...</div>
        
        <div id="result" class="result" style="display:none;">
            <h2>Generated Documentation</h2>
            
            <div class="section">
                <h3>OpenAPI Specification</h3>
                <pre id="openapi"></pre>
            </div>
            
            <div class="section">
                <h3>Curl Example</h3>
                <pre id="curl"></pre>
            </div>
            
            <div class="section">
                <h3>Test Cases</h3>
                <pre id="tests"></pre>
            </div>
            
            <div class="section">
                <h3>Detected Conventions</h3>
                <pre id="conventions"></pre>
            </div>
        </div>
    </div>

    <script>
        async function generate() {
            const description = document.getElementById('description').value;
            const userId = document.getElementById('userId').value;
            
            if (!description) {
                alert('Please enter a description');
                return;
            }

            document.getElementById('loading').style.display = 'block';
            document.getElementById('result').style.display = 'none';

            try {
                const response = await fetch('/generate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ description, userId })
                });

                const data = await response.json();

                document.getElementById('openapi').textContent = JSON.stringify(data.openapi || {}, null, 2);
                document.getElementById('curl').textContent = data.curlExample || 'No example generated';
                document.getElementById('tests').textContent = Array.isArray(data.testCases) 
                    ? data.testCases.join('\n\n') 
                    : 'No test cases generated';
                document.getElementById('conventions').textContent = JSON.stringify(data.conventions || {}, null, 2);

                document.getElementById('loading').style.display = 'none';
                document.getElementById('result').style.display = 'block';
            } catch (error) {
                alert('Error: ' + error.message);
                document.getElementById('loading').style.display = 'none';
            }
        }
    </script>
</body>
</html>`;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // Serve frontend on root path
    if (url.pathname === '/' && request.method === 'GET') {
      return new Response(HTML, {
        headers: { 'Content-Type': 'text/html' }
      });
    }

    // API endpoint
    if (url.pathname === '/generate' && request.method === 'POST') {
      try {
        const { description, userId } = await request.json();
        
        if (!description) {
          return new Response(JSON.stringify({ error: 'Description required' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }

        const isLocal = !env.AI;
        
        let result;

        if (isLocal) {
          result = {
            openapi: {
              openapi: "3.0.0",
              info: { title: "Mock API", version: "1.0.0" },
              paths: {
                "/api/endpoint": {
                  get: {
                    summary: "Mock endpoint based on: " + description,
                    responses: { "200": { description: "Success" } }
                  }
                }
              }
            },
            curlExample: "curl -X GET https://api.example.com/endpoint",
            testCases: ["Test case 1: Valid request", "Test case 2: Invalid input"],
            conventions: { namingStyle: "camelCase", authMethod: "Bearer token" }
          };
        } else {
          const conventions = await env.API_MEMORY.get(`conventions:${userId || 'default'}`, 'json') || {};
          result = await generateAPIDoc(env.AI, description, conventions);
          await updateConventions(env.API_MEMORY, userId || 'default', result.conventions);
        }

        return new Response(JSON.stringify(result), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
    }

    if (url.pathname === '/conventions' && request.method === 'GET') {
      const userId = url.searchParams.get('userId') || 'default';
      const isLocal = !env.API_MEMORY;
      
      const conventions = isLocal 
        ? { namingStyle: "camelCase (mock)" }
        : await env.API_MEMORY.get(`conventions:${userId}`, 'json') || {};
      
      return new Response(JSON.stringify(conventions), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    return new Response('Not Found', { status: 404 });
  }
};

async function updateConventions(kv, userId, newConventions) {
  const existing = await kv.get(`conventions:${userId}`, 'json') || {};
  
  const updated = {
    namingStyle: newConventions.namingStyle || existing.namingStyle,
    authMethod: newConventions.authMethod || existing.authMethod,
    errorFormat: newConventions.errorFormat || existing.errorFormat,
    paginationStyle: newConventions.paginationStyle || existing.paginationStyle,
    lastUpdated: new Date().toISOString()
  };

  await kv.put(`conventions:${userId}`, JSON.stringify(updated));
}