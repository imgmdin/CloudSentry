
import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";

const rules = [
  {
    name: "SQL Tautology",
    pattern: /(?:'|")\s*(?:OR|AND)\s+(?:'?\w+'?)\s*=\s*(?:'?\w+'?)/i,
    severity: "critical",
    description:
      "Possible SQL injection using an always-true or conditional expression.",
  },
  {
    name: "UNION SELECT",
    pattern: /\bUNION\s+(?:ALL\s+)?SELECT\b/i,
    severity: "high",
    description: "Possible UNION-based SQL injection.",
  },
  {
    name: "SQL Comment Injection",
    pattern: /(?:--|#|\/\*)/,
    severity: "medium",
    description: "SQL comment syntax detected in the input.",
  },
  {
    name: "Time-Based SQL Injection",
    pattern: /\b(?:SLEEP|BENCHMARK)\s*\(/i,
    severity: "high",
    description: "Possible time-based SQL injection function.",
  },
  {
    name: "Destructive SQL Command",
    pattern: /;\s*(?:DROP|DELETE|UPDATE|INSERT|ALTER|TRUNCATE)\b/i,
    severity: "critical",
    description: "Possible chained or destructive SQL command.",
  },
];

function detectSQLInjection(input) {
  for (const rule of rules) {
    if (rule.pattern.test(input)) {
      return {
        detected: true,
        threat: rule.name,
        severity: rule.severity,
        description: rule.description,
      };
    }
  }

  return {
    detected: false,
    threat: "None",
    severity: "low",
    description: "No known SQL injection pattern detected.",
  };
}

export async function POST(request) {
  try {
    // Verify the authenticated administrator.
    const authClient = await createSupabaseServerClient();

    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    const adminEmail = process.env.CLOUDSENTRY_ADMIN_EMAIL;

    const isAdmin =
      Boolean(adminEmail) &&
      user.email?.toLowerCase() === adminEmail.toLowerCase();

    if (!isAdmin) {
      return NextResponse.json(
        { success: false, message: "Administrator access required." },
        { status: 403 }
      );
    }

    // Process the submitted simulation tests.
    const body = await request.json();
    const tests = Array.isArray(body?.tests) ? body.tests : [body];

    if (tests.length === 0 || tests.length > 50) {
      return NextResponse.json(
        { success: false, message: "Submit between 1 and 50 tests." },
        { status: 400 }
      );
    }

    const results = [];

    for (const test of tests) {
      if (
        !test ||
        typeof test.input !== "string" ||
        test.input.length === 0 ||
        test.input.length > 2000
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Each input must contain 1–2000 characters.",
          },
          { status: 400 }
        );
      }

      const detection = detectSQLInjection(test.input);

      let savedToDatabase = false;

      if (detection.detected) {
        const { error } = await supabase
          .from("security_events")
          .insert({
            threat_type: "SQL Injection - " + detection.threat,
            source_ip: test.sourceIp || "192.0.2.10",
            request_method: test.method || "POST",
            request_path: test.path || "/demo/login",
            severity: detection.severity,
            status: "detected",
            description: detection.description,
            user_agent: "CloudSentry Security Simulator",
          });

        if (error) {
          throw error;
        }

        savedToDatabase = true;
      }

      results.push({
        input: test.input,
        ...detection,
        savedToDatabase,
      });
    }

    return NextResponse.json({
      success: true,
      totalTests: results.length,
      detectedThreats: results.filter((item) => item.detected).length,
      results,
    });
  } catch (error) {
    console.error("SQL injection detection error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to process detection request." },
      { status: 500 }
    );
  }
}
