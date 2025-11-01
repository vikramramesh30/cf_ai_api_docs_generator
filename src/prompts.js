export async function generateAPIDoc(ai, description, conventions) {
  const prompt = `You are an API documentation generator. Generate OpenAPI 3.0 specification based on the user's description.

User's description: ${description}

${conventions.namingStyle ? `Use ${conventions.namingStyle} naming convention.` : 'Infer appropriate naming convention.'}
${conventions.authMethod ? `Use ${conventions.authMethod} authentication.` : 'Suggest appropriate authentication.'}
${conventions.errorFormat ? `Follow this error format: ${JSON.stringify(conventions.errorFormat)}` : 'Use standard error format.'}

Generate a JSON response with:
1. "openapi": OpenAPI 3.0 spec (as JSON object)
2. "curlExample": Example curl command (as string)
3. "testCases": Array of test case descriptions
4. "conventions": Object with detected conventions {namingStyle, authMethod, errorFormat, paginationStyle}

Respond ONLY with valid JSON. No markdown, no explanation.`;

  const response = await ai.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
    messages: [
      { role: 'system', content: 'You are an API documentation expert. Respond only with valid JSON.' },
      { role: 'user', content: prompt }
    ],
    max_tokens: 2048
  });

  // Parse AI response
  const text = response.response;
  
  // Extract JSON from potential markdown code blocks
  let jsonText = text;
  if (text.includes('```json')) {
    jsonText = text.split('```json')[1].split('```')[0].trim();
  } else if (text.includes('```')) {
    jsonText = text.split('```')[1].split('```')[0].trim();
  }

  try {
    return JSON.parse(jsonText);
  } catch (e) {
    // Fallback if AI doesn't return valid JSON
    return {
      openapi: { error: 'Failed to parse AI response' },
      curlExample: '# Error generating example',
      testCases: ['Error generating test cases'],
      conventions: {}
    };
  }
}