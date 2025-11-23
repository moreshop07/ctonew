export const mockSceneCombo = {
  id: 'combo-test-1',
  headwearId: 'hw-1',
  professionId: 'prof-1',
  actionSceneId: 'action-1',
  titleEn: 'Test Scene Combo',
  titleZh: '测试场景组合',
  miniStoryEn: 'A test story',
  miniStoryZh: '一个测试故事',
  promptEn: 'A beautiful scene',
  promptZh: '一个美丽的场景',
  visualCue: 'vibrant',
  paletteHint: 'warm colors',
  createdAt: new Date(),
  updatedAt: new Date(),
  headwear: {
    id: 'hw-1',
    labelEn: 'Bow',
    labelZh: '蝴蝶结',
    visualCue: 'cute',
    paletteHint: 'pink',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  profession: {
    id: 'prof-1',
    labelEn: 'Doctor',
    labelZh: '医生',
    visualCue: 'professional',
    paletteHint: 'blue',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  actionScene: {
    id: 'action-1',
    labelEn: 'Running',
    labelZh: '奔跑',
    visualCue: 'dynamic',
    paletteHint: 'green',
    promptFragment: 'a character running fast',
    setting: 'outdoor',
    props: 'none',
    mood: 'energetic',
    motion: 'fast',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  storyBeats: [
    {
      id: 'beat-1',
      sceneComboId: 'combo-test-1',
      beatNumber: 1,
      contentEn: 'The character starts running',
      contentZh: '角色开始奔跑',
      cueType: 'action',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'beat-2',
      sceneComboId: 'combo-test-1',
      beatNumber: 2,
      contentEn: 'The character runs faster',
      contentZh: '角色跑得更快',
      cueType: 'action',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ]
}

export const mockSoraJobResponse = (beatNumber: number = 1) => ({
  id: `sora-job-${beatNumber}`,
  status: 'completed',
  prompt: 'A test prompt',
  video_url: `https://example.com/video-${beatNumber}.mp4`,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
})

export const mockGenerationJobRequest = {
  sceneComboId: 'combo-test-1',
  yueyueReferenceUrl: 'https://example.com/yueyue.png'
}
