# cf_ai_api_docs_generator

AI-powered API documentation generator that creates OpenAPI specs, curl examples, and test cases from natural language descriptions.

## Features

- **LLM Integration**: Uses Llama 3.3 on Cloudflare Workers AI
- **Memory/State**: Stores user conventions in KV storage for consistency across sessions
- **User Input**: Clean web interface for describing API endpoints
- **Smart Generation**: Creates complete OpenAPI 3.0 specs with schemas, error responses, and examples

## Components

- **Workers AI**: Llama 3.3 for natural language → OpenAPI conversion
- **Cloudflare Workers**: Request handling and coordination
- **KV Storage**: Persists user naming conventions and patterns
- **Pages**: Frontend UI served directly from Worker

## Running Locally
```bash
npm install
npm run dev
```

Visit `http://localhost:8787`

**Note**: Workers AI only runs in production. Local testing uses mock data.

## Deploying
```bash
npx wrangler deploy
```

## Usage

1. Enter optional User ID for convention persistence
2. Describe your API endpoint in plain English
3. Click "Generate Documentation"
4. Get OpenAPI spec, curl examples, and test cases
5. Repeat with same User ID to maintain consistent conventions

## Example Input
```
Create a POST endpoint to authenticate users. Accept email and password. 
Return JWT token and user object with id, email, role.
```

## Architecture
```
User Input → Worker → Workers AI (Llama 3.3) → Parse Response → Store Conventions in KV → Return JSON
```
