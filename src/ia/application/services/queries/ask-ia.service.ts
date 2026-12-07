import {
  BadGatewayException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';

@Injectable()
export class AskIaService {
  async execute(prompt: string, systemPrompt?: string) {
    const apiKey = process.env.KEY_IA_OPENROUTER?.trim();
    if (!apiKey) {
      throw new ServiceUnavailableException(
        'Configura KEY_IA_OPENROUTER para habilitar las consultas con IA',
      );
    }

    const { OpenRouter } = await import('@openrouter/sdk');
    const openrouter = new OpenRouter({ apiKey });
    const stream = await openrouter.chat.send({
      chatRequest: {
        model: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
        messages: [
          ...(systemPrompt
            ? [{ role: 'system' as const, content: systemPrompt }]
            : []),
          { role: 'user' as const, content: prompt },
        ],
        stream: true,
        provider: {
          // only: ['google-ai-studio'],
          only: ['nvidia'],
          allowFallbacks: false,
        },
      },
    });

    let response = '';
    let reasoningTokens: number | null = null;

    for await (const chunk of stream) {
      if (chunk.error) {
        throw new BadGatewayException(
          `OpenRouter no pudo responder: ${chunk.error.message}`,
        );
      }

      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        response += content;
      }

      if (chunk.usage) {
        reasoningTokens =
          chunk.usage.completionTokensDetails?.reasoningTokens ?? null;
      }
    }

    if (!response.trim()) {
      throw new BadGatewayException('OpenRouter devolvió una respuesta vacía');
    }

    return { response: response.trim(), reasoningTokens };
  }
}
