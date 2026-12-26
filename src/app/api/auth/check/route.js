import { NextResponse, connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request) {
  await connection();
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json(
        { success: false, isAdmin: false },
        { status: 401 }
      );
    }

    const adminEmail = process.env.CLOUDSENTRY_ADMIN_EMAIL;

    const isAdmin =
      Boolean(adminEmail) &&
      user.email?.toLowerCase() === adminEmail.toLowerCase();

    if (!isAdmin) {
      return NextResponse.json(
        { success: false, isAdmin: false },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      isAdmin: true,
    });
  } catch (error) {
    console.error("Admin verification failed:", error);

    return NextResponse.json(
      { success: false, isAdmin: false },
      { status: 500 }
    );
  }
}
