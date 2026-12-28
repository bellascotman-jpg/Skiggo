import { NextResponse } from "next/server";

const issuer = "https://skiggo.vercel.app";

export function GET() {
  return NextResponse.json({
    issuer,
    jwks_uri: `${issuer}/api/auth/jwks`,
    subject_types_supported: ["public"],
    id_token_signing_alg_values_supported: ["ES256"],
    response_types_supported: ["id_token"],
    claims_supported: ["sub", "iss", "aud", "exp", "iat", "email", "role", "account_type"],
  }, {
    headers: {
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
}
