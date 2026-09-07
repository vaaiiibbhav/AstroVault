// ============================================================
// AstroVault — Audit Chain Verification
// GET /api/audit/verify
// Verifies the entire audit chain for tamper detection
// ============================================================

import { verifyAuditChain } from "@/lib/store";

export async function GET() {
  // Fast path for standalone mode (no Docker)
  if (process.env.DOCKER_ENV !== "true" && !process.env.AUDIT_SERVICE_URL) {
    const localResult = verifyAuditChain();
    return Response.json({
      ...localResult,
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const auditServiceUrl = process.env.AUDIT_SERVICE_URL || "http://audit-service:4003";
    const res = await fetch(`${auditServiceUrl}/verify`, {
      cache: "no-store",
    });
    
    if (!res.ok) {
      throw new Error(`Audit service returned ${res.status}`);
    }

    const result = await res.json();

    return Response.json({
      ...result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[api/audit/verify] Error fetching from audit-service, falling back to internal store:", error);
    const localResult = verifyAuditChain();
    return Response.json({
      ...localResult,
      timestamp: new Date().toISOString(),
    });
  }
}
