import { MockMethod } from 'vite-plugin-mock'

export default [
  {
    url: '/api/voice-command',
    method: 'post',
    timeout: 1000,
    response: (req: any) => {
      const { instruction, imageMetadata } = req.body

      const hasImage = !!imageMetadata
      const instructionLength = instruction?.length || 0
      const tokenCount = Math.ceil(instructionLength / 4) + (hasImage ? 100 : 0)

      return {
        parsedCommand: instruction || 'No instruction provided',
        costEstimate: {
          tokens: tokenCount,
          estimatedCost: `$${(tokenCount * 0.00002).toFixed(4)}`,
        },
        suggestions: [
          'Consider adding more specific details for better results',
          hasImage 
            ? 'Image uploaded successfully - it will be processed with your command'
            : 'Try uploading a reference image for better context',
          'You can edit the transcript before submission',
        ],
      }
    },
  },
] as MockMethod[]
