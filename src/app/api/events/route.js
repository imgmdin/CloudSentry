
import { NextResponse, connection } from "next/server";
import { supabase } from "@/lib/supabase";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  // Keep this outside try/catch so Next.js can handle prerendering correctly.
  await connection();

  try {
    const authClient = await createSupabaseServerClient();

    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 }
      );
    }

    const adminEmail = process.env.CLOUDSENTRY_ADMIN_EMAIL;

    const isAdmin =
      Boolean(adminEmail) &&
      user.email?.toLowerCase() === adminEmail.toLowerCase();

    if (!isAdmin) {
      return NextResponse.json(
        {
          success: false,
          message: "Administrator access required.",
        },
        { status: 403 }
      );
    }

    const { data, error } = await supabase
      .from("security_events")
      .select("*")
      .order("detected_at", { ascending: false })
      .limit(100);

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      total: data.length,
      events: data,
    });
  } catch (error) {
    console.error("Events API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve security events.",
      },
      { status: 500 }
    );
  }
}
