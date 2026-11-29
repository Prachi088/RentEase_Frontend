import { ApiResponse } from '../types';

export interface AiGenerateDescriptionParams {
  category: string;
  subType?: string;
  locality?: string;
  bedrooms?: number;
  area?: number;
  furnishing?: string;
  keyFeatures?: string[];
}

export interface AiGeneratedListingData {
  title: string;
  description: string;
  suggestedAmenities: string[];
  estimatedRentMin: number;
  estimatedRentMax: number;
  modelUsed?: string;
}

export const aiService = {
  async generateListingDetails(params: AiGenerateDescriptionParams): Promise<ApiResponse<AiGeneratedListingData>> {
    try {
      const response = await fetch('/api/ai/generate-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      if (response.ok) {
        const data = await response.json();
        return data;
      }
    } catch {
      // Fallback below
    }

    return { success: false, message: 'AI assistance is unavailable because its server endpoint is not configured.', data: null as never };
  },

  async askPropertyAssistant(prompt: string, listingContext: any): Promise<string> {
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, listingContext }),
      });
      if (res.ok) {
        const data = await res.json();
        return data.reply || 'Thank you for your question! How else can I assist with this rental?';
      }
    } catch {
      // Fallback
    }

    return 'The listing assistant is unavailable right now. Please review the listing details or contact support.';
  },
};
