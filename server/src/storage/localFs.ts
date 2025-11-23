import { promises as fs } from 'fs'
import { join } from 'path'

const STORAGE_DIR = process.env.STORAGE_DIR || './storage'

export const localStorageHelper = {
  async ensureJobDirectory(jobId: string): Promise<string> {
    const jobPath = join(STORAGE_DIR, 'generated', jobId)
    await fs.mkdir(jobPath, { recursive: true })
    return jobPath
  },

  async saveImage(jobId: string, beatNumber: number, imageBuffer: Buffer): Promise<string> {
    const jobPath = await this.ensureJobDirectory(jobId)
    const filename = `image-${beatNumber}.png`
    const filepath = join(jobPath, filename)
    
    await fs.writeFile(filepath, imageBuffer)
    
    return filepath
  },

  async saveImageFromUrl(jobId: string, beatNumber: number, imageUrl: string): Promise<string> {
    const jobPath = await this.ensureJobDirectory(jobId)
    const filename = `image-${beatNumber}.png`
    const filepath = join(jobPath, filename)
    
    // For now, store the URL reference (in production, you'd download and save)
    // This is a placeholder - actual implementation would fetch from URL
    const urlContent = `URL_REFERENCE: ${imageUrl}`
    await fs.writeFile(filepath, urlContent)
    
    return filepath
  },

  async saveManifest(jobId: string, manifest: Record<string, any>): Promise<string> {
    const jobPath = await this.ensureJobDirectory(jobId)
    const manifestPath = join(jobPath, 'manifest.json')
    
    await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2))
    
    return manifestPath
  },

  async getJobDirectory(jobId: string): Promise<string> {
    return join(STORAGE_DIR, 'generated', jobId)
  },

  async fileExists(filepath: string): Promise<boolean> {
    try {
      await fs.access(filepath)
      return true
    } catch {
      return false
    }
  },

  async readManifest(jobId: string): Promise<Record<string, any>> {
    const jobPath = join(STORAGE_DIR, 'generated', jobId)
    const manifestPath = join(jobPath, 'manifest.json')
    
    const content = await fs.readFile(manifestPath, 'utf-8')
    return JSON.parse(content)
  },

  async listImages(jobId: string): Promise<string[]> {
    const jobPath = join(STORAGE_DIR, 'generated', jobId)
    
    try {
      const files = await fs.readdir(jobPath)
      return files.filter(f => f.startsWith('image-') && f.endsWith('.png')).sort()
    } catch {
      return []
    }
  },

  async deleteJob(jobId: string): Promise<void> {
    const jobPath = join(STORAGE_DIR, 'generated', jobId)
    
    try {
      await fs.rm(jobPath, { recursive: true, force: true })
    } catch (error) {
      console.error(`Failed to delete job directory ${jobPath}:`, error)
    }
  }
}
