import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import HomeSection from '@/models/HomeSection';
import {
  HOME_SECTION_KEYS,
  getHomeSectionDef,
  getDefaultHomeSectionImages,
  getDefaultHomeSectionImageLists,
} from '@/lib/homeSectionsRegistry';

export const dynamic = 'force-dynamic';

// ─── GET — public, returns { [sectionKey]: imageUrl | string[] } merged over defaults ──
export async function GET() {
  try {
    await connectDB();
    const docs = await HomeSection.find({ sectionKey: { $in: HOME_SECTION_KEYS } }).lean();

    const data: Record<string, string | string[]> = {
      ...getDefaultHomeSectionImages(),
      ...getDefaultHomeSectionImageLists(),
    };

    for (const doc of docs) {
      const def = getHomeSectionDef(doc.sectionKey);
      if (!def) continue;
      if (def.type === 'multi') {
        data[doc.sectionKey] = Array.isArray(doc.images) ? doc.images : [];
      } else {
        data[doc.sectionKey] = doc.imageUrl || def.defaultImage || '';
      }
    }

    return NextResponse.json({ success: true, data });
  } catch {
    // Always return something usable — fall back to the static defaults
    return NextResponse.json({
      success: true,
      data: { ...getDefaultHomeSectionImages(), ...getDefaultHomeSectionImageLists() },
    });
  }
}

// ─── PUT — upsert one section's image(s) (admin panel is gated client-side, same
// as every other admin mutation route in this app — products, orders, banners, etc.) ──
export async function PUT(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();
    const sectionKey = String(body.sectionKey || '').trim();
    const def = getHomeSectionDef(sectionKey);

    if (!def) {
      return NextResponse.json(
        { success: false, message: 'Unknown section key' },
        { status: 400 }
      );
    }

    const update: { sectionKey: string; updatedBy: string; imageUrl?: string; images?: string[] } = {
      sectionKey,
      updatedBy: 'admin-panel',
    };

    if (def.type === 'multi') {
      const images = Array.isArray(body.images)
        ? body.images.filter((img: unknown): img is string => typeof img === 'string' && img.trim().length > 0)
        : [];
      const maxImages = def.maxImages || 4;
      if (images.length > maxImages) {
        return NextResponse.json(
          { success: false, message: `You can upload up to ${maxImages} images for this section` },
          { status: 400 }
        );
      }
      update.images = images;
    } else {
      const imageUrl = String(body.imageUrl || '').trim();
      if (!imageUrl) {
        return NextResponse.json(
          { success: false, message: 'imageUrl is required' },
          { status: 400 }
        );
      }
      update.imageUrl = imageUrl;
    }

    const doc = await HomeSection.findOneAndUpdate(
      { sectionKey },
      update,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return NextResponse.json({
      success: true,
      message: 'Home section saved successfully',
      data: { sectionKey: doc.sectionKey, imageUrl: doc.imageUrl, images: doc.images },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || 'Failed to save home section' },
      { status: 500 }
    );
  }
}
