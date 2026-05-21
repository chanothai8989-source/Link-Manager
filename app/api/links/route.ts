import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import * as cheerio from 'cheerio';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { url, userId, category = 'other', name, description = '' } = body;

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }
    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    // 1. Fetch metadata from the URL
    let title = name || null;
    let descriptionFromMeta = null;
    let imageUrl = null;
    let faviconUrl = null;

    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'LinkManager-Bot/1.0' },
        // Timeout handling is recommended in production
      });
      
      if (response.ok) {
        const html = await response.text();
        const $ = cheerio.load(html);

        title = name || $('title').text() || $('meta[property="og:title"]').attr('content') || null;
        descriptionFromMeta = $('meta[name="description"]').attr('content') || $('meta[property="og:description"]').attr('content') || null;
        imageUrl = $('meta[property="og:image"]').attr('content') || null;
        
        let favicon = $('link[rel="icon"]').attr('href') || $('link[rel="shortcut icon"]').attr('href');
        if (favicon) {
           // Resolve relative URL to absolute
           try {
             const resolvedFavicon = new URL(favicon, url).href;
             faviconUrl = resolvedFavicon;
           } catch(e) {
             faviconUrl = favicon;
           }
        } else {
           // Fallback to Google Favicon API
           const urlObj = new URL(url);
           faviconUrl = `https://www.google.com/s2/favicons?domain=${urlObj.hostname}&sz=128`;
        }
      }
    } catch (error) {
      console.error('Failed to fetch metadata for URL:', url, error);
      // We can still proceed even if metadata extraction fails
    }

    // 2. Save to database
    const newLink = await prisma.link.create({
      data: {
        url,
        title,
        description: description || descriptionFromMeta,
        category,
        imageUrl,
        faviconUrl,
        user: {
          connect: { id: userId }
        }
      },
      include: {
        tags: true
      }
    });

    // Transform to match frontend expectations
    return NextResponse.json({
      id: newLink.id,
      name: newLink.title ?? '',
      url: newLink.url,
      description: newLink.description ?? '',
      category: newLink.category,
      createdAt: newLink.createdAt,
      favicon: newLink.faviconUrl
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating link:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const skip = (page - 1) * limit;

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    const [links, total] = await prisma.$transaction([
      prisma.link.findMany({
        where: { userId },
        skip,
        take: limit,
        include: { tags: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.link.count({ where: { userId } })
    ]);

    // Transform to match frontend expectations
    const transformedLinks = links.map(link => ({
      id: link.id,
      name: link.title ?? '',
      url: link.url,
      description: link.description ?? '',
      category: link.category,
      createdAt: link.createdAt,
      favicon: link.faviconUrl
    }));

    return NextResponse.json({
      data: transformedLinks,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching links:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const linkId = searchParams.get('id');

    if (!linkId) {
      return NextResponse.json({ error: 'Link ID is required' }, { status: 400 });
    }

    // Delete the link
    await prisma.link.delete({
      where: { id: linkId }
    });

    return NextResponse.json({ message: 'Link deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting link:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
