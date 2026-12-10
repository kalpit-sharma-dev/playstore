/**
 * Corporate proxies often MITM TLS with a private CA.
 *
 * Preferred: NODE_EXTRA_CA_CERTS=/path/to/corp-root.pem
 * Escape hatch: HDFC_INSECURE_TLS=1  (sets NODE_TLS_REJECT_UNAUTHORIZED=0)
 */
import process from 'process';

const insecure =
  process.env.HDFC_INSECURE_TLS === '1' ||
  process.env.HDFC_INSECURE_TLS === 'true' ||
  process.env.NODE_TLS_REJECT_UNAUTHORIZED === '0';

if (insecure) {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
  console.warn(
    '[tls] WARNING: TLS certificate verification disabled (HDFC_INSECURE_TLS / NODE_TLS_REJECT_UNAUTHORIZED). Use only on trusted networks.'
  );
} else if (process.env.NODE_EXTRA_CA_CERTS) {
  console.log(`[tls] Using extra CA bundle: ${process.env.NODE_EXTRA_CA_CERTS}`);
}

export function isTlsCertError(err) {
  const msg = String(err?.message || err || '');
  return /unable to get local issuer certificate|self-signed certificate|CERT_UNTRUSTED|UNABLE_TO_VERIFY_LEAF_SIGNATURE/i.test(
    msg
  );
}

export function tlsHint(err) {
  if (!isTlsCertError(err)) return '';
  return (
    '\nTLS hint (corporate proxy/CA):\n' +
    '  export NODE_EXTRA_CA_CERTS=/path/to/corp-root-ca.pem\n' +
    '  # or temporarily:\n' +
    '  HDFC_INSECURE_TLS=1 npm run rebuild\n'
  );
}
