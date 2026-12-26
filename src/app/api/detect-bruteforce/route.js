
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";

const FAILED_ATTEMPT_THRESHOLD = 5;
const TIME_WINDOW_MINUTES = 5;

export async function POST(request) {
  try {
    // Verify the authenticated user.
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

    // Verify that the user is the authorized CloudSentry administrator.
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

    const body = await request.json();
    const attempts = body.attempts;

    if (
      !Array.isArray(attempts) ||
      attempts.length === 0 ||
      attempts.length > 50
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Submit between 1 and 50 login attempts.",
        },
        { status: 400 }
      );
    }

    // Validate all attempts before saving anything.
    for (const attempt of attempts) {
      if (
        !attempt ||
        typeof attempt.email !== "string" ||
        attempt.email.trim().length === 0 ||
        attempt.email.length > 254 ||
        typeof attempt.sourceIp !== "string" ||
        attempt.sourceIp.trim().length === 0 ||
        attempt.sourceIp.length > 45 ||
        typeof attempt.successful !== "boolean"
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid login attempt data.",
          },
          { status: 400 }
        );
      }
    }

    // Save login attempts in Supabase.
    const records = attempts.map((attempt) => ({
      email: attempt.email.trim(),
      source_ip: attempt.sourceIp.trim(),
      successful: attempt.successful,
    }));

    const { error: insertError } = await supabase
      .from("login_attempts")
      .insert(records);

    if (insertError) {
      throw insertError;
    }

    // Find unique IP addresses with failed attempts.
    const failedIps = [
      ...new Set(
        attempts
          .filter((attempt) => !attempt.successful)
          .map((attempt) => attempt.sourceIp.trim())
      ),
    ];

    const detections = [];

    const windowStart = new Date(
      Date.now() - TIME_WINDOW_MINUTES * 60 * 1000
    ).toISOString();

    for (const ip of failedIps) {
      // Count failed attempts from this IP in the last five minutes.
      const { count, error: countError } = await supabase
        .from("login_attempts")
        .select("id", { count: "exact", head: true })
        .eq("source_ip", ip)
        .eq("successful", false)
        .gte("attempted_at", windowStart);

      if (countError) {
        throw countError;
      }

      if (count >= FAILED_ATTEMPT_THRESHOLD) {
        const { error: eventError } = await supabase
          .from("security_events")
          .insert({
            threat_type: "Brute Force Login Attempt",
            source_ip: ip,
            request_method: "POST",
            request_path: "/demo/login",
            severity: "high",
            status: "detected",
            description:
              `${count} failed login attempts detected from the same IP within ${TIME_WINDOW_MINUTES} minutes.`,
            user_agent: "CloudSentry Security Simulator",
          });

        if (eventError) {
          throw eventError;
        }

        detections.push({
          detected: true,
          sourceIp: ip,
          failedAttempts: count,
          threat: "Brute Force Login",
          severity: "high",
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Login attempts processed successfully.",
      totalAttemptsSaved: records.length,
      detectedThreats: detections.length,
      detections,
    });
  } catch (error) {
    console.error("Brute-force detection error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process login attempts.",
      },
      { status: 500 }
    );
  }
}
