import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

interface ImageResult {
  query: string;
  url: string;
  thumbnail: string;
  localPath: string;
  alt: string;
  photographer: string;
  photographerUrl: string;
  unsplashId: string;
  width: number;
  height: number;
}

export async function POST(req: Request) {
  try {
    const { query, imageCount = 3 } = await req.json();

    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    const publicDir = path.join(process.cwd(), 'public');
    const imageDir = path.join(publicDir, 'images');
    
    if (!fs.existsSync(imageDir)) {
      fs.mkdirSync(imageDir, { recursive: true });
    }

    const timestamp = Date.now();
    const unsplashUrl = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=${imageCount}&orientation=landscape`;
    
    const results: ImageResult[] = [];
    
    try {
      const response = await fetch(unsplashUrl, {
        headers: {
          'Authorization': `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
        }
      });

      if (response.ok) {
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
          for (const photo of data.results.slice(0, imageCount)) {
            const imgUrl = photo.urls.regular;
            const thumbUrl = photo.urls.thumb;
            
            try {
              const imgResponse = await fetch(imgUrl);
              if (imgResponse.ok) {
                const buffer = Buffer.from(await imgResponse.arrayBuffer());
                const filename = `image-${timestamp}-${results.length}.jpg`;
                const filepath = path.join(imageDir, filename);
                
                fs.writeFileSync(filepath, buffer);
                
                results.push({
                  query,
                  url: imgUrl,
                  thumbnail: thumbUrl,
                  localPath: `images/${filename}`,
                  alt: photo.alt_description || query,
                  photographer: photo.user.name,
                  photographerUrl: photo.user.links.html,
                  unsplashId: photo.id,
                  width: photo.width,
                  height: photo.height
                });
              }
            } catch {
              console.warn('Failed to download:', imgUrl);
            }
          }
        }
      }
    } catch {
      console.warn('Unsplash API error or no API key');
    }

    if (results.length === 0) {
      return NextResponse.json({ 
        success: true, 
        images: [],
        query,
        note: 'No images found. Add UNSPLASH_ACCESS_KEY to .env for image search.'
      });
    }

    return NextResponse.json({ 
      success: true, 
      images: results,
      query
    });

  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error fetching images:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}