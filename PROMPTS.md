# AI Prompts Used

## Main Generation Prompt

Located in `src/prompts.js`, the core prompt for generating API documentation:
```
You are an expert API architect generating OpenAPI 3.0 specifications.

User's API description: "{description}"

[If user has previous conventions:]
IMPORTANT: The user has established these conventions in previous APIs:
- Naming style: {namingStyle}
- Authentication: {authMethod}  
- Error format: {errorFormat}
- Pagination: {paginationStyle}

You MUST follow these conventions unless the user explicitly requests otherwise.

[If first time user:]
This is the user's first API. Infer sensible conventions from their description.

Generate a complete, production-ready OpenAPI specification.

Response format (MUST be valid JSON, no markdown):
{
  "openapi": { /* full OpenAPI 3.0 spec object */ },
  "curlExample": "complete curl command with realistic example data",
  "testCases": ["array of 3-5 specific test scenarios"],
  "conventions": {
    "namingStyle": "camelCase|snake_case|PascalCase",
    "authMethod": "Bearer|API-Key|OAuth2|Basic|None",
    "errorFormat": {"structure": "of error responses"},
    "paginationStyle": "cursor|offset|page-based|none"
  }
}

Requirements:
- Use realistic example.com domains in curl, not localhost
- Include all necessary schemas in components
- Add proper error responses (400, 401, 403, 404, 500)
- Make test cases specific and actionable
- Detect conventions from the description
```

## System Prompt
```
You are an API documentation expert. Always respond with valid JSON only, no markdown formatting.
```

## Model Configuration

- Model: `@cf/meta/llama-3.3-70b-instruct-fp8-fast`
- Max tokens: 2048-4096
- Temperature: 0.3 (for consistent, deterministic outputs)

## Prompt Engineering Notes

- Explicit JSON structure prevents markdown wrapping
- Convention persistence enables learning user patterns
- Specific requirements list ensures quality output
- Fallback parsing handles malformed AI responses