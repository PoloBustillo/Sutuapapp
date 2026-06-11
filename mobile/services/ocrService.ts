import MlkitOcr from 'react-native-mlkit-ocr';

export interface OCRFieldResult { text: string; confidence: number; }
export interface OCRFullResult { rawText: string; fields: Record<string, OCRFieldResult>; overallConfidence: number; requiresReview: boolean; }

const FIELD_PATTERNS: Record<string, RegExp> = {
  folio: /folio[:\s]*(\d+)/i,
  amount: /\$[\s]*([\d,]+\.?\d*)/,
  date: /(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/,
  name: /(?:recib[ií] de|nombre)[:\s]*([a-záéíóúñ\s]+(?:de\s+[a-záéíóúñ\s]+)*)/i,
  concept: /(?:concepto|por)[:\s]*(.+?)(?:\n|$)/i,
  dependency: /(?:dependencia|depto)[:\s]*([a-záéíóúñ\s]+)/i,
};

export const ocrService = {
  processImage: async (imageUri: string): Promise<OCRFullResult> => {
    try {
      const mlkitResult = await MlkitOcr.detectFromUri(imageUri);
      const rawText = mlkitResult.map((block: any) => block.text).join('\n');
      const fields: Record<string, OCRFieldResult> = {};
      for (const [name, pattern] of Object.entries(FIELD_PATTERNS)) {
        const match = rawText.match(pattern);
        if (match) fields[name] = { text: match[1].trim(), confidence: 0.85 };
      }
      const values = Object.values(fields);
      const overallConfidence = values.length > 0 ? values.reduce((a, f) => a + f.confidence, 0) / values.length : 0;
      return { rawText, fields, overallConfidence, requiresReview: overallConfidence < 0.7 };
    } catch (error) {
      console.error('OCR Error:', error);
      throw new Error('Error al procesar imagen con OCR');
    }
  },
};
