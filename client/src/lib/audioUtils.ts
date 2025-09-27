/**
 * Audio utility functions for hashing and processing audio files
 */

/**
 * Generate SHA-256 hash for a Blob or File
 */
export async function generateAudioHash(audioData: Blob | File): Promise<string> {
  try {
    // Convert blob to array buffer
    const arrayBuffer = await audioData.arrayBuffer();
    
    // Generate hash using Web Crypto API
    const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
    
    // Convert hash to hex string
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    
    return hashHex;
  } catch (error) {
    console.error('Error generating audio hash:', error);
    // Fallback to a simple hash if Web Crypto API fails
    return generateSimpleHash(audioData.size.toString() + audioData.type + Date.now());
  }
}

/**
 * Generate a simple hash fallback (for browsers without Web Crypto API)
 */
function generateSimpleHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(16).padStart(8, '0');
}

/**
 * Format hash for display (show first 8 and last 8 characters)
 */
export function formatHashForDisplay(hash: string): string {
  if (hash.length <= 16) return hash;
  return `${hash.slice(0, 8)}...${hash.slice(-8)}`;
}

/**
 * Validate if a string is a valid hash (hex format)
 */
export function isValidHash(hash: string): boolean {
  return /^[a-f0-9]+$/i.test(hash) && hash.length >= 8;
}