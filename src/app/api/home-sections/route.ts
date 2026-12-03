import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import connectDB from '@/lib/mongodb';
import HomeSection from '@/models/HomeSection';
import { HOME_SECTION_KEYS, getDefaultHomeSectionImages } from '@/lib/homeSectionsRegistry';

export const dynamic = 'force-dynamic';

// ─── GET — public, returns { [sectionKey]: imageUrl } merged over defaults ──
export async function GET() {
  try {
    await connectDB();
    const docs = await HomeSection.find({ sectionKey: { $in: HOME_SECTION_KEYS } }).lean();
    const data = getDefaultHomeSectionImages();
    for (const doc of docs) {
      data[doc.sectionKey] = doc.imageUrl;
    }
    return NextResponse.json({ success: true, data });
  } catch {
    // Always return something usable — fall back to the static defaults
    return NextResponse.json({ success: true, data: getDefaultHomeSectionImages() });
  }
}

// ─── PUT — admin only, upsert one section's image ────────────────────────────
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized — please login' },
        { status: 401 }
      );
    }
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Forbidden — admin access required' },
        { status: 403 }
      );
    }

    await connectDB();

    const body = await req.json();
    const sectionKey = String(body.sectionKey || '').trim();
    const imageUrl = String(body.imageUrl || '').trim();

    if (!HOME_SECTION_KEYS.includes(sectionKey)) {
      return NextResponse.json(
        { success: false, message: 'Unknown section key' },
        { status: 400 }
      );
    }
    if (!imageUrl) {
      return NextResponse.json(
        { success: false, message: 'imageUrl is required' },
        { status: 400 }
      );
    }

    const doc = await HomeSection.findOneAndUpdate(
      { sectionKey },
      { sectionKey, imageUrl, updatedBy: session.user.email || 'admin-panel' },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return NextResponse.json({
      success: true,
      message: 'Home section image saved successfully',
      data: { sectionKey: doc.sectionKey, imageUrl: doc.imageUrl },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || 'Failed to save home section image' },
      { status: 500 }
    );
  }
}
